const MS_PER_DAY = 24 * 60 * 60 * 1000

// Lower number means higher urgency when sorting ties.
const PRIORITY_RANK = {
  urgent: 0,
  high: 1,
  normal: 2,
  low: 3,
}

// Display order for exclusive groups in the exception-first workspace.
export const GROUP_DEFINITIONS = [
  { key: 'overdue', label: 'Overdue' },
  { key: 'blocked', label: 'Blocked' },
  { key: 'due_today', label: 'Due today' },
  { key: 'other_active', label: 'Other active work' },
  { key: 'completed', label: 'Completed' },
]

/**
 * Parses an ISO calendar date string (YYYY-MM-DD) into a UTC midnight timestamp
 * so day-difference math is unaffected by local timezones or DST transitions.
 */
function parseIsoDateToUtcMs(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

function getPriorityRank(priority) {
  return PRIORITY_RANK[priority] ?? Number.MAX_SAFE_INTEGER
}

function compareByPriority(a, b) {
  return getPriorityRank(a.priority) - getPriorityRank(b.priority)
}

function compareById(a, b) {
  if (a.id < b.id) return -1
  if (a.id > b.id) return 1
  return 0
}

function compareByDueAsc(a, b, today) {
  if (today) {
    return getDaysUntilDue(a, today) - getDaysUntilDue(b, today)
  }
  if (a.due < b.due) return -1
  if (a.due > b.due) return 1
  return 0
}

/**
 * Returns true if the job is finished.
 */
export function isCompleted(item) {
  return item.status === 'done'
}

/**
 * Returns true if the job is not finished yet.
 */
export function isActive(item) {
  return !isCompleted(item)
}

/**
 * Returns true if the job is unfinished and its deadline is before `today`.
 */
export function isOverdue(item, today) {
  return isActive(item) && item.due < today
}

/**
 * Returns true if the job is marked as blocked.
 */
export function isBlocked(item) {
  return item.status === 'blocked'
}

/**
 * Returns true if the job is unfinished and due on `today`.
 */
export function isDueToday(item, today) {
  return isActive(item) && item.due === today
}

/**
 * Returns true if the job requires immediate attention:
 * overdue, blocked, or due today (unfinished).
 */
export function needsAttention(item, today) {
  return isOverdue(item, today) || isBlocked(item) || isDueToday(item, today)
}

/**
 * Calculates whole calendar days from `today` until `item.due` using UTC dates.
 * Negative = overdue, 0 = due today, positive = days remaining.
 */
export function getDaysUntilDue(item, today) {
  const diffMs = parseIsoDateToUtcMs(item.due) - parseIsoDateToUtcMs(today)
  return Math.round(diffMs / MS_PER_DAY)
}

/**
 * Computes summary counts across all jobs without modifying input data.
 * Note: `overdue` and `blocked` are inclusive counts (a job that is both
 * overdue and blocked counts in each), while `needsAttention` counts unique jobs.
 */
export function getWorkStats(items, today) {
  const uniqueClients = new Set()
  let active = 0
  let completed = 0
  let overdue = 0
  let blocked = 0
  let dueToday = 0
  let attention = 0

  for (const item of items) {
    uniqueClients.add(item.client)

    if (isCompleted(item)) {
      completed += 1
    } else {
      active += 1
    }

    if (isOverdue(item, today)) {
      overdue += 1
    }

    if (isBlocked(item)) {
      blocked += 1
    }

    if (isDueToday(item, today)) {
      dueToday += 1
    }

    if (needsAttention(item, today)) {
      attention += 1
    }
  }

  return {
    total: items.length,
    uniqueClients: uniqueClients.size,
    active,
    completed,
    overdue,
    blocked,
    dueToday,
    needsAttention: attention,
  }
}

/**
 * Returns a new array sorted according to the business rules for `group`.
 * Never mutates the input array or its items.
 */
export function sortWorkItems(items, group, today) {
  const sorted = [...items]

  sorted.sort((a, b) => {
    switch (group) {
      case 'overdue': {
        // Blocked overdue items surface first because they require unblocking immediately.
        const blockedDiff = Number(isBlocked(b)) - Number(isBlocked(a))
        if (blockedDiff !== 0) return blockedDiff

        const dueDiff = compareByDueAsc(a, b, today)
        if (dueDiff !== 0) return dueDiff

        const priorityDiff = compareByPriority(a, b)
        if (priorityDiff !== 0) return priorityDiff

        return compareById(a, b)
      }

      case 'blocked':
      case 'other_active': {
        const dueDiff = compareByDueAsc(a, b, today)
        if (dueDiff !== 0) return dueDiff

        const priorityDiff = compareByPriority(a, b)
        if (priorityDiff !== 0) return priorityDiff

        return compareById(a, b)
      }

      case 'due_today': {
        // All items share today's deadline, so sort by priority first.
        const priorityDiff = compareByPriority(a, b)
        if (priorityDiff !== 0) return priorityDiff

        return compareById(a, b)
      }

      case 'completed': {
        // Most recently scheduled/delivered deadlines appear first for easy review.
        const dueDiff = compareByDueAsc(b, a, today)
        if (dueDiff !== 0) return dueDiff

        return compareById(a, b)
      }

      default: {
        return compareById(a, b)
      }
    }
  })

  return sorted
}

/**
 * Classifies every job into exactly one exclusive group using this precedence:
 * 1. Completed
 * 2. Overdue
 * 3. Blocked
 * 4. Due today
 * 5. Other active work
 *
 * Returns groups in display order (Overdue, Blocked, Due today, Other active work,
 * Completed), each with its items sorted by `sortWorkItems`.
 */
export function groupWorkItems(items, today) {
  const buckets = {
    overdue: [],
    blocked: [],
    due_today: [],
    other_active: [],
    completed: [],
  }

  for (const item of items) {
    if (isCompleted(item)) {
      buckets.completed.push(item)
    } else if (isOverdue(item, today)) {
      buckets.overdue.push(item)
    } else if (isBlocked(item)) {
      buckets.blocked.push(item)
    } else if (isDueToday(item, today)) {
      buckets.due_today.push(item)
    } else {
      buckets.other_active.push(item)
    }
  }

  return GROUP_DEFINITIONS.map(({ key, label }) => ({
    key,
    label,
    items: sortWorkItems(buckets[key], key, today),
  }))
}
