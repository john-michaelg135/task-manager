import DarkModeToggle from './DarkModeToggle'

export default function LandingPage({ onGetStarted }) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--md-surface)' }}
    >
      {/* Nav */}
      <nav className="w-full px-6 py-4 flex items-center justify-between max-w-5xl mx-auto">
        <span
          className="text-lg font-semibold tracking-tight"
          style={{ color: 'var(--md-on-surface)' }}
        >
          TaskFlow
        </span>
        <DarkModeToggle />
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-3xl mx-auto">
        <div className="animate-md-slide-up">
          {/* Icon */}
          <div
            className="w-20 h-20 rounded-3xl mx-auto mb-8 flex items-center justify-center animate-md-scale-in"
            style={{
              backgroundColor: 'var(--md-primary-container)',
              boxShadow: 'var(--md-elevation-3)',
            }}
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ color: 'var(--md-on-primary-container)' }}
            >
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
            </svg>
          </div>

          {/* Headline */}
          <h1
            className="text-4xl sm:text-5xl font-bold tracking-tight mb-4"
            style={{ color: 'var(--md-on-surface)' }}
          >
            Organize your work,
            <br />
            <span style={{ color: 'var(--md-primary)' }}>amplify your focus.</span>
          </h1>

          <p
            className="text-base sm:text-lg mb-10 max-w-md mx-auto leading-relaxed"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            A clean, fast task manager with AI-powered document generation.
            Prioritize what matters, search instantly, and let AI handle the writing.
          </p>

          {/* CTA */}
          <button
            onClick={onGetStarted}
            className="md-btn-filled"
            style={{
              height: 52,
              padding: '0 36px',
              fontSize: '1rem',
              boxShadow: 'var(--md-elevation-2)',
            }}
          >
            Get Started
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3 mt-14 animate-md-fade-in" style={{ animationDelay: '200ms' }}>
          {['Priority Levels', 'Smart Filters', 'AI Documents', 'Dark Mode', 'Instant Search'].map(
            (feature) => (
              <span
                key={feature}
                className="md-chip"
                style={{ cursor: 'default' }}
              >
                {feature}
              </span>
            )
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-6 text-center">
        <p className="text-xs" style={{ color: 'var(--md-on-surface-variant)', opacity: 0.6 }}>
          Built with React, Tailwind CSS & Material You
        </p>
      </footer>
    </div>
  )
}
