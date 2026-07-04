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

export default function TaskCard({ task, onEdit, onDelete, onClick, style }) {
  function formatDate(dateStr) {
    if (!dateStr) return null
    const date = new Date(dateStr + 'T00:00:00')
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const isOverdue =
    task.dueDate &&
    task.status !== 'done' &&
    new Date(task.dueDate + 'T00:00:00') < new Date(new Date().toDateString())

  const priority = priorityConfig[task.priority] || priorityConfig.medium
  const status = statusConfig[task.status] || statusConfig.todo

  return (
    <div
      className="md-card state-layer p-5 cursor-pointer"
      style={style}
      onClick={() => onClick && onClick(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick && onClick(task) } }}
      aria-label={`View details for: ${task.title}`}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3
            className="font-medium text-sm truncate"
            style={{
              color: task.status === 'done' ? 'var(--md-on-surface-variant)' : 'var(--md-on-surface)',
              textDecoration: task.status === 'done' ? 'line-through' : 'none',
            }}
          >
            {task.title}
          </h3>
          {task.description && (
            <p
              className="mt-1 text-xs leading-relaxed"
              style={{
                color: 'var(--md-on-surface-variant)',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {task.description}
            </p>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-0.5 shrink-0">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(task) }}
            className="p-2 rounded-full transition-all"
            style={{
              color: 'var(--md-on-surface-variant)',
              transitionDuration: 'var(--md-duration-short3)',
              transitionTimingFunction: 'var(--md-motion-spring)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--md-primary)'
              e.currentTarget.style.backgroundColor = 'color-mix(in srgb, var(--md-primary) 12%, transparent)'
              e.currentTarget.style.transform = 'scale(1.1)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--md-on-surface-variant)'
              e.currentTarget.style.backgroundColor = 'transparent'
              e.currentTarget.style.transform = 'scale(1)'
            }}
            aria-label={`Edit task: ${task.title}`}
          >
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(task.id) }}
            className="p-2 rounded-full transition-all"
            style={{
              color: 'var(--md-on-surface-variant)',
              transitionDuration: 'var(--md-duration-short3)',
              transitionTimingFunction: 'var(--md-motion-spring)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--md-error)'
              e.currentTarget.style.backgroundColor = 'color-mix(in srgb, var(--md-error) 12%, transparent)'
              e.currentTarget.style.transform = 'scale(1.1)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--md-on-surface-variant)'
              e.currentTarget.style.backgroundColor = 'transparent'
              e.currentTarget.style.transform = 'scale(1)'
            }}
            aria-label={`Delete task: ${task.title}`}
          >
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <span
          className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium"
          style={{
            backgroundColor: priority.bg,
            color: priority.color,
            borderRadius: 'var(--md-shape-full)',
          }}
        >
          {priority.label}
        </span>
        <span
          className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium"
          style={{
            backgroundColor: status.bg,
            color: status.color,
            borderRadius: 'var(--md-shape-full)',
          }}
        >
          {status.label}
        </span>
        {task.dueDate && (
          <span
            className="inline-flex items-center text-[11px] gap-1"
            style={{ color: isOverdue ? 'var(--md-error)' : 'var(--md-on-surface-variant)' }}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {isOverdue && 'Overdue: '}
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  )
}
