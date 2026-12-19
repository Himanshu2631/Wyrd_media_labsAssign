import { ChevronDown, ChevronRight } from 'lucide-react'
import { OVERLOADED_GROUP_LIMIT } from '../../utils/datasetUtils.js'
import WorkRow from './WorkRow.jsx'
import WorkCard from './WorkCard.jsx'

const GROUP_ACCENTS = {
  overdue: { dot: 'bg-overdue', text: 'text-overdue' },
  blocked: { dot: 'bg-blocked', text: 'text-blocked-text' },
  due_today: { dot: 'bg-due-today', text: 'text-due-today' },
  other_active: { dot: 'bg-ink-secondary', text: 'text-ink' },
  completed: { dot: 'bg-completed', text: 'text-completed' },
}

function WorkGroup({
  groupKey,
  label,
  subtitle,
  items,
  today,
  peopleByInitials,
  isExpanded,
  onToggleGroup,
  expandedItemIds,
  onToggleItem,
  visibleLimit = items.length,
  pageSize = OVERLOADED_GROUP_LIMIT,
  showCopyId = false,
  onShowMore,
  onShowAll,
}) {
  if (items.length === 0) return null

  const displayedItems = items.slice(0, visibleLimit)
  const remainingCount = items.length - displayedItems.length
  const isTruncated = remainingCount > 0
  const accent = GROUP_ACCENTS[groupKey] ?? GROUP_ACCENTS.other_active
  const headingId = `group-heading-${groupKey}`
  const panelId = `group-panel-${groupKey}`

  return (
    <section aria-labelledby={headingId} className="mb-6 last:mb-0">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2
          id={headingId}
          className="min-w-0 flex-1 font-serif text-[20px] font-normal leading-tight"
        >
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls={panelId}
            onClick={() => onToggleGroup(groupKey)}
            className="flex w-full min-w-0 items-center gap-2 rounded py-1 text-left transition-colors hover:bg-surface-subtle/60"
          >
            {isExpanded ? (
              <ChevronDown
                className="h-4 w-4 shrink-0 text-ink-secondary"
                aria-hidden="true"
              />
            ) : (
              <ChevronRight
                className="h-4 w-4 shrink-0 text-ink-secondary"
                aria-hidden="true"
              />
            )}
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${accent.dot}`}
              aria-hidden="true"
            />
            <span className={accent.text}>{label}</span>
            <span className="rounded-sm border border-border bg-surface px-1.5 py-0.5 font-sans font-mono text-[11px] leading-none tabular-nums text-ink-secondary">
              {isTruncated ? `${displayedItems.length} of ${items.length}` : items.length}
            </span>
            {subtitle && (
              <span className="hidden truncate font-sans text-[12px] text-ink-secondary sm:inline">
                · {subtitle}
              </span>
            )}
          </button>
        </h2>
      </div>

      {subtitle && (
        <p className="mb-2 text-[11.5px] text-ink-secondary sm:hidden">
          {subtitle}
        </p>
      )}

      <div id={panelId} hidden={!isExpanded}>
        {isExpanded && (
          <>
          {/* Desktop grouped table — shown at 1280px+ (xl) for comfortable column widths */}
          <div className="hidden overflow-hidden rounded border border-border bg-surface xl:block">
            <table className="w-full table-fixed border-collapse text-left">
              <colgroup>
                <col className="w-[34%]" />
                <col className="w-[18%]" />
                <col className="w-[15%]" />
                <col className="w-[10%]" />
                <col className="w-[10%]" />
                <col className="w-[13%]" />
              </colgroup>
              <thead className="border-b border-border bg-surface-subtle text-[10px] uppercase tracking-[0.14em] text-ink-secondary">
                <tr>
                  <th scope="col" className="py-2 pl-8 pr-3 font-medium">
                    Job
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium">
                    Client / Brand
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium">
                    Priority
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium">
                    Owners
                  </th>
                  <th scope="col" className="py-2 pl-2 pr-4 text-right font-medium">
                    Deadline
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayedItems.map((item) => (
                  <WorkRow
                    key={item.id}
                    item={item}
                    today={today}
                    peopleByInitials={peopleByInitials}
                    isExpanded={expandedItemIds.has(item.id)}
                    onToggle={onToggleItem}
                    showCopyId={showCopyId}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile & compact laptop/tablet cards (below 1280px) — zero horizontal scrolling */}
          <div className="space-y-2.5 xl:hidden">
            {displayedItems.map((item) => (
              <WorkCard
                key={item.id}
                item={item}
                today={today}
                peopleByInitials={peopleByInitials}
                isExpanded={expandedItemIds.has(item.id)}
                onToggle={onToggleItem}
                showCopyId={showCopyId}
              />
            ))}
          </div>

          {isTruncated && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-surface px-3 py-2 text-[12px]">
              <span className="text-ink-secondary">
                Showing{' '}
                <span className="font-mono font-medium tabular-nums text-ink">
                  {displayedItems.length}
                </span>{' '}
                of{' '}
                <span className="font-mono font-medium tabular-nums text-ink">
                  {items.length}
                </span>{' '}
                jobs
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {onShowMore && (
                  <button
                    type="button"
                    onClick={() => onShowMore(groupKey)}
                    className="inline-flex min-h-9 items-center rounded border border-border bg-bg px-3 py-1 text-[12px] font-medium text-ink transition-colors hover:bg-surface-subtle"
                  >
                    Show {Math.min(pageSize, remainingCount)} more
                  </button>
                )}
                {onShowAll && (
                  <button
                    type="button"
                    onClick={() => onShowAll(groupKey, items.length)}
                    className="inline-flex min-h-9 items-center rounded bg-ink px-3 py-1 text-[12px] font-medium text-bg transition-colors hover:opacity-90"
                  >
                    Show all {items.length} jobs
                  </button>
                )}
              </div>
            </div>
          )}
          </>
        )}
      </div>
    </section>
  )
}

export default WorkGroup
