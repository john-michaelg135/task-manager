function ChipGroup({ label, options, value, onChange }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span
        className="text-xs font-medium shrink-0"
        style={{ color: 'var(--md-on-surface-variant)' }}
      >
        {label}
      </span>
      <div className="flex gap-1.5 flex-wrap">
        {options.map((option) => {
          const isSelected = value === option.value
          return (
            <button
              key={option.value}
              onClick={() => onChange(option.value)}
              className={`md-chip ${isSelected ? 'md-chip-selected' : ''}`}
              style={{
                animation: isSelected ? 'md-chip-select var(--md-duration-short4) var(--md-motion-spring)' : 'none',
              }}
              aria-pressed={isSelected}
            >
              {isSelected && (
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              )}
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function FilterBar({ filters, onFilterChange }) {
  function handleChange(key, value) {
    onFilterChange({ ...filters, [key]: value })
  }

  const statusOptions = [
    { value: 'all', label: 'All' },
    { value: 'todo', label: 'To Do' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'done', label: 'Done' },
  ]

  const priorityOptions = [
    { value: 'all', label: 'All' },
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ]

  const sortOptions = [
    { value: 'asc', label: '↑ Earliest' },
    { value: 'desc', label: '↓ Latest' },
  ]

  return (
    <div
      className="p-4 space-y-3"
      style={{
        backgroundColor: 'var(--md-surface-container-low)',
        borderRadius: 'var(--md-shape-lg)',
      }}
    >
      <ChipGroup
        label="Status"
        options={statusOptions}
        value={filters.status}
        onChange={(v) => handleChange('status', v)}
      />
      <ChipGroup
        label="Priority"
        options={priorityOptions}
        value={filters.priority}
        onChange={(v) => handleChange('priority', v)}
      />
      <ChipGroup
        label="Sort"
        options={sortOptions}
        value={filters.sortDirection}
        onChange={(v) => handleChange('sortDirection', v)}
      />
    </div>
  )
}
