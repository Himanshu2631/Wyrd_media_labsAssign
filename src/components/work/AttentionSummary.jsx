import { AlertCircle, Ban, Clock } from 'lucide-react'

const CARD_CONFIG = [
  {
    key: 'overdue',
    label: 'Overdue',
    Icon: AlertCircle,
    textColor: 'text-overdue',
    iconColor: 'text-overdue',
    activeClasses: 'border-overdue bg-overdue-bg',
    inactiveClasses: 'border-border bg-surface hover:bg-surface-subtle',
    dotColor: 'bg-overdue',
  },
  {
    key: 'blocked',
    label: 'Blocked',
    Icon: Ban,
    textColor: 'text-blocked-text',
    iconColor: 'text-blocked',
    activeClasses: 'border-blocked bg-blocked-bg',
    inactiveClasses: 'border-border bg-surface hover:bg-surface-subtle',
    dotColor: 'bg-blocked',
  },
  {
    key: 'due_today',
    label: 'Due today',
    Icon: Clock,
    textColor: 'text-due-today',
    iconColor: 'text-due-today',
    activeClasses: 'border-due-today bg-due-today-bg',
    inactiveClasses: 'border-border bg-surface hover:bg-surface-subtle',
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
      className="mb-4 grid grid-cols-3 gap-2 sm:mb-6 sm:gap-3"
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
            className={`group flex min-w-0 flex-col rounded border px-2.5 py-2.5 text-left transition-colors sm:px-4 sm:py-3 ${
              isSelected ? `${card.activeClasses} ring-1 ring-inset ring-current/15` : card.inactiveClasses
            }`}
          >
            <div className="flex w-full items-center justify-between gap-1">
              <span className="flex min-w-0 items-center gap-1.5">
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 ${card.iconColor}`}
                  aria-hidden="true"
                />
                <span
                  className={`truncate text-[10px] font-medium uppercase tracking-[0.1em] sm:text-[11px] sm:tracking-[0.12em] ${
                    isSelected ? 'text-ink' : 'text-ink-secondary'
                  }`}
                >
                  {card.label}
                </span>
              </span>

              {isSelected && (
                <span
                  className={`hidden h-1.5 w-1.5 shrink-0 rounded-full sm:inline-block ${card.dotColor}`}
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="mt-1 flex items-baseline justify-between gap-2 sm:mt-1.5">
              <span
                className={`font-mono text-[22px] font-normal leading-none tabular-nums sm:text-[28px] ${card.textColor}`}
              >
                {count}
              </span>
              {hint && (
                <span
                  className={`hidden truncate text-[11px] sm:inline ${
                    isSelected ? 'text-ink' : 'text-ink-secondary'
                  }`}
                >
                  {hint}
                </span>
              )}
            </div>

            {isSelected && (
              <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.1em] text-ink sm:inline">
                Filtered · click to clear
              </span>
            )}
          </button>
        )
      })}
    </section>
  )
}

export default AttentionSummary
