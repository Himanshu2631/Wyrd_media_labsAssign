import { isBlocked, isOverdue, isDueToday } from '../../utils/workUtils.js'
import {
  formatFullDate,
  formatRelativeDue,
  getPriorityLabel,
  getStatusLabel,
} from '../../utils/workFormat.js'

function WorkDetails({ item, today, peopleByInitials }) {
  const overdue = isOverdue(item, today)
  const blocked = isBlocked(item)
  const dueToday = isDueToday(item, today)

  const flags = []
  if (overdue) flags.push({ label: 'Overdue', className: 'text-overdue bg-overdue-bg' })
  if (blocked) flags.push({ label: 'Blocked', className: 'text-blocked-text bg-blocked-bg' })
  if (dueToday) flags.push({ label: 'Due today', className: 'text-due-today bg-due-today-bg' })
  if (item.isDemoCopy) {
    flags.push({
      label: 'Demo copy',
      className: 'text-ink-secondary bg-bg border border-border',
    })
  }

  return (
    <div className="bg-surface-subtle/70 px-4 py-3 sm:px-5 sm:py-4">
      {flags.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {flags.map((flag) => (
            <span
              key={flag.label}
              className={`rounded-sm px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${flag.className}`}
            >
              {flag.label}
            </span>
          ))}
        </div>
      )}

      <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 text-[12px] sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary">
            Job ID
          </dt>
          <dd className="mt-0.5 font-mono text-[12px] text-ink">{item.id}</dd>
        </div>

        <div>
          <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary">
            Work type
          </dt>
          <dd className="mt-0.5 text-ink">{item.type}</dd>
        </div>

        <div>
          <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary">
            Client &amp; brand
          </dt>
          <dd className="mt-0.5 text-ink">
            {item.client} <span className="text-ink-secondary">· {item.brand}</span>
          </dd>
        </div>

        <div>
          <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary">
            Deadline
          </dt>
          <dd className="mt-0.5 text-ink">
            <time dateTime={item.due}>{formatFullDate(item.due)}</time>
            <span className="ml-1.5 font-mono text-[11px] text-ink-secondary">
              ({item.due})
            </span>
            <span className="block text-[11px] text-ink-secondary">
              {formatRelativeDue(item, today)}
            </span>
          </dd>
        </div>

        <div>
          <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary">
            Status
          </dt>
          <dd className="mt-0.5 text-ink">{getStatusLabel(item.status)}</dd>
        </div>

        <div>
          <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary">
            Assigned priority
          </dt>
          <dd className="mt-0.5 text-ink">{getPriorityLabel(item.priority)}</dd>
        </div>

        <div className="sm:col-span-2">
          <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary">
            Owners
          </dt>
          <dd className="mt-0.5 text-ink">
            {item.owners
              .map((initials) => {
                const person = peopleByInitials.get(initials)
                return person
                  ? `${initials} — ${person.name} (${person.role})`
                  : initials
              })
              .join(' · ')}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export default WorkDetails
