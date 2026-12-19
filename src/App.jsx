import workItemsData from '../data/work-items.json'
import peopleAndClientsData from '../data/people-and-clients.json'
import AppLayout from './components/layout/AppLayout.jsx'
import PageHeader from './components/layout/PageHeader.jsx'
import { getWorkStats } from './utils/workUtils.js'

function App() {
  const { today, items } = workItemsData
  const { people } = peopleAndClientsData

  const peopleByInitials = new Map(
    people.map((person) => [person.initials, person])
  )

  // Derive client list and counts directly from the work items dataset.
  const clientCountMap = new Map()
  for (const item of items) {
    clientCountMap.set(item.client, (clientCountMap.get(item.client) ?? 0) + 1)
  }
  const clientEntries = [...clientCountMap.entries()].map(([name, count]) => ({
    name,
    count,
  }))

  const stats = getWorkStats(items, today)

  const summary = [
    { label: 'Total', value: stats.total, tone: 'text-ink' },
    { label: 'Active', value: stats.active, tone: 'text-ink' },
    { label: 'Needs attention', value: stats.needsAttention, tone: 'text-ink' },
    { label: 'Overdue', value: stats.overdue, tone: 'text-overdue' },
    { label: 'Blocked', value: stats.blocked, tone: 'text-blocked-text' },
    { label: 'Due today', value: stats.dueToday, tone: 'text-due-today' },
    { label: 'Completed', value: stats.completed, tone: 'text-completed' },
  ]

  const header = (
    <PageHeader
      totalJobs={stats.total}
      clientCount={stats.uniqueClients}
      referenceDate={today}
    />
  )

  return (
    <AppLayout clients={clientEntries} header={header}>
      {/* Temporary summary strip (replaced in the grouped-table stage) */}
      <section
        aria-label="Work summary"
        className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7"
      >
        {summary.map((stat) => (
          <div
            key={stat.label}
            className="rounded border border-border bg-surface px-3 py-2"
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary">
              {stat.label}
            </p>
            <p className={`mt-1 font-mono text-[20px] leading-tight tabular-nums ${stat.tone}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      {/* Temporary flat data table preserving all original job fields */}
      <section aria-label="All work items">
        <div className="overflow-x-auto rounded border border-border bg-surface">
          <table className="min-w-full border-collapse text-left text-[13px]">
            <thead className="bg-surface-subtle text-[10px] uppercase tracking-[0.14em] text-ink-secondary">
              <tr>
                <th className="border-b border-border px-3 py-2 font-medium">ID</th>
                <th className="border-b border-border px-3 py-2 font-medium">Title</th>
                <th className="border-b border-border px-3 py-2 font-medium">Client</th>
                <th className="border-b border-border px-3 py-2 font-medium">Brand</th>
                <th className="border-b border-border px-3 py-2 font-medium">Type</th>
                <th className="border-b border-border px-3 py-2 font-medium">Status</th>
                <th className="border-b border-border px-3 py-2 font-medium">Priority</th>
                <th className="border-b border-border px-3 py-2 font-medium">Owners</th>
                <th className="border-b border-border px-3 py-2 text-right font-medium">Due</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-border-subtle last:border-b-0 hover:bg-surface-subtle"
                >
                  <td className="px-3 py-2 font-mono text-[11px] whitespace-nowrap text-ink-secondary">
                    {item.id}
                  </td>
                  <td className="min-w-[220px] px-3 py-2 text-ink">
                    {item.title}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-ink-secondary">
                    {item.client}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-ink-secondary">
                    {item.brand}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-ink-secondary">
                    {item.type}
                  </td>
                  <td className="px-3 py-2 font-mono text-[11px] whitespace-nowrap text-ink">
                    {item.status}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-ink-secondary">
                    {item.priority}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-ink-secondary">
                    {item.owners
                      .map((initials) => {
                        const person = peopleByInitials.get(initials)
                        return person ? `${initials} (${person.name})` : initials
                      })
                      .join(', ')}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-[12px] whitespace-nowrap tabular-nums text-ink-secondary">
                    {item.due}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppLayout>
  )
}

export default App
