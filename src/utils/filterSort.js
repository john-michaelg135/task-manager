export function filterByStatus(tasks, status) {
  if (!status || status === 'all') return tasks
  return tasks.filter((task) => task.status === status)
}

export function filterByPriority(tasks, priority) {
  if (!priority || priority === 'all') return tasks
  return tasks.filter((task) => task.priority === priority)
}

export function sortByDueDate(tasks, direction = 'asc') {
  return [...tasks].sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0
    if (!a.dueDate) return 1
    if (!b.dueDate) return -1
    const comparison = new Date(a.dueDate) - new Date(b.dueDate)
    return direction === 'asc' ? comparison : -comparison
  })
}

export function searchTasks(tasks, query) {
  if (!query || !query.trim()) return tasks
  const lower = query.toLowerCase().trim()
  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(lower) ||
      task.description.toLowerCase().includes(lower)
  )
}

export function applyFilters(tasks, { status, priority, sortDirection, searchQuery }) {
  let result = tasks
  result = searchTasks(result, searchQuery)
  result = filterByStatus(result, status)
  result = filterByPriority(result, priority)
  result = sortByDueDate(result, sortDirection)
  return result
}
