export const CATEGORIES = ['Work', 'Study', 'Personal', 'Health', 'Shopping']

export const PRIORITIES = ['High', 'Medium', 'Low']

export const PRIORITY_ORDER = {
  High: 3,
  Medium: 2,
  Low: 1,
}

export function getTodayISO() {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function shiftDaysISO(offset) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isOverdue(task) {
  if (!task.dueDate || task.completed) return false
  return task.dueDate < getTodayISO()
}

export function formatDueDate(dateStr) {
  if (!dateStr) return ''
  const today = getTodayISO()
  const tomorrow = shiftDaysISO(1)
  const yesterday = shiftDaysISO(-1)

  if (dateStr === today) return 'Today'
  if (dateStr === tomorrow) return 'Tomorrow'
  if (dateStr === yesterday) return 'Yesterday'

  const d = new Date(dateStr + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function generateId() {
  return `task_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}

export const INITIAL_TASKS = [
  {
    id: 'task_seed_1',
    title: 'Review School Management System dashboard updates',
    notes: 'Check the 50-student limit bar and responsive charts on mobile.',
    category: 'Work',
    priority: 'High',
    dueDate: getTodayISO(),
    completed: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 6,
  },
  {
    id: 'task_seed_2',
    title: 'Practice Flask REST API authentication flow',
    notes: 'Add JWT token refresh example and document endpoints in README.',
    category: 'Study',
    priority: 'Medium',
    dueDate: shiftDaysISO(1),
    completed: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
  },
  {
    id: 'task_seed_3',
    title: 'Add email and LinkedIn link to portfolio website',
    notes: 'Update Contact section and redeploy GitHub Pages.',
    category: 'Work',
    priority: 'Medium',
    dueDate: shiftDaysISO(-1),
    completed: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 12,
  },
  {
    id: 'task_seed_4',
    title: 'Evening 30-minute walk',
    notes: '',
    category: 'Health',
    priority: 'Low',
    dueDate: getTodayISO(),
    completed: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
  },
  {
    id: 'task_seed_5',
    title: 'Buy notebook and USB-C charging cable',
    notes: '',
    category: 'Shopping',
    priority: 'Low',
    dueDate: shiftDaysISO(2),
    completed: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 3,
  },
]
