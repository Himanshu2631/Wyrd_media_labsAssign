import { ChevronDown, ChevronRight } from 'lucide-react'
import {
  isBlocked,
  isCompleted,
  isDueToday,
  isOverdue,
} from '../../utils/workUtils.js'
import {
  formatFullDate,
  formatRelativeDue,
  getPriorityLabel,
  getStatusLabel,
} from '../../utils/workFormat.js'
import WorkDetails from './WorkDetails.jsx'

function getStatusStyles(status) {
  switch (status) {
    case 'blocked':
      return { text: 'text-blocked-text', marker: 'bg-blocked rotate-45 rounded-none' }
    case 'done':
      return { text: 'text-completed', marker: 'bg-completed rounded-full' }
    case 'in_progress':
      return { text: 'text-ink', marker: 'bg-due-today rounded-full' }
    case 'client_review':
      return { text: 'text-ink', marker: 'border border-ink bg-transparent rotate-45 rounded-none' }
    default:
      return { text: 'text-ink-secondary', marker: 'border border-ink-secondary bg-transparent rounded-full' }
  }
}

function getPriorityClasses(priority) {
  switch (priority) {
    case 'urgent':
      return 'font-medium uppercase tracking-[0.06em] text-[11px] text-overdue'
    case 'high':
      return 'font-serif italic text-[14px] text-ink'
    case 'low':
      return 'font-serif italic text-[13.5px] text-ink-secondary'
    default:
      return 'text-[12.5px] text-ink-secondary'
  }
}

function WorkRow({ item, today, peopleByInitials, isExpanded, onToggle, showCopyId = false }) {
  const completed = isCompleted(item)
  const overdue = isOverdue(item, today)
  const blocked = isBlocked(item)
  const dueToday = isDueToday(item, today)
  const statusStyle = getStatusStyles(item.status)
  const detailsId = `details-desktop-${item.id}`

  let accentBorder = 'border-l-[3px] border-l-transparent'
  if (overdue) accentBorder = 'border-l-[3px] border-l-overdue'
  else if (blocked) accentBorder = 'border-l-[3px] border-l-blocked'
  else if (dueToday) accentBorder = 'border-l-[3px] border-l-due-today'

  let deadlineClass = 'font-serif italic text-[13px] text-ink-secondary'
  if (overdue) deadlineClass = 'font-sans not-italic text-[12.5px] font-semibold text-overdue'
  else if (dueToday) deadlineClass = 'font-sans not-italic text-[12.5px] font-semibold text-due-today'

  const ownerNames = item.owners
    .map((initials) => peopleByInitials.get(initials)?.name ?? initials)
    .join(', ')

  return (
    <>
      <tr
        className={`border-b border-border-subtle transition-colors last:border-b-0 ${
          isExpanded ? 'bg-surface-subtle/60' : 'hover:bg-surface-subtle/60'
        }`}
      >
        <td className={`py-2.5 pl-3 pr-3 align-middle ${accentBorder}`}>
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls={detailsId}
            onClick={() => onToggle(item.id)}
            className="flex w-full items-start gap-2 text-left"
          >
            {isExpanded ? (
              <ChevronDown
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-secondary"
                aria-hidden="true"
              />
            ) : (
              <ChevronRight
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-secondary"
                aria-hidden="true"
              />
            )}
            <span className="min-w-0">
              <span
                className={`block text-[13px] leading-snug ${
                  completed ? 'text-ink-secondary line-through' : 'font-medium text-ink'
                }`}
              >
                {item.title}
                {showCopyId && item.isDemoCopy && (
                  <span className="ml-1.5 inline-block rounded-sm border border-border bg-bg px-1 py-0.5 align-middle font-mono text-[10px] font-normal leading-none text-ink-secondary no-underline">
                    {item.id}
                  </span>
                )}
              </span>
              {overdue && blocked && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-sm bg-blocked-bg px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-blocked-text">
                  Also blocked
                </span>
              )}
            </span>
          </button>
        </td>

        <td className="px-2 py-2.5 align-middle">
          <div className="truncate text-[12.5px] text-ink">{item.client}</div>
          <div className="truncate text-[11px] text-ink-secondary">{item.brand}</div>
        </td>

        <td className="px-2 py-2.5 align-middle">
          <span
            className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium ${statusStyle.text}`}
          >
            <span
              className={`h-2 w-2 shrink-0 ${statusStyle.marker}`}
              aria-hidden="true"
            />
            <span className="truncate">{getStatusLabel(item.status)}</span>
          </span>
        </td>

        <td className="px-2 py-2.5 align-middle">
          <span className={getPriorityClasses(item.priority)}>
            {getPriorityLabel(item.priority)}
          </span>
        </td>

        <td className="px-2 py-2.5 align-middle">
          <span
            className="inline-flex flex-wrap gap-1"
            aria-label={`Owners: ${ownerNames}`}
          >
            {item.owners.map((initials) => {
              const person = peopleByInitials.get(initials)
              const label = person ? `${person.name} (${person.role})` : initials
              return (
                <span
                  key={initials}
                  title={label}
                  className="inline-flex items-center justify-center rounded-sm border border-border bg-bg px-1.5 py-0.5 font-mono text-[10.5px] text-ink"
                >
                  {initials}
                </span>
              )
            })}
          </span>
        </td>

        <td className="py-2.5 pl-2 pr-4 text-right align-middle">
          <time
            dateTime={item.due}
            title={formatFullDate(item.due)}
            className={`tabular-nums ${deadlineClass}`}
          >
            {formatRelativeDue(item, today)}
          </time>
        </td>
      </tr>

      <tr
        id={detailsId}
        hidden={!isExpanded}
        className="border-b border-border-subtle last:border-b-0"
      >
        {isExpanded && (
          <td colSpan={6} className="p-0">
            <WorkDetails
              item={item}
              today={today}
              peopleByInitials={peopleByInitials}
            />
          </td>
        )}
      </tr>
    </>
  )
}

export default WorkRow
