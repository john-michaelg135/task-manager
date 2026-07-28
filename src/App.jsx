import { useState, useCallback } from 'react'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'
import SearchBar from './components/SearchBar'
import FilterBar from './components/FilterBar'
import ConfirmDialog from './components/ConfirmDialog'
import Toast from './components/Toast'
import TaskDetailModal from './components/TaskDetailModal'
import DarkModeToggle from './components/DarkModeToggle'
import LandingPage from './components/LandingPage'
import { getTasks, createTask, updateTask, deleteTask } from './services/taskService'
import { applyFilters } from './utils/filterSort'

export default function App() {
  const [showLanding, setShowLanding] = useState(() => {
    return !localStorage.getItem('hasVisited')
  })

  const [tasks, setTasks] = useState(getTasks)
  const [taskToEdit, setTaskToEdit] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    sortDirection: 'asc',
  })
  const [searchQuery, setSearchQuery] = useState('')

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: '',
    message: '',
    confirmLabel: '',
    variant: 'danger',
    taskId: null,
  })

  // Toast state
  const [toast, setToast] = useState({
    open: false,
    message: '',
    type: 'success',
  })

  // Detail modal state
  const [detailTask, setDetailTask] = useState(null)

  function showToast(message, type = 'success') {
    setToast({ open: true, message, type })
  }

  function refreshTasks() {
    setTasks(getTasks())
  }

  function handleSave(formData) {
    if (taskToEdit) {
      updateTask(taskToEdit.id, formData)
      showToast('Task updated successfully!')
    } else {
      createTask(formData)
      showToast('Task created successfully!')
    }
    setTaskToEdit(null)
    setShowForm(false)
    refreshTasks()
  }

  function handleEdit(task) {
    setTaskToEdit(task)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleDeleteRequest(id) {
    const task = tasks.find((t) => t.id === id)
    setConfirmDialog({
      open: true,
      title: 'Delete Task',
      message: `Are you sure you want to delete "${task?.title || 'this task'}"? This action cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'danger',
      taskId: id,
    })
  }

  function handleDeleteConfirm() {
    deleteTask(confirmDialog.taskId)
    setConfirmDialog((prev) => ({ ...prev, open: false }))
    refreshTasks()
    showToast('Task deleted successfully!')
  }

  function handleDeleteCancel() {
    setConfirmDialog((prev) => ({ ...prev, open: false }))
  }

  function handleCancel() {
    setTaskToEdit(null)
    setShowForm(false)
  }

  function handleAddNew() {
    setTaskToEdit(null)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSearch = useCallback((query) => {
    setSearchQuery(query)
  }, [])

  const filteredTasks = applyFilters(tasks, {
    ...filters,
    searchQuery,
  })

  function handleGetStarted() {
    localStorage.setItem('hasVisited', 'true')
    setShowLanding(false)
  }

  if (showLanding) {
    return <LandingPage onGetStarted={handleGetStarted} />
  }

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: 'var(--md-surface)' }}
    >
      {/* Top App Bar */}
      <header
        className="sticky top-0 z-40 animate-md-fade-in"
        style={{
          backgroundColor: 'var(--md-surface)',
          borderBottom: '1px solid var(--md-outline-variant)',
        }}
      >
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1
              className="text-xl font-medium tracking-tight"
              style={{ color: 'var(--md-on-surface)' }}
            >
              Task Manager
            </h1>
            <p
              className="text-xs mt-0.5"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
              {filteredTasks.length !== tasks.length && ` · ${filteredTasks.length} shown`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <DarkModeToggle />
            {!showForm && (
              <button
                onClick={handleAddNew}
                className="md-fab animate-md-scale-in"
                style={{ height: '48px', minWidth: '48px', padding: '0 20px' }}
                aria-label="Add new task"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="hidden sm:inline">New Task</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-6 py-6">
        {/* Task Form */}
        {showForm && (
          <div className="animate-md-slide-up mb-8">
            <TaskForm taskToEdit={taskToEdit} onSave={handleSave} onCancel={handleCancel} />
          </div>
        )}

        {/* Search & Filters */}
        <div className="space-y-4 mb-6 animate-md-fade-in">
          <SearchBar onSearch={handleSearch} />
          <FilterBar filters={filters} onFilterChange={setFilters} />
        </div>

        {/* Task List */}
        <TaskList tasks={filteredTasks} onEdit={handleEdit} onDelete={handleDeleteRequest} onTaskClick={setDetailTask} />
      </main>

      {/* Task Detail Modal */}
      <TaskDetailModal
        task={detailTask}
        open={!!detailTask}
        onClose={() => setDetailTask(null)}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        variant={confirmDialog.variant}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      {/* Toast */}
      <Toast
        open={toast.open}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
      />
    </div>
  )
}
