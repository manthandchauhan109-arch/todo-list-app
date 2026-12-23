import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckSquare,
  ListTodo,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react'
import { EditTaskModal } from './components/EditTaskModal'
import { TaskItem } from './components/TaskItem'
import {
  CATEGORIES,
  INITIAL_TASKS,
  PRIORITIES,
  PRIORITY_ORDER,
  generateId,
  getTodayISO,
  isOverdue,
} from './utils/tasks'

const STORAGE_KEY = 'taskflow_todo_v1'
const THEME_KEY = 'taskflow_theme'

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_TASKS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : INITIAL_TASKS
  } catch {
    return INITIAL_TASKS
  }
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark'
    } catch {
      return false
    }
  })

  // Quick-add form state
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [category, setCategory] = useState('Work')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState(getTodayISO())
  const [showOptions, setShowOptions] = useState(false)

  // Filters & sorting
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('newest')

  // Editing & undo toast
  const [editingTask, setEditingTask] = useState(null)
  const [undoItem, setUndoItem] = useState(null)
  const undoTimerRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    } catch {
      // ignore storage quota errors
    }
  }, [tasks])

  useEffect(() => {
    const root = document.documentElement
    if (dark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
    } catch {
      // ignore storage errors
    }
  }, [dark])

  useEffect(() => {
    return () => window.clearTimeout(undoTimerRef.current)
  }, [])

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((t) => t.completed).length
    const active = total - completed
    const overdue = tasks.filter(isOverdue).length
    const progress = total ? Math.round((completed / total) * 100) : 0
    return { total, completed, active, overdue, progress }
  }, [tasks])

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = tasks.filter((t) => {
      if (statusFilter === 'Active' && t.completed) return false
      if (statusFilter === 'Completed' && !t.completed) return false
      if (statusFilter === 'Overdue' && !isOverdue(t)) return false
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !(t.notes || '').toLowerCase().includes(q) &&
        !t.category.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1
      if (sortBy === 'priority') {
        return (PRIORITY_ORDER[b.priority] || 0) - (PRIORITY_ORDER[a.priority] || 0)
      }
      if (sortBy === 'dueDate') {
        const da = a.dueDate || '9999-12-31'
        const db = b.dueDate || '9999-12-31'
        return da.localeCompare(db)
      }
      return (b.createdAt || 0) - (a.createdAt || 0)
    })
  }, [tasks, statusFilter, categoryFilter, search, sortBy])

  function handleAddTask(e) {
    e.preventDefault()
    if (!title.trim()) return
    const newTask = {
      id: generateId(),
      title: title.trim(),
      notes: notes.trim(),
      category,
      priority,
      dueDate,
      completed: false,
      createdAt: Date.now(),
    }
    setTasks((prev) => [newTask, ...prev])
    setTitle('')
    setNotes('')
  }

  function handleToggle(id) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  function handleSaveEdit(id, updates) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)))
  }

  function handleDelete(id) {
    const index = tasks.findIndex((t) => t.id === id)
    if (index === -1) return
    const removed = tasks[index]
    setTasks((prev) => prev.filter((t) => t.id !== id))
    setUndoItem({ task: removed, index })
    window.clearTimeout(undoTimerRef.current)
    undoTimerRef.current = window.setTimeout(() => setUndoItem(null), 5000)
  }

  function handleUndo() {
    if (!undoItem) return
    setTasks((prev) => {
      const next = [...prev]
      next.splice(Math.min(undoItem.index, next.length), 0, undoItem.task)
      return next
    })
    setUndoItem(null)
    window.clearTimeout(undoTimerRef.current)
  }

  function handleClearCompleted() {
    setTasks((prev) => prev.filter((t) => !t.completed))
  }

  const STATUS_TABS = [
    { key: 'All', count: stats.total },
    { key: 'Active', count: stats.active },
    { key: 'Completed', count: stats.completed },
    { key: 'Overdue', count: stats.overdue },
  ]

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Subtle Top Gradient Backdrop */}
      <div className="fixed inset-x-0 top-0 h-72 bg-gradient-to-b from-indigo-100/70 via-slate-50/50 to-transparent dark:from-indigo-950/40 dark:via-slate-950/30 dark:to-transparent pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <header className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/25">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                TaskFlow
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Stay organized, focused, and on schedule
              </p>
            </div>
          </div>

          <button
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle dark mode"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-400 transition-colors shadow-xs cursor-pointer"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        {/* Progress Overview Card */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="grid grid-cols-3 gap-5 sm:gap-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Active
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {stats.active}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Completed
                </p>
                <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
                  {stats.completed}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Overdue
                </p>
                <p
                  className={`text-2xl font-extrabold tabular-nums mt-0.5 ${
                    stats.overdue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {stats.overdue}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-3.5 h-3.5" /> {stats.progress}% Done
              </span>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums mt-0.5">
                {stats.completed} of {stats.total} tasks
              </p>
            </div>
          </div>

          <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300"
              style={{ width: `${stats.progress}%` }}
            />
          </div>
        </section>

        {/* Add Task Form */}
        <form
          onSubmit={handleAddTask}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm mb-6 space-y-3"
        >
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => setShowOptions(true)}
              placeholder="What do you need to get done?"
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!title.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              <Plus className="w-4 h-4" /> Add Task
            </button>
          </div>

          <div
            className={`grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-1 ${
              showOptions || title ? '' : 'hidden sm:grid'
            }`}
          >
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note..."
              className="sm:col-span-4 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              aria-label="Task priority"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>Priority: {p}</option>
              ))}
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Task category"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Due date"
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>
        </form>

        {/* Search, Filter Tabs & Sort */}
        <section className="space-y-3 mb-5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort tasks"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
              >
                <option value="newest">Sort: Newest</option>
                <option value="dueDate">Sort: Due Date</option>
                <option value="priority">Sort: Priority</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1 gap-0.5">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab.key
                return (
                  <button
                    key={tab.key}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>{tab.key}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                        active
                          ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                          : 'bg-slate-300/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                )
              })}
            </div>

            {stats.completed > 0 && (
              <button
                onClick={handleClearCompleted}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear Completed
              </button>
            )}
          </div>
        </section>

        {/* Task List */}
        <section className="space-y-3">
          {filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onEdit={setEditingTask}
              onDelete={handleDelete}
            />
          ))}

          {!filteredTasks.length && (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 py-14 px-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <ListTodo className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No tasks found
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {search || statusFilter !== 'All' || categoryFilter !== 'All'
                  ? 'Try clearing your search or switching filters.'
                  : 'Add your first task above to get started.'}
              </p>
            </div>
          )}
        </section>

        <footer className="mt-10 text-center text-xs text-slate-400 dark:text-slate-600">
          Saved automatically in your browser · TaskFlow To-Do List
        </footer>
      </div>

      {/* Edit Modal */}
      <EditTaskModal
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSave={handleSaveEdit}
      />

      {/* Undo Delete Toast */}
      {undoItem && (
        <div className="fixed bottom-5 right-5 z-50">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 dark:bg-slate-800 text-white border border-slate-700 shadow-xl text-sm">
            <span className="truncate max-w-[200px]">
              Deleted &ldquo;{undoItem.task.title}&rdquo;
            </span>
            <button
              onClick={handleUndo}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3 h-3" /> Undo
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
