import { useEffect, useRef, useState } from 'react'

const priorityConfig = {
  low: { label: 'Low', bg: 'var(--md-success-container)', color: 'var(--md-on-success-container)' },
  medium: { label: 'Medium', bg: 'var(--md-secondary-container)', color: 'var(--md-on-secondary-container)' },
  high: { label: 'High', bg: 'var(--md-error-container)', color: 'var(--md-on-error-container)' },
}

const statusConfig = {
  todo: { label: 'To Do', bg: 'var(--md-surface-container-highest)', color: 'var(--md-on-surface-variant)' },
  'in-progress': { label: 'In Progress', bg: 'var(--md-primary-container)', color: 'var(--md-on-primary-container)' },
  done: { label: 'Done', bg: 'var(--md-success-container)', color: 'var(--md-on-success-container)' },
}

export default function TaskDetailModal({ task, open, onClose }) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedContent, setGeneratedContent] = useState('')
  const [genError, setGenError] = useState('')
  const modalRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  // Reset generated content when task changes
  useEffect(() => {
    setGeneratedContent('')
    setGenError('')
  }, [task?.id])

  if (!open || !task) return null

  const priority = priorityConfig[task.priority] || priorityConfig.medium
  const status = statusConfig[task.status] || statusConfig.todo

  function formatDate(dateStr) {
    if (!dateStr) return 'No due date'
    const date = new Date(dateStr + 'T00:00:00')
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  function formatCreatedAt(isoStr) {
    if (!isoStr) return ''
    const date = new Date(isoStr)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  async function handleGenerate() {
    setIsGenerating(true)
    setGenError('')
    setGeneratedContent('')

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          instructions: task.instructions,
          priority: task.priority,
          status: task.status,
        }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.error || 'Failed to generate document')
      }

      const data = await response.json()
      setGeneratedContent(data.content)
    } catch (err) {
      setGenError(err.message || 'Something went wrong')
    } finally {
      setIsGenerating(false)
    }
  }

  const isOverdue =
    task.dueDate &&
    task.status !== 'done' &&
    new Date(task.dueDate + 'T00:00:00') < new Date(new Date().toDateString())

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-title"
    >
      {/* Scrim */}
      <div
        className="fixed inset-0 animate-md-fade-in"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        ref={modalRef}
        className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto animate-md-scale-in"
        style={{
          backgroundColor: 'var(--md-surface-container-high)',
          borderRadius: 'var(--md-shape-xl)',
          boxShadow: 'var(--md-elevation-5)',
        }}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 flex items-center justify-between p-5 pb-3"
          style={{
            backgroundColor: 'var(--md-surface-container-high)',
            borderRadius: 'var(--md-shape-xl) var(--md-shape-xl) 0 0',
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium"
              style={{ backgroundColor: priority.bg, color: priority.color, borderRadius: 'var(--md-shape-full)' }}
            >
              {priority.label}
            </span>
            <span
              className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium"
              style={{ backgroundColor: status.bg, color: status.color, borderRadius: 'var(--md-shape-full)' }}
            >
              {status.label}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full transition-all"
            style={{ color: 'var(--md-on-surface-variant)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'color-mix(in srgb, var(--md-on-surface) 8%, transparent)'
              e.currentTarget.style.transform = 'scale(1.1) rotate(90deg)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
              e.currentTarget.style.transform = 'scale(1) rotate(0deg)'
            }}
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="px-5 pb-6 space-y-5">
          {/* Title */}
          <h2
            id="task-detail-title"
            className="text-xl font-medium leading-snug"
            style={{
              color: task.status === 'done' ? 'var(--md-on-surface-variant)' : 'var(--md-on-surface)',
              textDecoration: task.status === 'done' ? 'line-through' : 'none',
            }}
          >
            {task.title}
          </h2>

          {/* Due Date */}
          <div
            className="flex items-center gap-2 text-sm"
            style={{ color: isOverdue ? 'var(--md-error)' : 'var(--md-on-surface-variant)' }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="font-medium">{isOverdue ? 'Overdue: ' : ''}{formatDate(task.dueDate)}</span>
          </div>

          {/* Description */}
          {task.description && (
            <div>
              <h3
                className="text-xs font-medium uppercase tracking-wider mb-2"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Description
              </h3>
              <p
                className="text-sm leading-relaxed whitespace-pre-wrap"
                style={{ color: 'var(--md-on-surface)' }}
              >
                {task.description}
              </p>
            </div>
          )}

          {/* Instructions & Context */}
          {task.instructions && (
            <div>
              <h3
                className="text-xs font-medium uppercase tracking-wider mb-2"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Instructions & Context
              </h3>
              <div
                className="text-sm leading-relaxed whitespace-pre-wrap p-3"
                style={{
                  color: 'var(--md-on-surface)',
                  backgroundColor: 'var(--md-surface-container)',
                  borderRadius: 'var(--md-shape-sm)',
                  border: '1px solid var(--md-outline-variant)',
                }}
              >
                {task.instructions}
              </div>
            </div>
          )}

          {/* AI Generate Document Section */}
          <div
            className="p-4"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              borderRadius: 'var(--md-shape-md)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--md-primary-container)' }}
              >
                <svg className="w-4 h-4" style={{ color: 'var(--md-on-primary-container)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-medium" style={{ color: 'var(--md-on-surface)' }}>
                  AI Document Generation
                </h3>
                <p className="text-[11px]" style={{ color: 'var(--md-on-surface-variant)' }}>
                  Powered by GPT-4 Free • Academic tasks get scholarly references
                </p>
              </div>
            </div>

            {!generatedContent && !genError && (
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="md-btn-filled w-full justify-center"
                style={{
                  opacity: isGenerating ? 0.7 : 1,
                  cursor: isGenerating ? 'wait' : 'pointer',
                }}
              >
                {isGenerating ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Generating...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Generate Document
                  </>
                )}
              </button>
            )}

            {genError && (
              <div className="animate-md-slide-up">
                <div
                  className="flex items-center gap-2 p-3 text-sm mb-3"
                  style={{
                    backgroundColor: 'var(--md-error-container)',
                    color: 'var(--md-on-error-container)',
                    borderRadius: 'var(--md-shape-sm)',
                  }}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  {genError}
                </div>
                <button
                  onClick={handleGenerate}
                  className="md-btn-tonal w-full justify-center"
                >
                  Retry Generation
                </button>
              </div>
            )}

            {generatedContent && (
              <div className="animate-md-slide-up">
                <div
                  className="p-4 text-sm leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto"
                  style={{
                    backgroundColor: 'var(--md-surface-container-lowest)',
                    color: 'var(--md-on-surface)',
                    borderRadius: 'var(--md-shape-sm)',
                    border: '1px solid var(--md-outline-variant)',
                  }}
                >
                  {generatedContent}
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(generatedContent)
                    }}
                    className="md-btn-tonal flex-1 justify-center"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                    Copy
                  </button>
                  <button
                    onClick={handleGenerate}
                    className="md-btn-text flex-1 justify-center"
                  >
                    Regenerate
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Created date footer */}
          {task.createdAt && (
            <p className="text-[11px] text-center" style={{ color: 'var(--md-on-surface-variant)', opacity: 0.7 }}>
              Created {formatCreatedAt(task.createdAt)}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
