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

function WorkCard({ item, today, peopleByInitials, isExpanded, onToggle, showCopyId = false }) {
  const completed = isCompleted(item)
  const overdue = isOverdue(item, today)
  const blocked = isBlocked(item)
  const dueToday = isDueToday(item, today)
  const detailsId = `details-mobile-${item.id}`

  let accentBorder = 'border-l-[3px] border-l-border'
  if (overdue) accentBorder = 'border-l-[3px] border-l-overdue'
  else if (blocked) accentBorder = 'border-l-[3px] border-l-blocked'
  else if (dueToday) accentBorder = 'border-l-[3px] border-l-due-today'
  else if (completed) accentBorder = 'border-l-[3px] border-l-completed'

  let deadlineClass = 'font-serif italic text-[13px] text-ink-secondary'
  if (overdue) deadlineClass = 'font-sans not-italic text-[12.5px] font-semibold text-overdue'
  else if (dueToday) deadlineClass = 'font-sans not-italic text-[12.5px] font-semibold text-due-today'

  let statusClass = 'text-ink'
  if (blocked) statusClass = 'text-blocked-text'
  else if (completed) statusClass = 'text-completed'
  else if (item.status === 'todo') statusClass = 'text-ink-secondary'

  const ownerNames = item.owners
    .map((initials) => peopleByInitials.get(initials)?.name ?? initials)
    .join(', ')

  return (
    <article
      className={`overflow-hidden rounded border border-border bg-surface ${accentBorder}`}
    >
      <div className="px-3 py-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3
              className={`text-[13.5px] leading-snug ${
                completed ? 'text-ink-secondary line-through' : 'font-medium text-ink'
              }`}
            >
              {item.title}
              {showCopyId && item.isDemoCopy && (
                <span className="ml-1.5 inline-block rounded-sm border border-border bg-bg px-1 py-0.5 align-middle font-mono text-[10px] font-normal leading-none text-ink-secondary no-underline">
                  {item.id}
                </span>
              )}
            </h3>
            <p className="mt-1 text-[12px] text-ink-secondary">
              {item.client} · {item.brand}
            </p>
          </div>

          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls={detailsId}
            aria-label={
              isExpanded ? `Hide details for ${item.title}` : `Show details for ${item.title}`
            }
            onClick={() => onToggle(item.id)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded border border-border bg-bg text-ink transition-colors hover:bg-surface-subtle"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Display both overdue and blocked tags when both conditions apply */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
          {overdue && (
            <span className="rounded-sm bg-overdue-bg px-1.5 py-0.5 font-medium text-overdue">
              Overdue
            </span>
          )}
          <span
            className={`rounded-sm border border-border-subtle px-1.5 py-0.5 font-medium ${
              blocked ? 'border-blocked/30 bg-blocked-bg text-blocked-text' : statusClass
            }`}
          >
            {getStatusLabel(item.status)}
          </span>
          <span
            className={`rounded-sm border border-border-subtle px-1.5 py-0.5 ${
              item.priority === 'urgent'
                ? 'font-medium uppercase tracking-[0.06em] text-[10px] text-overdue'
                : item.priority === 'high'
                  ? 'font-serif italic text-[12px] text-ink'
                  : 'text-ink-secondary'
            }`}
          >
            {getPriorityLabel(item.priority)} priority
          </span>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border-subtle pt-2">
          <span
            className="inline-flex flex-wrap gap-1"
            aria-label={`Owners: ${ownerNames}`}
          >
            {item.owners.map((initials) => {
              const person = peopleByInitials.get(initials)
              return (
                <span
                  key={initials}
                  title={person ? `${person.name} (${person.role})` : initials}
                  className="rounded-sm border border-border bg-bg px-1.5 py-0.5 font-mono text-[10.5px] text-ink"
                >
                  {initials}
                </span>
              )
            })}
          </span>

          <time
            dateTime={item.due}
            title={formatFullDate(item.due)}
            className={`tabular-nums ${deadlineClass}`}
          >
            {formatRelativeDue(item, today)}
          </time>
        </div>
      </div>

      <div
        id={detailsId}
        hidden={!isExpanded}
        className={isExpanded ? 'border-t border-border-subtle' : undefined}
      >
        {isExpanded && (
          <WorkDetails
            item={item}
            today={today}
            peopleByInitials={peopleByInitials}
          />
        )}
      </div>
    </article>
  )
}

export default WorkCard
