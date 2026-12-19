import { useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { countActiveFilters } from '../../utils/filterUtils.js'
import { getPriorityLabel, getStatusLabel } from '../../utils/workFormat.js'

const SELECT_CLASSES =
  'h-9 w-full rounded border border-border bg-bg px-2.5 text-[12.5px] text-ink transition-colors hover:border-ink-secondary/60 md:w-auto md:min-w-[128px]'

function WorkFilters({
  filters,
  options,
  peopleByInitials,
  onChangeSearch,
  onChangeClient,
  onChangeBrand,
  onChangeStatus,
  onChangePriority,
  onChangeOwner,
  onRemoveFilter,
  onClearAll,
  hasUrgencyFilter,
  activeUrgencyLabel,
  resultCount,
  viewMatchCount,
  displayedCount,
  viewMode,
  onSwitchToAllWork,
}) {
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false)

  const generalFilterCount = countActiveFilters(filters)
  const dropdownFilterCount = generalFilterCount - (filters.search.trim() ? 1 : 0)
  const canClearAll = generalFilterCount > 0 || hasUrgencyFilter

  const activeChips = []
  if (filters.search.trim()) {
    activeChips.push({
      key: 'search',
      label: `Search: "${filters.search.trim()}"`,
    })
  }
  if (filters.client) {
    activeChips.push({ key: 'client', label: `Client: ${filters.client}` })
  }
  if (filters.brand) {
    activeChips.push({ key: 'brand', label: `Brand: ${filters.brand}` })
  }
  if (filters.status) {
    activeChips.push({
      key: 'status',
      label: `Status: ${getStatusLabel(filters.status)}`,
    })
  }
  if (filters.priority) {
    activeChips.push({
      key: 'priority',
      label: `Priority: ${getPriorityLabel(filters.priority)}`,
    })
  }
  if (filters.owner) {
    const person = peopleByInitials.get(filters.owner)
    activeChips.push({
      key: 'owner',
      label: `Owner: ${person ? `${person.name} (${person.initials})` : filters.owner}`,
    })
  }

  const scopeLabel = activeUrgencyLabel
    ? activeUrgencyLabel
    : viewMode === 'needs_attention'
      ? 'Needs attention'
      : 'All work'
  const hiddenByScopeCount =
    viewMode === 'needs_attention' && !hasUrgencyFilter
      ? Math.max(0, resultCount - viewMatchCount)
      : 0
  const isTruncatedOrCollapsed = displayedCount < viewMatchCount
  const showChipsRow = activeChips.length > 0 || canClearAll

  return (
    <section
      aria-label="Search and filters"
      className="mb-3 rounded border border-border bg-surface p-2.5 sm:mb-5 sm:p-4"
    >
      {/* Top row: single search input + mobile Filters toggle */}
      <div className="flex flex-col gap-2.5 md:flex-row md:flex-wrap md:items-center">
        <div className="flex items-center gap-2 md:min-w-[230px] md:flex-1">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="work-search-input" className="sr-only">
              Search jobs by title, ID, client, brand, type, or owner
            </label>
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-secondary"
              aria-hidden="true"
            />
            <input
              id="work-search-input"
              type="search"
              value={filters.search}
              onChange={(event) => onChangeSearch(event.target.value)}
              placeholder="Search jobs, ID, owner..."
              className="h-10 w-full rounded border border-border bg-bg pl-8 pr-3 text-[13px] text-ink placeholder:text-ink-secondary md:h-9 md:text-[12.5px]"
            />
          </div>

          <button
            type="button"
            aria-expanded={mobilePanelOpen}
            aria-controls="work-filter-controls"
            onClick={() => setMobilePanelOpen((prev) => !prev)}
            className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded border px-3 text-[12.5px] font-medium transition-colors md:hidden ${
              dropdownFilterCount > 0 || mobilePanelOpen
                ? 'border-ink bg-ink text-bg'
                : 'border-border bg-bg text-ink hover:bg-surface-subtle'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filters</span>
            {dropdownFilterCount > 0 && (
              <span
                className={`rounded-sm px-1 font-mono text-[10.5px] tabular-nums ${
                  dropdownFilterCount > 0 || mobilePanelOpen
                    ? 'bg-bg/20 text-bg'
                    : 'bg-surface text-ink'
                }`}
              >
                {dropdownFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Single set of filter dropdowns (always visible on md+, collapsible on mobile) */}
        <div
          id="work-filter-controls"
          className={`${
            mobilePanelOpen ? 'grid' : 'hidden'
          } grid-cols-1 gap-2 border-t border-border-subtle pt-3 sm:grid-cols-2 md:flex md:flex-wrap md:items-center md:border-t-0 md:pt-0`}
        >
          <div className="min-w-0">
            <label htmlFor="filter-client" className="mb-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary md:sr-only">
              Client
            </label>
            <select
              id="filter-client"
              value={filters.client}
              onChange={(event) => onChangeClient(event.target.value)}
              className={SELECT_CLASSES}
            >
              <option value="">All clients</option>
              {options.clients.map((client) => (
                <option key={client} value={client}>
                  {client}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor="filter-brand" className="mb-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary md:sr-only">
              Brand
            </label>
            <select
              id="filter-brand"
              value={filters.brand}
              onChange={(event) => onChangeBrand(event.target.value)}
              className={SELECT_CLASSES}
            >
              <option value="">
                {filters.client ? 'All client brands' : 'All brands'}
              </option>
              {options.brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor="filter-status" className="mb-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary md:sr-only">
              Status
            </label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(event) => onChangeStatus(event.target.value)}
              className={SELECT_CLASSES}
            >
              <option value="">All statuses</option>
              {options.statuses.map((status) => (
                <option key={status} value={status}>
                  {getStatusLabel(status)}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor="filter-priority" className="mb-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary md:sr-only">
              Priority
            </label>
            <select
              id="filter-priority"
              value={filters.priority}
              onChange={(event) => onChangePriority(event.target.value)}
              className={SELECT_CLASSES}
            >
              <option value="">All priorities</option>
              {options.priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {getPriorityLabel(priority)}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0 sm:col-span-2 md:col-span-1">
            <label htmlFor="filter-owner" className="mb-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary md:sr-only">
              Owner
            </label>
            <select
              id="filter-owner"
              value={filters.owner}
              onChange={(event) => onChangeOwner(event.target.value)}
              className={SELECT_CLASSES}
            >
              <option value="">All owners</option>
              {options.owners.map((person) => (
                <option key={person.initials} value={person.initials}>
                  {person.name} ({person.initials})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Active chips + contextual count + Clear all */}
      <div
        className={`mt-2 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-2 text-[12px] sm:mt-3 sm:pt-2.5 ${
          showChipsRow ? 'justify-between' : 'justify-end'
        }`}
      >
        {showChipsRow && (
          <div className="flex flex-wrap items-center gap-1.5">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => onRemoveFilter(chip.key)}
                aria-label={`Remove ${chip.label} filter`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-border bg-bg px-2.5 py-1.5 text-[11.5px] text-ink transition-colors hover:bg-surface-subtle md:min-h-7 md:gap-1 md:px-2 md:py-0.5"
              >
                <span className="max-w-[200px] truncate">{chip.label}</span>
                <X className="h-3 w-3 shrink-0 text-ink-secondary" aria-hidden="true" />
              </button>
            ))}

            {canClearAll && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex min-h-11 items-center px-2.5 text-[11.5px] font-medium text-overdue underline-offset-2 hover:underline md:min-h-7 md:px-1.5"
              >
                Clear all
              </button>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-secondary">
          <span>
            {isTruncatedOrCollapsed ? (
              <>
                Showing{' '}
                <span className="font-mono font-medium tabular-nums text-ink">
                  {displayedCount}
                </span>{' '}
                of{' '}
                <span className="font-mono font-medium tabular-nums text-ink">
                  {viewMatchCount}
                </span>{' '}
                in <span className="font-medium text-ink">{scopeLabel}</span>
              </>
            ) : (
              <>
                <span className="font-mono font-medium tabular-nums text-ink">
                  {viewMatchCount}
                </span>{' '}
                in <span className="font-medium text-ink">{scopeLabel}</span>
              </>
            )}
            {generalFilterCount > 0 && resultCount !== viewMatchCount && (
              <>
                {' '}
                ·{' '}
                <span className="font-mono tabular-nums text-ink">
                  {resultCount}
                </span>{' '}
                {resultCount === 1 ? 'match' : 'matches'} total
              </>
            )}
          </span>

          {generalFilterCount > 0 && hiddenByScopeCount > 0 && (
            <button
              type="button"
              onClick={onSwitchToAllWork}
              className="font-medium text-due-today underline-offset-2 hover:underline"
            >
              View {hiddenByScopeCount} more in All work
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

export default WorkFilters
