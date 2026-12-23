import { Calendar, Check, Pencil, Trash2, AlertCircle } from 'lucide-react'
import { formatDueDate, isOverdue } from '../utils/tasks'

const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
}

const CATEGORY_STYLES = {
  Work: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
  Study: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  Personal: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
  Health: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30',
  Shopping: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30',
}

export function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const overdue = isOverdue(task)
  const dueLabel = formatDueDate(task.dueDate)

  return (
    <div
      className={`group rounded-2xl border p-4 transition-all ${
        task.completed
          ? 'bg-slate-50/80 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800/70 opacity-75'
          : overdue
            ? 'bg-white dark:bg-slate-900 border-rose-200 dark:border-rose-500/40 shadow-xs'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 shadow-xs'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <button
          onClick={() => onToggle(task.id)}
          aria-label={task.completed ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" complete`}
          className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer ${
            task.completed
              ? 'bg-emerald-500 border-emerald-500 text-white'
              : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500 dark:hover:border-indigo-400'
          }`}
        >
          {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p
              className={`text-sm sm:text-base font-semibold leading-snug break-words ${
                task.completed
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {task.title}
            </p>
            <div className="flex items-center gap-1 shrink-0 sm:opacity-75 sm:group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onEdit(task)}
                aria-label={`Edit "${task.title}"`}
                title="Edit task"
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(task.id)}
                aria-label={`Delete "${task.title}"`}
                title="Delete task"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {task.notes && (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed break-words">
              {task.notes}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium
              }`}
            >
              {task.priority}
            </span>

            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                CATEGORY_STYLES[task.category] || CATEGORY_STYLES.Work
              }`}
            >
              {task.category}
            </span>

            {dueLabel && (
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md ${
                  overdue
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                    : dueLabel === 'Today' && !task.completed
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                      : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80'
                }`}
              >
                {overdue ? <AlertCircle className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
                {overdue ? `Overdue · ${dueLabel}` : dueLabel}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
