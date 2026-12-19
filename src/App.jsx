import { useState } from 'react'
import { Inbox, SearchX } from 'lucide-react'
import workItemsData from '../data/work-items.json'
import peopleAndClientsData from '../data/people-and-clients.json'
import AppLayout from './components/layout/AppLayout.jsx'
import PageHeader from './components/layout/PageHeader.jsx'
import ThemeToggle from './components/layout/ThemeToggle.jsx'
import DatasetModeSelector from './components/layout/DatasetModeSelector.jsx'
import AttentionSummary from './components/work/AttentionSummary.jsx'
import WorkViewToggle from './components/work/WorkViewToggle.jsx'
import WorkFilters from './components/work/WorkFilters.jsx'
import WorkGroup from './components/work/WorkGroup.jsx'
import { useTheme } from './hooks/useTheme.js'
import {
  getWorkStats,
  groupWorkItems,
  isBlocked,
  isDueToday,
  isOverdue,
  needsAttention,
  sortWorkItems,
} from './utils/workUtils.js'
import { URGENCY_LABELS, getGroupDisplayLabel } from './utils/workFormat.js'
import {
  EMPTY_FILTERS,
  buildPeopleByInitials,
  filterWorkItems,
  getFilterOptions,
  hasActiveFilters,
  setClientFilter,
} from './utils/filterUtils.js'
import {
  OVERLOADED_GROUP_LIMIT,
  getDatasetByMode,
  getDatasetModeOptions,
} from './utils/datasetUtils.js'

const INITIAL_EXPANDED_GROUPS = {
  overdue: true,
  blocked: true,
  due_today: true,
  other_active: true,
  completed: false,
}

function App() {
  const { today, items: baseItems } = workItemsData
  const { people, clients } = peopleAndClientsData

  // Theme persists independently of dataset mode resets.
  const { theme, toggleTheme } = useTheme()

  // UI state only — counts, groups, and filtered arrays are derived on render.
  const [datasetMode, setDatasetMode] = useState('normal')
  const [viewMode, setViewMode] = useState('needs_attention')
  const [activeFilter, setActiveFilter] = useState(null)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [expandedGroups, setExpandedGroups] = useState(INITIAL_EXPANDED_GROUPS)
  const [expandedItemIds, setExpandedItemIds] = useState(() => new Set())
  const [groupDisplayLimits, setGroupDisplayLimits] = useState({})

  const peopleByInitials = buildPeopleByInitials(people)
  const datasetModeOptions = getDatasetModeOptions(baseItems.length)

  // Step 1: Selected dataset (normal = 50, empty = 0, overloaded = 250).
  const activeDataset = getDatasetByMode(baseItems, datasetMode)
  const isDatasetEmpty = activeDataset.length === 0

  // Keep filter options sourced from the original directory and base dataset.
  const filterOptions = getFilterOptions(baseItems, peopleAndClientsData, filters.client)

  // Workspace totals and sidebar client counts reflect the selected dataset.
  const workspaceStats = getWorkStats(activeDataset, today)
  const clientCountMap = new Map()
  for (const item of activeDataset) {
    clientCountMap.set(item.client, (clientCountMap.get(item.client) ?? 0) + 1)
  }
  const clientEntries = clients.map((entry) => ({
    name: entry.name,
    count: clientCountMap.get(entry.name) ?? 0,
  }))

  // Step 2: Apply search and general filters (AND logic).
  const filteredItems = filterWorkItems(activeDataset, filters, peopleByInitials)

  // Step 3: Calculate contextual summary statistics from step 2 (not step 4).
  const stats = getWorkStats(filteredItems, today)
  const blockedAndOverdueCount = filteredItems.filter(
    (item) => isBlocked(item) && isOverdue(item, today)
  ).length

  // Step 4 & 5: Apply urgency filter or view mode, then group and sort.
  let visibleGroups = []
  if (!isDatasetEmpty) {
    if (activeFilter === 'overdue') {
      const overdueItems = filteredItems.filter((item) => isOverdue(item, today))
      visibleGroups = overdueItems.length
        ? [
            {
              key: 'overdue',
              label: getGroupDisplayLabel('overdue'),
              subtitle:
                blockedAndOverdueCount > 0
                  ? `${blockedAndOverdueCount} also blocked (shown first)`
                  : null,
              items: sortWorkItems(overdueItems, 'overdue', today),
            },
          ]
        : []
    } else if (activeFilter === 'blocked') {
      // Inclusive filter: retrieves all blocked jobs within the filtered set.
      const blockedItems = filteredItems.filter((item) => isBlocked(item))
      visibleGroups = blockedItems.length
        ? [
            {
              key: 'blocked',
              label: 'Blocked',
              subtitle:
                blockedAndOverdueCount > 0
                  ? `includes ${blockedAndOverdueCount} also overdue`
                  : null,
              items: sortWorkItems(blockedItems, 'blocked', today),
            },
          ]
        : []
    } else if (activeFilter === 'due_today') {
      const dueTodayItems = filteredItems.filter((item) => isDueToday(item, today))
      visibleGroups = dueTodayItems.length
        ? [
            {
              key: 'due_today',
              label: getGroupDisplayLabel('due_today'),
              subtitle: null,
              items: sortWorkItems(dueTodayItems, 'due_today', today),
            },
          ]
        : []
    } else {
      const sourceItems =
        viewMode === 'needs_attention'
          ? filteredItems.filter((item) => needsAttention(item, today))
          : filteredItems

      visibleGroups = groupWorkItems(sourceItems, today)
        .filter((group) => group.items.length > 0)
        .map((group) => ({
          ...group,
          label: getGroupDisplayLabel(group.key),
          subtitle:
            group.key === 'blocked' && blockedAndOverdueCount > 0
              ? `${blockedAndOverdueCount} also overdue (listed in Overdue above)`
              : null,
        }))
    }
  }

  const viewMatchCount = visibleGroups.reduce((sum, group) => sum + group.items.length, 0)
  const displayedCount = visibleGroups.reduce((sum, group) => {
    if (!expandedGroups[group.key]) return sum
    const limit =
      datasetMode === 'overloaded'
        ? groupDisplayLimits[group.key] ?? OVERLOADED_GROUP_LIMIT
        : group.items.length
    return sum + Math.min(group.items.length, limit)
  }, 0)
  const activeFilterCount = activeFilter ? viewMatchCount : 0
  const generalFiltersActive = hasActiveFilters(filters)

  function handleChangeDatasetMode(nextMode) {
    setDatasetMode(nextMode)
    setFilters(EMPTY_FILTERS)
    setActiveFilter(null)
    setExpandedItemIds(new Set())
    setExpandedGroups(INITIAL_EXPANDED_GROUPS)
    setViewMode('needs_attention')
    setGroupDisplayLimits({})
  }

  function handleSelectClient(nextClient) {
    setFilters((prev) => setClientFilter(prev, nextClient, clients))
    setGroupDisplayLimits({})
  }

  function handleUpdateFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setGroupDisplayLimits({})
  }

  function clearUrgencyFilter() {
    setActiveFilter(null)
    setGroupDisplayLimits({})
  }

  function handleSelectView(nextView) {
    clearUrgencyFilter()
    setViewMode(nextView)
  }

  function handleSelectFilter(nextFilter) {
    setActiveFilter(nextFilter)
    setGroupDisplayLimits({})
    if (nextFilter) {
      setExpandedGroups((prev) => ({
        ...prev,
        [nextFilter]: true,
      }))
    }
  }

  function handleRemoveFilter(key) {
    if (key === 'client') {
      handleSelectClient('')
      return
    }
    handleUpdateFilter(key, '')
  }

  function handleClearAllFilters() {
    setFilters(EMPTY_FILTERS)
    setActiveFilter(null)
    setGroupDisplayLimits({})
  }

  function handleToggleGroup(groupKey) {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }))
  }

  function handleToggleItem(itemId) {
    setExpandedItemIds((prev) => {
      const next = new Set(prev)
      if (next.has(itemId)) {
        next.delete(itemId)
      } else {
        next.add(itemId)
      }
      return next
    })
  }

  function handleShowMoreInGroup(groupKey) {
    setGroupDisplayLimits((prev) => ({
      ...prev,
      [groupKey]: (prev[groupKey] ?? OVERLOADED_GROUP_LIMIT) + OVERLOADED_GROUP_LIMIT,
    }))
  }

  function handleShowAllInGroup(groupKey, total) {
    setGroupDisplayLimits((prev) => ({
      ...prev,
      [groupKey]: total,
    }))
  }

  const header = (
    <PageHeader
      totalJobs={workspaceStats.total}
      activeJobs={workspaceStats.active}
      clientCount={workspaceStats.uniqueClients}
      referenceDate={today}
    >
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <DatasetModeSelector
          mode={datasetMode}
          options={datasetModeOptions}
          onSelectMode={handleChangeDatasetMode}
        />
        <div className="hidden md:block">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </div>
    </PageHeader>
  )

  const showSwitchToAllWork =
    viewMode === 'needs_attention' && !activeFilter && stats.total > 0

  return (
    <AppLayout
      clients={clientEntries}
      selectedClient={filters.client}
      onSelectClient={handleSelectClient}
      theme={theme}
      onToggleTheme={toggleTheme}
      header={header}
    >
      <AttentionSummary
        stats={stats}
        blockedAndOverdueCount={blockedAndOverdueCount}
        activeFilter={activeFilter}
        onSelectFilter={handleSelectFilter}
      />

      {isDatasetEmpty ? (
        <section
          aria-label="Empty dataset"
          className="rounded border border-border bg-surface px-6 py-12 text-center"
        >
          <Inbox
            className="mx-auto h-7 w-7 text-ink-secondary"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-serif text-[24px] font-normal text-ink">
            No work to display
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-[13px] text-ink-secondary">
            The empty demo dataset contains no jobs. Restore the normal dataset to
            inspect the studio&apos;s work tracker.
          </p>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => handleChangeDatasetMode('normal')}
              className="inline-flex min-h-10 items-center rounded bg-ink px-4 py-2 text-[12.5px] font-medium text-bg transition-colors hover:opacity-90"
            >
              Restore normal data
            </button>
          </div>
        </section>
      ) : (
        <>
          <WorkViewToggle
            viewMode={viewMode}
            onSelectView={handleSelectView}
            needsAttentionCount={stats.needsAttention}
            totalCount={stats.total}
            activeFilter={activeFilter}
            activeFilterCount={activeFilterCount}
            onClearFilter={clearUrgencyFilter}
          />

          <WorkFilters
            filters={filters}
            options={filterOptions}
            peopleByInitials={peopleByInitials}
            onChangeSearch={(value) => handleUpdateFilter('search', value)}
            onChangeClient={handleSelectClient}
            onChangeBrand={(value) => handleUpdateFilter('brand', value)}
            onChangeStatus={(value) => handleUpdateFilter('status', value)}
            onChangePriority={(value) => handleUpdateFilter('priority', value)}
            onChangeOwner={(value) => handleUpdateFilter('owner', value)}
            onRemoveFilter={handleRemoveFilter}
            onClearAll={handleClearAllFilters}
            hasUrgencyFilter={Boolean(activeFilter)}
            activeUrgencyLabel={activeFilter ? URGENCY_LABELS[activeFilter] : null}
            resultCount={stats.total}
            viewMatchCount={viewMatchCount}
            displayedCount={displayedCount}
            viewMode={viewMode}
            onSwitchToAllWork={() => handleSelectView('all_work')}
          />

          {/* Step 6: Render grouped results or filtered-empty state */}
          <div aria-live="polite">
            {visibleGroups.length > 0 ? (
              visibleGroups.map((group) => (
                <WorkGroup
                  key={group.key}
                  groupKey={group.key}
                  label={group.label}
                  subtitle={group.subtitle}
                  items={group.items}
                  today={today}
                  peopleByInitials={peopleByInitials}
                  isExpanded={Boolean(expandedGroups[group.key])}
                  onToggleGroup={handleToggleGroup}
                  expandedItemIds={expandedItemIds}
                  onToggleItem={handleToggleItem}
                  visibleLimit={
                    datasetMode === 'overloaded'
                      ? groupDisplayLimits[group.key] ?? OVERLOADED_GROUP_LIMIT
                      : group.items.length
                  }
                  showCopyId={datasetMode === 'overloaded'}
                  onShowMore={handleShowMoreInGroup}
                  onShowAll={handleShowAllInGroup}
                />
              ))
            ) : (
              <section
                aria-label="No matching jobs"
                className="rounded border border-border bg-surface px-6 py-10 text-center"
              >
                <SearchX
                  className="mx-auto h-6 w-6 text-ink-secondary"
                  aria-hidden="true"
                />
                <h2 className="mt-3 font-serif text-[22px] font-normal text-ink">
                  No matching jobs
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-[13px] text-ink-secondary">
                  {showSwitchToAllWork
                    ? `${stats.total} matching ${
                        stats.total === 1 ? 'job exists' : 'jobs exist'
                      } in All work, but none currently need immediate attention.`
                    : activeFilter && stats.total > 0
                      ? `No matching jobs are in ${URGENCY_LABELS[activeFilter]}. ${stats.total} matching ${
                          stats.total === 1 ? 'job is' : 'jobs are'
                        } available under your current search and filters.`
                      : 'No jobs match your current search and filter selection.'}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {showSwitchToAllWork && (
                    <button
                      type="button"
                      onClick={() => handleSelectView('all_work')}
                      className="inline-flex min-h-10 items-center rounded bg-ink px-4 py-2 text-[12.5px] font-medium text-bg transition-colors hover:opacity-90"
                    >
                      Switch to All work
                    </button>
                  )}
                  {activeFilter && stats.total > 0 && (
                    <button
                      type="button"
                      onClick={clearUrgencyFilter}
                      className="inline-flex min-h-10 items-center rounded bg-ink px-4 py-2 text-[12.5px] font-medium text-bg transition-colors hover:opacity-90"
                    >
                      Clear {URGENCY_LABELS[activeFilter]} filter
                    </button>
                  )}
                  {(generalFiltersActive || activeFilter) && (
                    <button
                      type="button"
                      onClick={handleClearAllFilters}
                      className="inline-flex min-h-10 items-center rounded border border-border bg-bg px-4 py-2 text-[12.5px] font-medium text-ink transition-colors hover:bg-surface-subtle"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              </section>
            )}
          </div>
        </>
      )}
    </AppLayout>
  )
}

export default App
