import { useState, useEffect } from 'react'

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query)
    }, 300)
    return () => clearTimeout(timer)
  }, [query, onSearch])

  return (
    <div
      className="relative transition-all"
      style={{
        transitionDuration: 'var(--md-duration-medium2)',
        transitionTimingFunction: 'var(--md-motion-spring)',
        transform: isFocused ? 'scale(1.01)' : 'scale(1)',
      }}
    >
      <div
        className="flex items-center gap-3 px-4 py-3 transition-all"
        style={{
          backgroundColor: isFocused ? 'var(--md-surface-container-high)' : 'var(--md-surface-container)',
          borderRadius: 'var(--md-shape-full)',
          boxShadow: isFocused ? 'var(--md-elevation-2)' : 'var(--md-elevation-1)',
          transitionDuration: 'var(--md-duration-medium1)',
          transitionTimingFunction: 'var(--md-motion-standard)',
        }}
      >
        <svg
          className="w-5 h-5 shrink-0 transition-colors"
          style={{
            color: isFocused ? 'var(--md-primary)' : 'var(--md-on-surface-variant)',
            transitionDuration: 'var(--md-duration-short3)',
          }}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Search tasks..."
          className="flex-1 bg-transparent outline-none text-sm"
          style={{ color: 'var(--md-on-surface)' }}
          aria-label="Search tasks"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="p-1 rounded-full transition-all"
            style={{
              color: 'var(--md-on-surface-variant)',
              transitionDuration: 'var(--md-duration-short3)',
              transitionTimingFunction: 'var(--md-motion-spring)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'color-mix(in srgb, var(--md-on-surface) 8%, transparent)'
              e.currentTarget.style.transform = 'scale(1.1)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
              e.currentTarget.style.transform = 'scale(1)'
            }}
            aria-label="Clear search"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
