import { getDaysUntilDue, isCompleted } from './workUtils.js'

const STATUS_LABELS = {
  todo: 'To do',
  in_progress: 'In progress',
  client_review: 'Client review',
  blocked: 'Blocked',
  done: 'Done',
}

const PRIORITY_LABELS = {
  urgent: 'Urgent',
  high: 'High',
  normal: 'Normal',
  low: 'Low',
}

const GROUP_DISPLAY_LABELS = {
  overdue: 'Overdue',
  blocked: 'Blocked — not overdue',
  due_today: 'Due today',
  other_active: 'Other active work',
  completed: 'Completed',
}

export const URGENCY_LABELS = Object.freeze({
  overdue: 'Overdue',
  blocked: 'Blocked',
  due_today: 'Due today',
})

export function getStatusLabel(status) {
  return STATUS_LABELS[status] ?? status
}

export function getPriorityLabel(priority) {
  return PRIORITY_LABELS[priority] ?? priority
}

export function getGroupDisplayLabel(groupKey) {
  return GROUP_DISPLAY_LABELS[groupKey] ?? groupKey
}

/**
 * Formats an ISO date (YYYY-MM-DD) in UTC so it never shifts across timezones.
 */
export function formatShortDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const utcDate = new Date(Date.UTC(year, month - 1, day))
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate)
}

/**
 * Formats an ISO date (YYYY-MM-DD) with weekday and year for expanded details.
 */
export function formatFullDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const utcDate = new Date(Date.UTC(year, month - 1, day))
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate)
}

/**
 * Converts a job's due date into a human-friendly relative label
 * anchored to the dataset's reference date. Completed jobs show
 * their short calendar date instead of urgency language.
 */
export function formatRelativeDue(item, today) {
  if (isCompleted(item)) {
    return formatShortDate(item.due)
  }

  const diffDays = getDaysUntilDue(item, today)

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays)
    return `${overdueDays} ${overdueDays === 1 ? 'day' : 'days'} overdue`
  }

  if (diffDays === 0) return 'Due today'
  if (diffDays === 1) return 'Due tomorrow'
  return `In ${diffDays} days`
}
