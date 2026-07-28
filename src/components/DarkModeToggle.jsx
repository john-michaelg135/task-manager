import { useState, useEffect } from 'react'

export default function DarkModeToggle() {
  const [dark, setDark] = useState(() => {
    const stored = localStorage.getItem('theme')
    if (stored) return stored === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  const [animating, setAnimating] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  function toggle() {
    setAnimating(true)
    setDark((d) => !d)
    setTimeout(() => setAnimating(false), 600)
  }

  // Moon mask offset — when dark, the mask circle moves over the sun to create a crescent
  const maskCx = dark ? 15 : 28
  const maskCy = dark ? 7 : -2

  return (
    <button
      onClick={toggle}
      className="md-btn-text"
      style={{ minWidth: 40, padding: '0 10px', overflow: 'visible' }}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
        style={{
          animation: animating ? 'bounce-morph 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'none',
        }}
      >
        <defs>
          <mask id="moon-mask">
            {/* White = visible, black = hidden */}
            <rect width="100%" height="100%" fill="white" />
            <circle
              cx={maskCx}
              cy={maskCy}
              r="7"
              fill="black"
              style={{
                transition: 'cx 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), cy 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            />
          </mask>
        </defs>

        {/* Main circle — masked to become crescent in dark mode */}
        <circle
          cx="12"
          cy="12"
          r="5"
          mask="url(#moon-mask)"
          style={{
            transition: 'r 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            r: dark ? 8 : 5,
          }}
        />

        {/* Sun rays — scale down to 0 in dark mode */}
        <g
          style={{
            transformOrigin: '12px 12px',
            transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease',
            transform: dark ? 'scale(0) rotate(45deg)' : 'scale(1) rotate(0deg)',
            opacity: dark ? 0 : 1,
          }}
        >
          <line x1="12" y1="1" x2="12" y2="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="20" x2="12" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="17.66" y1="17.66" x2="19.78" y2="19.78" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="1" y1="12" x2="4" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="12" x2="23" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="4.22" y1="19.78" x2="6.34" y2="17.66" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="17.66" y1="6.34" x2="19.78" y2="4.22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    </button>
  )
}
