import { AlertCircle, Ban, Clock, Filter } from 'lucide-react'

const CARD_CONFIG = [
  {
    key: 'overdue',
    label: 'Overdue',
    Icon: AlertCircle,
    textColor: 'text-overdue',
    iconColor: 'text-overdue',
    topAccent: 'border-t-overdue',
    activeClasses: 'border-overdue bg-overdue-bg',
    inactiveClasses: 'border-border bg-surface hover:border-overdue/70 hover:bg-surface-subtle',
    dotColor: 'bg-overdue',
  },
  {
    key: 'blocked',
    label: 'Blocked',
    Icon: Ban,
    textColor: 'text-blocked-text',
    iconColor: 'text-blocked',
    topAccent: 'border-t-blocked',
    activeClasses: 'border-blocked bg-blocked-bg',
    inactiveClasses: 'border-border bg-surface hover:border-blocked/70 hover:bg-surface-subtle',
    dotColor: 'bg-blocked',
  },
  {
    key: 'due_today',
    label: 'Due today',
    Icon: Clock,
    textColor: 'text-due-today',
    iconColor: 'text-due-today',
    topAccent: 'border-t-due-today',
    activeClasses: 'border-due-today bg-due-today-bg',
    inactiveClasses: 'border-border bg-surface hover:border-due-today/70 hover:bg-surface-subtle',
    dotColor: 'bg-due-today',
  },
]

function AttentionSummary({
  stats,
  blockedAndOverdueCount,
  activeFilter,
  onSelectFilter,
}) {
  const counts = {
    overdue: stats.overdue,
    blocked: stats.blocked,
    due_today: stats.dueToday,
  }

  return (
    <section
      aria-label="Actionable summary filters"
      className="mb-3 grid grid-cols-3 gap-2 sm:mb-5 sm:gap-3"
    >
      {CARD_CONFIG.map((card) => {
        const count = counts[card.key]
        const isSelected = activeFilter === card.key
        const Icon = card.Icon

        let hint = null
        if (card.key === 'blocked' && blockedAndOverdueCount > 0) {
          hint = `incl. ${blockedAndOverdueCount} overdue`
        } else if (card.key === 'overdue') {
          hint = 'past deadline'
        } else if (card.key === 'due_today') {
          hint = 'unfinished'
        }

        const ariaLabel = isSelected
          ? `${card.label}: ${count} jobs. Filter active. Press to clear filter.`
          : `${card.label}: ${count} jobs${hint ? ` (${hint})` : ''}. Press to filter.`

        return (
          <button
            key={card.key}
            type="button"
            aria-pressed={isSelected}
            aria-label={ariaLabel}
            onClick={() => onSelectFilter(isSelected ? null : card.key)}
            className={`group flex min-w-0 cursor-pointer flex-col rounded border border-t-2 px-2.5 py-2 text-left transition-colors sm:px-4 sm:py-2.5 ${card.topAccent} ${
              isSelected
                ? `${card.activeClasses} ring-1 ring-inset ring-current/15`
                : card.inactiveClasses
            }`}
          >
            <div className="flex w-full items-center justify-between gap-1">
              <span className="flex min-w-0 items-center gap-1.5">
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 ${card.iconColor}`}
                  aria-hidden="true"
                />
                <span
                  className={`truncate text-[10px] font-medium uppercase tracking-[0.08em] sm:text-[11px] sm:tracking-[0.12em] ${
                    isSelected ? 'text-ink' : 'text-ink-secondary'
                  }`}
                >
                  {card.label}
                </span>
              </span>

              {isSelected ? (
                <span
                  className={`hidden h-2 w-2 shrink-0 rounded-full sm:inline-block ${card.dotColor}`}
                  aria-hidden="true"
                />
              ) : (
                <Filter
                  className="hidden h-3 w-3 shrink-0 text-ink-secondary/60 transition-colors group-hover:text-ink sm:inline-block"
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span
                className={`font-mono text-[26px] font-semibold leading-none tabular-nums sm:text-[32px] ${card.textColor}`}
              >
                {count}
              </span>
              {hint && (
                <span
                  className={`hidden truncate text-[11px] sm:inline ${
                    isSelected ? 'text-ink' : 'text-ink-secondary'
                  }`}
                >
                  {isSelected ? 'Filtered · clear' : hint}
                </span>
              )}
            </div>
          </button>
        )
      })}
    </section>
  )
}

export default AttentionSummary
