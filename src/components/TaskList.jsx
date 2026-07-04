import { useState, useEffect } from 'react'
import TaskCard from './TaskCard'

export default function TaskList({ tasks, onEdit, onDelete, onTaskClick }) {
  const [animationKey, setAnimationKey] = useState(0)

  // Re-trigger stagger animation when tasks change
  useEffect(() => {
    setAnimationKey((k) => k + 1)
  }, [tasks])

  if (tasks.length === 0) {
    return (
      <div className="text-center py-16 animate-md-fade-in">
        <div
          className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4"
          style={{ backgroundColor: 'var(--md-surface-container-highest)' }}
        >
          <svg
            className="w-7 h-7"
            style={{ color: 'var(--md-on-surface-variant)' }}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
        </div>
        <p
          className="text-sm font-medium"
          style={{ color: 'var(--md-on-surface)' }}
        >
          No tasks found
        </p>
        <p
          className="text-xs mt-1"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          Create a new task or adjust your filters
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-3" key={animationKey}>
      {tasks.map((task, index) => (
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onClick={onTaskClick}
          style={{
            animation: `md-slide-up var(--md-duration-medium3) var(--md-motion-spring) both`,
            animationDelay: `${Math.min(index * 40, 300)}ms`,
          }}
        />
      ))}
    </div>
  )
}
