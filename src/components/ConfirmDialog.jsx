import { useEffect, useRef } from 'react'

export default function ConfirmDialog({ open, title, message, confirmLabel, cancelLabel, variant, onConfirm, onCancel }) {
  const confirmRef = useRef(null)

  useEffect(() => {
    if (open) {
      // Small delay to let animation start before focus
      const timer = setTimeout(() => confirmRef.current?.focus(), 100)
      return () => clearTimeout(timer)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(e) {
      if (e.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onCancel])

  if (!open) return null

  const variantStyles = {
    danger: {
      button: 'var(--md-error)',
      onButton: 'var(--md-on-error)',
    },
    warning: {
      button: 'var(--md-tertiary)',
      onButton: 'var(--md-on-tertiary)',
    },
    info: {
      button: 'var(--md-primary)',
      onButton: 'var(--md-on-primary)',
    },
  }

  const v = variantStyles[variant] || variantStyles.info

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      {/* Scrim */}
      <div
        className="fixed inset-0 animate-md-fade-in"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.32)' }}
        onClick={onCancel}
      />

      {/* Dialog */}
      <div
        className="relative w-full max-w-sm p-6 animate-md-scale-in"
        style={{
          backgroundColor: 'var(--md-surface-container-high)',
          borderRadius: 'var(--md-shape-xl)',
          boxShadow: 'var(--md-elevation-3)',
        }}
      >
        {/* Icon */}
        <div
          className="mx-auto w-10 h-10 rounded-full flex items-center justify-center mb-4"
          style={{ backgroundColor: variant === 'danger' ? 'var(--md-error-container)' : 'var(--md-primary-container)' }}
        >
          {variant === 'danger' ? (
            <svg className="w-5 h-5" style={{ color: 'var(--md-error)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          ) : (
            <svg className="w-5 h-5" style={{ color: 'var(--md-primary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>

        <h3
          id="confirm-dialog-title"
          className="text-center text-lg font-medium"
          style={{ color: 'var(--md-on-surface)' }}
        >
          {title}
        </h3>
        <p
          className="mt-2 text-center text-sm"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          {message}
        </p>

        {/* Actions */}
        <div className="flex gap-2 mt-6 justify-end">
          <button onClick={onCancel} className="md-btn-text">
            {cancelLabel || 'Cancel'}
          </button>
          <button
            ref={confirmRef}
            onClick={onConfirm}
            className="md-btn-filled"
            style={{
              backgroundColor: v.button,
              color: v.onButton,
            }}
          >
            {confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  )
}
