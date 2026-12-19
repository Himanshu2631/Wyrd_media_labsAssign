import { useState } from 'react'
import workItemsData from '../data/work-items.json'
import peopleAndClientsData from '../data/people-and-clients.json'
import AppLayout from './components/layout/AppLayout.jsx'
import PageHeader from './components/layout/PageHeader.jsx'
import AttentionSummary from './components/work/AttentionSummary.jsx'
import WorkViewToggle from './components/work/WorkViewToggle.jsx'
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

const INITIAL_EXPANDED_GROUPS = {
  overdue: true,
  blocked: true,
  due_today: true,
  other_active: true,
  completed: false,
}

function App() {
  const { today, items } = workItemsData
  const { people } = peopleAndClientsData

  // UI state only — all counts, filtered lists, and groups are derived on render.
  const [viewMode, setViewMode] = useState('needs_attention')
  const [activeFilter, setActiveFilter] = useState(null)
  const [expandedGroups, setExpandedGroups] = useState(INITIAL_EXPANDED_GROUPS)
  const [expandedItemIds, setExpandedItemIds] = useState(() => new Set())

  const peopleByInitials = new Map(
    people.map((person) => [person.initials, person])
  )

  const clientCountMap = new Map()
  for (const item of items) {
    clientCountMap.set(item.client, (clientCountMap.get(item.client) ?? 0) + 1)
  }
  const clientEntries = [...clientCountMap.entries()].map(([name, count]) => ({
    name,
    count,
  }))

  const stats = getWorkStats(items, today)
  const blockedAndOverdueCount = items.filter(
    (item) => isBlocked(item) && isOverdue(item, today)
  ).length

  let visibleGroups = []
  if (activeFilter === 'overdue') {
    const overdueItems = items.filter((item) => isOverdue(item, today))
    visibleGroups = [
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
  } else if (activeFilter === 'blocked') {
    // Inclusive filter: retrieves all blocked jobs, including overdue+blocked ones.
    const blockedItems = items.filter((item) => isBlocked(item))
    visibleGroups = [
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
  } else if (activeFilter === 'due_today') {
    const dueTodayItems = items.filter((item) => isDueToday(item, today))
    visibleGroups = [
      {
        key: 'due_today',
        label: getGroupDisplayLabel('due_today'),
        subtitle: null,
        items: sortWorkItems(dueTodayItems, 'due_today', today),
      },
    ]
  } else {
    const sourceItems =
      viewMode === 'needs_attention'
        ? items.filter((item) => needsAttention(item, today))
        : items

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

  const activeFilterCount = activeFilter ? visibleGroups[0]?.items.length ?? 0 : 0

  function handleSelectView(nextView) {
    setActiveFilter(null)
    setViewMode(nextView)
  }

  function handleSelectFilter(nextFilter) {
    setActiveFilter(nextFilter)
    if (nextFilter) {
      // Ensure the filtered group is open immediately when chosen from summary cards.
      setExpandedGroups((prev) => ({
        ...prev,
        [nextFilter]: true,
      }))
    }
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
      totalJobs={stats.total}
      activeJobs={stats.active}
      clientCount={stats.uniqueClients}
      referenceDate={today}
    />
  )

  return (
    <AppLayout clients={clientEntries} header={header}>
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

      <div aria-live="polite">
        {visibleGroups.map((group) => (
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
        ))}
      </div>
    </AppLayout>
  )
}

export default App
