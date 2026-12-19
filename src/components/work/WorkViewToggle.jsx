import { X } from 'lucide-react'
import { URGENCY_LABELS } from '../../utils/workFormat.js'

function WorkViewToggle({
  viewMode,
  onSelectView,
  needsAttentionCount,
  totalCount,
  activeFilter,
  activeFilterCount,
  onClearFilter,
}) {
  const options = [
    { key: 'needs_attention', label: 'Needs attention', count: needsAttentionCount },
    { key: 'all_work', label: 'All work', count: totalCount },
  ]

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 sm:mb-5 sm:gap-3">
      <div
        role="group"
        aria-label="Work view"
        className="inline-flex rounded border border-border bg-surface p-0.5"
      >
        {options.map((option) => {
          const isActive = !activeFilter && viewMode === option.key
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectView(option.key)}
              className={`inline-flex min-h-9 items-center gap-2 rounded-sm px-3 py-1.5 text-[12px] font-medium transition-colors sm:text-[13px] ${
                isActive
                  ? 'bg-ink text-bg'
                  : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
              }`}
            >
              <span>{option.label}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-bg/85' : 'text-ink-secondary'
                }`}
              >
                {option.count}
              </span>
            </button>
          )
        })}
      </div>

      {activeFilter && (
        <div className="flex items-center gap-2 text-[12px] text-ink-secondary">
          <span>
            Showing{' '}
            <strong className="font-medium text-ink">
              {URGENCY_LABELS[activeFilter]}
            </strong>{' '}
            <span className="font-mono tabular-nums">({activeFilterCount})</span>
          </span>
          <button
            type="button"
            onClick={onClearFilter}
            className="inline-flex min-h-11 items-center gap-1.5 rounded border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-ink transition-colors hover:bg-surface-subtle md:min-h-8 md:gap-1 md:px-2 md:py-1"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear filter</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default WorkViewToggle
