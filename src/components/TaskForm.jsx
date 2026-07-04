import { useState, useEffect } from 'react'

const emptyForm = {
  title: '',
  description: '',
  instructions: '',
  dueDate: '',
  priority: 'medium',
  status: 'todo',
}

export default function TaskForm({ taskToEdit, onSave, onCancel }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  useEffect(() => {
    if (taskToEdit) {
      setForm({
        title: taskToEdit.title,
        description: taskToEdit.description,
        instructions: taskToEdit.instructions || '',
        dueDate: taskToEdit.dueDate,
        priority: taskToEdit.priority,
        status: taskToEdit.status,
      })
    } else {
      setForm(emptyForm)
    }
    setError('')
  }, [taskToEdit])

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Title is required')
      return
    }
    onSave(form)
    setForm(emptyForm)
    setError('')
  }

  const isEditing = !!taskToEdit

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6"
      style={{
        backgroundColor: 'var(--md-surface-container-low)',
        borderRadius: 'var(--md-shape-xl)',
        boxShadow: 'var(--md-elevation-2)',
      }}
    >
      <h2
        className="text-lg font-medium mb-5"
        style={{ color: 'var(--md-on-surface)' }}
      >
        {isEditing ? 'Edit Task' : 'Create Task'}
      </h2>

      {error && (
        <div
          className="flex items-center gap-2 px-4 py-3 mb-4 text-sm animate-md-slide-up"
          style={{
            backgroundColor: 'var(--md-error-container)',
            color: 'var(--md-on-error-container)',
            borderRadius: 'var(--md-shape-sm)',
          }}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Title */}
        <div className="md:col-span-2">
          <label
            htmlFor="title"
            className="block text-xs font-medium mb-1.5"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Title <span style={{ color: 'var(--md-error)' }}>*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="What needs to be done?"
            className="md-field"
          />
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label
            htmlFor="description"
            className="block text-xs font-medium mb-1.5"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            placeholder="Add details..."
            className="md-field resize-none"
          />
        </div>

        {/* Instructions & Context */}
        <div className="md:col-span-2">
          <label
            htmlFor="instructions"
            className="block text-xs font-medium mb-1.5"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Instructions & Context
            <span className="ml-1 font-normal opacity-70">(for AI document generation)</span>
          </label>
          <textarea
            id="instructions"
            name="instructions"
            value={form.instructions}
            onChange={handleChange}
            rows={3}
            placeholder="e.g. 'Write an academic paper about climate change impacts on agriculture' or 'Research paper on machine learning in healthcare - need RRLs'"
            className="md-field resize-none"
          />
        </div>

        {/* Due Date */}
        <div>
          <label
            htmlFor="dueDate"
            className="block text-xs font-medium mb-1.5"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Due Date
          </label>
          <input
            type="date"
            id="dueDate"
            name="dueDate"
            value={form.dueDate}
            onChange={handleChange}
            className="md-field"
          />
        </div>

        {/* Priority */}
        <div>
          <label
            htmlFor="priority"
            className="block text-xs font-medium mb-1.5"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className="md-field"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label
            htmlFor="status"
            className="block text-xs font-medium mb-1.5"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Status
          </label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
            className="md-field"
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 mt-6">
        <button type="submit" className="md-btn-filled">
          {isEditing ? 'Update' : 'Create Task'}
        </button>
        <button type="button" onClick={onCancel} className="md-btn-text">
          Cancel
        </button>
      </div>
    </form>
  )
}
