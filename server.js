import express from 'express'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(express.json())

// Serve static files from the dist directory
app.use(express.static(join(__dirname, 'dist')))

// ========================================
// AI Document Generation Endpoint
// ========================================

/**
 * Free models to try in order of preference.
 * These are available on Pollinations without an API key.
 */
const FREE_MODELS = ['openai', 'mistral', 'llama', 'qwen-coder']

/**
 * Extracts usable text content from an AI response, handling various response formats.
 * Returns null if content is invalid.
 */
function extractContent(raw) {
  if (!raw || raw.trim().length < 50) return null
  let result = raw.trim()

  // Handle JSON-wrapped responses
  if (result.startsWith('{') && (result.includes('"role"') || result.includes('"choices"'))) {
    try {
      const parsed = JSON.parse(result)
      if (parsed.choices?.[0]?.message?.content?.length > 50) {
        result = parsed.choices[0].message.content.trim()
      } else if (parsed.content?.length > 50) {
        result = parsed.content.trim()
      } else {
        return null
      }
    } catch {
      // Not valid JSON — if it looks like internal reasoning, reject it
      if (result.includes('"reasoning"') && result.includes('"tool_calls"') && !result.includes('## ')) {
        return null
      }
    }
  }

  // Reject internal reasoning output
  if (result.includes('"reasoning"') && result.includes('"tool_calls"') && !result.includes('## ')) {
    return null
  }

  return result.length >= 50 ? result : null
}

/**
 * Calls the Pollinations.ai free text API.
 * Uses multiple strategies and model fallbacks to ensure reliable free generation:
 *  1. POST to text.pollinations.ai (OpenAI-compatible, no key needed)
 *  2. GET to text.pollinations.ai/{prompt} (simplest, most reliable free endpoint)
 *  3. Rotates through multiple free models if one is rate-limited
 */
async function callAI(messages) {
  const systemMsg = messages.find((m) => m.role === 'system')?.content || ''
  const userMsg = messages.find((m) => m.role === 'user')?.content || ''
  const seed = Math.floor(Math.random() * 100000)
  const errors = []

  for (const model of FREE_MODELS) {
    // Strategy A: POST request (richer, supports full message history)
    try {
      console.log(`[AI] Trying POST with model: ${model}`)
      const response = await fetch('https://text.pollinations.ai/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Referer': 'https://task-manager.app',
        },
        body: JSON.stringify({
          model,
          messages,
          seed,
          jsonMode: false,
        }),
        signal: AbortSignal.timeout(90000),
      })

      if (response.ok) {
        const data = await response.json()
        const content = extractContent(data?.choices?.[0]?.message?.content)
        if (content) {
          console.log(`[AI] POST(${model}) returned valid content (${content.length} chars)`)
          return content
        }
        console.log(`[AI] POST(${model}) returned empty/short content`)
      } else {
        const status = response.status
        const errorBody = await response.text().catch(() => '')
        console.log(`[AI] POST(${model}) returned ${status}: ${errorBody.substring(0, 100)}`)
        errors.push(`POST ${model}: ${status}`)
        // If rate limited (429), move to next model immediately
        if (status === 429) continue
      }
    } catch (err) {
      console.log(`[AI] POST(${model}) failed: ${err.message}`)
      errors.push(`POST ${model}: ${err.message}`)
    }

    // Strategy B: GET request (simpler, often bypasses rate limits)
    try {
      console.log(`[AI] Trying GET with model: ${model}`)
      const prompt = encodeURIComponent(userMsg.substring(0, 3500))
      const system = encodeURIComponent(systemMsg.substring(0, 800))
      const getUrl = `https://text.pollinations.ai/${prompt}?model=${model}&system=${system}&seed=${seed + 1}`

      const getRes = await fetch(getUrl, {
        headers: { 'Referer': 'https://task-manager.app' },
        signal: AbortSignal.timeout(90000),
      })

      if (getRes.ok) {
        const text = await getRes.text()
        const content = extractContent(text)
        if (content) {
          console.log(`[AI] GET(${model}) returned valid content (${content.length} chars)`)
          return content
        }
        console.log(`[AI] GET(${model}) returned empty/short content`)
      } else {
        console.log(`[AI] GET(${model}) returned ${getRes.status}`)
        errors.push(`GET ${model}: ${getRes.status}`)
      }
    } catch (err) {
      console.log(`[AI] GET(${model}) failed: ${err.message}`)
      errors.push(`GET ${model}: ${err.message}`)
    }
  }

  // All models and strategies exhausted
  throw new Error(
    `AI generation failed after trying ${FREE_MODELS.length} models. ` +
    `The free AI service may be temporarily overloaded. Please wait a moment and try again. ` +
    `(Details: ${errors.slice(0, 4).join('; ')})`
  )
}

/**
 * Detects the type of task based on title, description, and instructions.
 * Returns: 'research' | 'academic' | 'daily'
 */
function detectTaskType(title, description, instructions) {
  const combined = `${title} ${description} ${instructions}`.toLowerCase()

  const researchKeywords = [
    'research paper', 'thesis', 'dissertation', 'rrl', 'review of related literature',
    'related literature', 'related studies', 'scholarly', 'journal', 'methodology',
    'hypothesis', 'abstract', 'citation', 'bibliography', 'literature review',
    'systematic review', 'meta-analysis', 'empirical study', 'qualitative research',
    'quantitative research', 'research methodology', 'findings', 'implications',
  ]

  const academicKeywords = [
    'essay', 'report', 'academic', 'assignment', 'coursework', 'exam',
    'study guide', 'lecture', 'chapter', 'textbook', 'syllabus', 'semester',
    'quiz', 'presentation', 'paper', 'analysis', 'critique', 'education',
    'school', 'university', 'college', 'class', 'course', 'homework',
    'lab report', 'case study', 'term paper',
  ]

  if (researchKeywords.some((kw) => combined.includes(kw))) {
    return 'research'
  }
  if (academicKeywords.some((kw) => combined.includes(kw))) {
    return 'academic'
  }
  return 'daily'
}

/**
 * Searches Google Scholar for relevant references.
 * Extracts titles, citation info, and URLs for working links.
 */
async function searchGoogleScholar(query, numResults = 8) {
  try {
    const searchQuery = encodeURIComponent(query)
    const url = `https://scholar.google.com/scholar?q=${searchQuery}&hl=en&num=${numResults}`

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(10000),
    })

    if (!response.ok) return []

    const html = await response.text()

    const references = []
    // Extract title + URL together from the link
    const titleLinkRegex = /<h3[^>]*class="gs_rt"[^>]*>(?:<span[^>]*>.*?<\/span>)?<a\s+[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gs
    const infoRegex = /<div[^>]*class="gs_a"[^>]*>(.*?)<\/div>/gs

    const titleLinks = [...html.matchAll(titleLinkRegex)].map((m) => ({
      url: m[1],
      title: m[2].replace(/<[^>]+>/g, ''),
    }))
    const infos = [...html.matchAll(infoRegex)].map((m) => m[1].replace(/<[^>]+>/g, ''))

    for (let i = 0; i < Math.min(titleLinks.length, numResults); i++) {
      references.push({
        title: titleLinks[i]?.title || 'Unknown Title',
        url: titleLinks[i]?.url || '',
        info: infos[i] || 'Unknown Source',
      })
    }

    return references
  } catch {
    return []
  }
}

/**
 * Builds the AI messages based on task type.
 */
function buildMessages(taskType, title, description, instructions, scholarRefs) {
  if (taskType === 'daily') {
    return [
      { role: 'system', content: 'You are a helpful productivity assistant. Keep responses brief and practical.' },
      {
        role: 'user',
        content: `This is a daily task: "${title}"${description ? ` - ${description}` : ''}${instructions ? `\n\nContext: ${instructions}` : ''}\n\nProvide a brief, helpful tip or checklist (2-3 bullet points max) to help complete this task efficiently. Do NOT generate a full document - just quick practical guidance.`,
      },
    ]
  }

  if (taskType === 'academic') {
    let refSection = ''
    if (scholarRefs && scholarRefs.length > 0) {
      refSection = '\n\nHere are relevant scholarly sources found from Google Scholar (with verified accessible URLs):\n'
      scholarRefs.forEach((ref, i) => {
        refSection += `${i + 1}. "${ref.title}" — ${ref.info}${ref.url ? ` | URL: ${ref.url}` : ''}\n`
      })
    }

    return [
      { role: 'system', content: 'You are an academic writing assistant. Provide well-structured, informative academic guides with clear explanations, proper formatting, and properly cited scholarly references in APA 7th Edition format.' },
      {
        role: 'user',
        content: `Generate an academic study guide/document for the following task:\n\nTitle: ${title}${description ? `\nDescription: ${description}` : ''}${instructions ? `\nInstructions & Context: ${instructions}` : ''}${refSection}\n\nPlease provide:\n1. An overview/introduction to the topic\n2. Key concepts and definitions\n3. Important theories or frameworks\n4. Study tips or approach recommendations\n5. Suggested reading topics\n6. **References** — a final section titled "References" listing all cited sources in STRICT APA 7th Edition format:\n   - Format: Author, A. A., & Author, B. B. (Year). Title of article. *Journal Name, Volume*(Issue), Pages. https://doi.org/xxxxx or direct URL\n   - Use the scholarly sources provided above where available\n   - If a source has no URL provided, link to Google Scholar: https://scholar.google.com/scholar?q=ENCODED_TITLE\n   - Every reference MUST have a clickable, working link\n\nFormat it clearly with headers and bullet points. Cite sources in-text using APA style (Author, Year) throughout the document.`,
      },
    ]
  }

  // Research type
  let refSection = ''
  if (scholarRefs && scholarRefs.length > 0) {
    refSection = '\n\nHere are relevant scholarly sources found from Google Scholar (with verified accessible URLs):\n'
    scholarRefs.forEach((ref, i) => {
      refSection += `${i + 1}. "${ref.title}" — ${ref.info}${ref.url ? ` | URL: ${ref.url}` : ''}\n`
    })
  }

  return [
    { role: 'system', content: 'You are an expert academic research assistant specializing in literature reviews. You write concise, well-organized Reviews of Related Literature (RRL). Do NOT include any introduction or preamble — jump straight into the related literature. All citations MUST follow APA 7th Edition format strictly. At the end, include a References section where every entry has a working, accessible URL or DOI link. Do not fabricate URLs — only use the real URLs provided from the Google Scholar sources.' },
    {
      role: 'user',
      content: `Generate a Review of Related Literature (RRL) for the following research:\n\nTitle: ${title}${description ? `\nDescription: ${description}` : ''}${instructions ? `\nInstructions & Context: ${instructions}` : ''}${refSection}\n\nSTRUCTURE (follow exactly):\n\n**Do NOT include an introduction.** Start directly with the thematic literature discussions.\n\n1. Thematic organization of related studies (at least 3-4 themes)\n   - For each theme, use a heading and discuss 2-3 relevant studies with:\n     • In-text citation in APA 7th Edition format (Author, Year)\n     • Key findings\n     • Methodology used\n     • Relevance to the current research\n\n2. Synthesis — one paragraph connecting the literature and identifying the research gap\n\n3. **References** — a final section titled "References" listing ALL cited works in STRICT APA 7th Edition format:\n   - Format: Author, A. A., & Author, B. B. (Year). Title of article. *Journal Name, Volume*(Issue), Pages. https://doi.org/xxxxx or direct URL\n   - ONLY use the URLs provided in the Google Scholar sources above — do NOT invent or guess URLs\n   - If a source has no URL provided, link to Google Scholar: https://scholar.google.com/scholar?q=ENCODED_TITLE\n   - Every single reference MUST have a clickable, working link\n\nIMPORTANT: No introduction, no preamble. Start with the first theme heading immediately.`,
    },
  ]
}

// POST /api/generate - AI document generation
app.post('/api/generate', async (req, res) => {
  try {
    const { title, description, instructions } = req.body

    if (!title) {
      return res.status(400).json({ error: 'Task title is required' })
    }

    console.log(`[AI] Generating for: "${title}" (type detection in progress...)`)

    // Detect task type
    const taskType = detectTaskType(title, description || '', instructions || '')
    console.log(`[AI] Detected type: ${taskType}`)

    // For research and academic tasks, search Google Scholar first
    let scholarRefs = []
    if (taskType === 'research' || taskType === 'academic') {
      const searchQuery = instructions || title
      console.log(`[AI] Searching Google Scholar for: "${searchQuery}"`)
      scholarRefs = await searchGoogleScholar(searchQuery)
      console.log(`[AI] Found ${scholarRefs.length} scholarly references`)
    }

    // Build messages and call AI
    const messages = buildMessages(taskType, title, description, instructions, scholarRefs)
    const content = await callAI(messages)

    console.log(`[AI] Success! Generated ${content.length} chars`)

    res.json({
      content,
      taskType,
      scholarRefsCount: scholarRefs.length,
    })
  } catch (err) {
    console.error('[AI] Generation Error:', err.message || err)
    res.status(500).json({
      error: err.message || 'Failed to generate document. The AI service may be temporarily unavailable. Please try again.',
    })
  }
})

// SPA fallback - serve index.html for all non-API routes
app.get('*', (_req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'))
})

app.listen(PORT, () => {
  console.log(`Task Manager API running at http://localhost:${PORT}`)
  console.log(`AI endpoint available at POST http://localhost:${PORT}/api/generate`)
})
