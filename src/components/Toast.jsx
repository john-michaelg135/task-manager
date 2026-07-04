import { useEffect } from 'react'

export default function Toast({ open, message, type, onClose }) {
  useEffect(() => {
    if (!open) return
    const timer = setTimeout(() => {
      onClose()
    }, 3500)
    return () => clearTimeout(timer)
  }, [open, onClose])

  if (!open) return null

  const typeConfig = {
    success: {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ),
    },
    error: {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      ),
    },
    info: {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  }

  const config = typeConfig[type] || typeConfig.success

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-md-slide-in-bottom">
      <div
        className="flex items-center gap-3 px-4 py-3 min-w-[280px] max-w-[400px]"
        style={{
          backgroundColor: 'var(--md-inverse-surface)',
          color: 'var(--md-inverse-on-surface)',
          borderRadius: 'var(--md-shape-sm)',
          boxShadow: 'var(--md-elevation-3)',
        }}
      >
        <span style={{ color: 'var(--md-inverse-primary)' }}>{config.icon}</span>
        <p className="flex-1 text-sm font-medium">{message}</p>
        <button
          onClick={onClose}
          className="md-btn-text shrink-0"
          style={{
            color: 'var(--md-inverse-primary)',
            height: '32px',
            padding: '0 12px',
            fontSize: '0.8125rem',
          }}
        >
          Dismiss
        </button>
      </div>
    </div>
  )
}
