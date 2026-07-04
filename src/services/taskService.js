const STORAGE_KEY = 'tasks'

function getAll() {
  const data = localStorage.getItem(STORAGE_KEY)
  return data ? JSON.parse(data) : []
}

function save(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}

export function getTasks() {
  return getAll()
}

export function getTaskById(id) {
  const tasks = getAll()
  return tasks.find((task) => task.id === id) || null
}

export function createTask(task) {
  const tasks = getAll()
  const newTask = {
    id: crypto.randomUUID(),
    title: task.title,
    description: task.description || '',
    instructions: task.instructions || '',
    dueDate: task.dueDate || '',
    priority: task.priority || 'medium',
    status: task.status || 'todo',
    createdAt: new Date().toISOString(),
  }
  tasks.push(newTask)
  save(tasks)
  return newTask
}

export function updateTask(id, updates) {
  const tasks = getAll()
  const index = tasks.findIndex((task) => task.id === id)
  if (index === -1) return null
  tasks[index] = { ...tasks[index], ...updates, id }
  save(tasks)
  return tasks[index]
}

export function deleteTask(id) {
  const tasks = getAll()
  const filtered = tasks.filter((task) => task.id !== id)
  if (filtered.length === tasks.length) return false
  save(filtered)
  return true
}
