import { useState } from 'react'
import { SearchX } from 'lucide-react'
import workItemsData from '../data/work-items.json'
import peopleAndClientsData from '../data/people-and-clients.json'
import AppLayout from './components/layout/AppLayout.jsx'
import PageHeader from './components/layout/PageHeader.jsx'
import AttentionSummary from './components/work/AttentionSummary.jsx'
import WorkViewToggle from './components/work/WorkViewToggle.jsx'
import WorkFilters from './components/work/WorkFilters.jsx'
import WorkGroup from './components/work/WorkGroup.jsx'
import {
  getWorkStats,
  groupWorkItems,
  isBlocked,
  isDueToday,
  isOverdue,
  needsAttention,
  sortWorkItems,
} from './utils/workUtils.js'
import { getGroupDisplayLabel } from './utils/workFormat.js'
import {
  EMPTY_FILTERS,
  buildPeopleByInitials,
  filterWorkItems,
  getFilterOptions,
  hasActiveFilters,
  setClientFilter,
} from './utils/filterUtils.js'

const INITIAL_EXPANDED_GROUPS = {
  overdue: true,
  blocked: true,
  due_today: true,
  other_active: true,
  completed: false,
}

const URGENCY_LABELS = {
  overdue: 'Overdue',
  blocked: 'Blocked',
  due_today: 'Due today',
}

function App() {
  // Step 1: Original unmodified dataset.
  const { today, items } = workItemsData
  const { people, clients } = peopleAndClientsData

  // UI state only — zero duplicated derived counts or filtered arrays.
  const [viewMode, setViewMode] = useState('needs_attention')
  const [activeFilter, setActiveFilter] = useState(null)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [expandedGroups, setExpandedGroups] = useState(INITIAL_EXPANDED_GROUPS)
  const [expandedItemIds, setExpandedItemIds] = useState(() => new Set())

  const peopleByInitials = buildPeopleByInitials(people)
  const filterOptions = getFilterOptions(items, peopleAndClientsData, filters.client)

  // Workspace totals and sidebar directory counts remain anchored to the full dataset.
  const workspaceStats = getWorkStats(items, today)
  const clientCountMap = new Map()
  for (const item of items) {
    clientCountMap.set(item.client, (clientCountMap.get(item.client) ?? 0) + 1)
  }
  const clientEntries = clients.map((entry) => ({
    name: entry.name,
    count: clientCountMap.get(entry.name) ?? 0,
  }))

  // Step 2: Apply general search and dropdown filters (AND logic).
  const filteredItems = filterWorkItems(items, filters, peopleByInitials)

  // Step 3: Calculate contextual summary statistics from step 2 (not step 4).
  const stats = getWorkStats(filteredItems, today)
  const blockedAndOverdueCount = filteredItems.filter(
    (item) => isBlocked(item) && isOverdue(item, today)
  ).length

  // Step 4 & 5: Apply urgency card filter OR view mode, then group and sort.
  let visibleGroups = []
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

  const visibleCount = visibleGroups.reduce((sum, group) => sum + group.items.length, 0)
  const activeFilterCount = activeFilter ? visibleCount : 0
  const generalFiltersActive = hasActiveFilters(filters)

  // Synchronized client handler shared by Sidebar (desktop + mobile) and WorkFilters toolbar.
  function handleSelectClient(nextClient) {
    setFilters((prev) => setClientFilter(prev, nextClient, clients))
  }

  function handleSelectView(nextView) {
    // Switching view mode clears urgency card selection while preserving search & general filters.
    setActiveFilter(null)
    setViewMode(nextView)
  }

  function handleSelectFilter(nextFilter) {
    setActiveFilter(nextFilter)
    if (nextFilter) {
      setExpandedGroups((prev) => ({
        ...prev,
        [nextFilter]: true,
      }))
    }
  }

  function handleRemoveFilter(key) {
    if (key === 'client') {
      setFilters((prev) => setClientFilter(prev, '', clients))
      return
    }
    setFilters((prev) => ({
      ...prev,
      [key]: '',
    }))
  }

  function handleClearAllFilters() {
    // Resets search, general filters, and urgency card selection while preserving viewMode.
    setFilters(EMPTY_FILTERS)
    setActiveFilter(null)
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

  const header = (
    <PageHeader
      totalJobs={workspaceStats.total}
      activeJobs={workspaceStats.active}
      clientCount={workspaceStats.uniqueClients}
      referenceDate={today}
    />
  )

  const showSwitchToAllWork =
    viewMode === 'needs_attention' && !activeFilter && stats.total > 0

  return (
    <AppLayout
      clients={clientEntries}
      selectedClient={filters.client}
      onSelectClient={handleSelectClient}
      header={header}
    >
      <AttentionSummary
        stats={stats}
        blockedAndOverdueCount={blockedAndOverdueCount}
        activeFilter={activeFilter}
        onSelectFilter={handleSelectFilter}
      />

      <WorkViewToggle
        viewMode={viewMode}
        onSelectView={handleSelectView}
        needsAttentionCount={stats.needsAttention}
        totalCount={stats.total}
        activeFilter={activeFilter}
        activeFilterCount={activeFilterCount}
        onClearFilter={() => setActiveFilter(null)}
      />

      <WorkFilters
        filters={filters}
        options={filterOptions}
        peopleByInitials={peopleByInitials}
        onChangeSearch={(value) => setFilters((prev) => ({ ...prev, search: value }))}
        onChangeClient={handleSelectClient}
        onChangeBrand={(value) => setFilters((prev) => ({ ...prev, brand: value }))}
        onChangeStatus={(value) => setFilters((prev) => ({ ...prev, status: value }))}
        onChangePriority={(value) => setFilters((prev) => ({ ...prev, priority: value }))}
        onChangeOwner={(value) => setFilters((prev) => ({ ...prev, owner: value }))}
        onRemoveFilter={handleRemoveFilter}
        onClearAll={handleClearAllFilters}
        hasUrgencyFilter={Boolean(activeFilter)}
        activeUrgencyLabel={activeFilter ? URGENCY_LABELS[activeFilter] : null}
        resultCount={stats.total}
        visibleCount={visibleCount}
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
                  onClick={() => setActiveFilter(null)}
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
    </AppLayout>
  )
}

export default App
