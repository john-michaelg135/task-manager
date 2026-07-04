# Task Manager

> **Alpha Release** — This project is in early development. Features may change, break, or be incomplete.

A modern task management app with built-in AI document generation. Create and organize tasks, then generate academic guides, research literature reviews, or productivity tips powered by free AI.

## Features

- **Task CRUD** — Create, edit, delete, and mark tasks as complete
- **Priority levels** — Low, medium, and high priority with visual indicators
- **Search & filter** — Find tasks by keyword, filter by status/priority, sort by date
- **Task detail modal** — Expanded view with full task information
- **AI Document Generation** — Generate context-aware documents per task:
  - *Daily tasks* → Quick tips and checklists
  - *Academic tasks* → Structured study guides with APA-cited scholarly references
  - *Research tasks* → Full Reviews of Related Literature (RRL) with Google Scholar sources
- **Local storage persistence** — Tasks are saved in the browser

## Tech Stack

- **Frontend** — React 19, Tailwind CSS 4, Vite 8
- **Backend** — Express (serves AI generation endpoint)
- **AI** — Pollinations.ai (free GPT-4 access)
- **Scholar Search** — Google Scholar scraping for real references
- **Linting** — Oxlint

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install

```bash
npm install
```

### Development

Runs both the Vite dev server and the Express API concurrently:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:3001

### Production Build

```bash
npm run build
npm start
```

The Express server serves the built static files and the AI API on port 3001.

## API

### `POST /api/generate`

Generates an AI document based on task content.

**Body:**
```json
{
  "title": "Task title",
  "description": "Optional description",
  "instructions": "Optional context for AI generation"
}
```

**Response:**
```json
{
  "content": "Generated markdown content...",
  "taskType": "academic",
  "scholarRefsCount": 5
}
```

## Project Structure

```
├── server.js              # Express API (AI generation + static serving)
├── src/
│   ├── App.jsx            # Root component
│   ├── components/        # UI components
│   ├── services/          # Local storage task service
│   ├── styles/            # Global styles
│   └── utils/             # Filter/sort helpers
├── public/                # Static assets
├── index.html             # Entry HTML
└── vite.config.js         # Vite configuration
```

## Known Limitations (Alpha)

- Google Scholar scraping may be rate-limited or blocked
- AI responses depend on Pollinations.ai availability
- No user authentication or multi-user support
- Tasks are stored in browser localStorage only (no cloud sync)
- No offline support for AI features

## License

Private — not currently published under an open-source license.
