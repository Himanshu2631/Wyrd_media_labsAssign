import workItemsData from '../data/work-items.json'
import peopleAndClientsData from '../data/people-and-clients.json'
import { getWorkStats } from './utils/workUtils.js'

function App() {
  const { today, items } = workItemsData
  const { people, clients } = peopleAndClientsData

  const peopleByInitials = new Map(
    people.map((person) => [person.initials, person])
  )

  const stats = getWorkStats(items, today)

  const summary = [
    { label: 'Total jobs', value: stats.total },
    { label: 'Unique clients', value: stats.uniqueClients },
    { label: 'Active jobs', value: stats.active },
    { label: 'Completed jobs', value: stats.completed },
    { label: 'Overdue jobs', value: stats.overdue },
    { label: 'Blocked jobs', value: stats.blocked },
    { label: 'Due today (unfinished)', value: stats.dueToday },
  ]

  return (
    <main className="mx-auto max-w-7xl p-6 text-slate-900">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">All work (temporary verification view)</h1>
        <p className="mt-1 text-sm text-slate-600">
          Reference date: <span className="font-mono">{today}</span> · Team:{' '}
          {people.length} people · Client directory: {clients.length} clients ·
          Needs attention: {stats.needsAttention}
        </p>
      </header>

      <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {summary.map((stat) => (
          <div
            key={stat.label}
            className="rounded border border-slate-200 bg-white p-3"
          >
            <p className="text-xs text-slate-500">{stat.label}</p>
            <p className="mt-1 text-xl font-semibold">{stat.value}</p>
          </div>
        ))}
      </section>

      <div className="overflow-x-auto rounded border border-slate-200">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th className="border-b border-slate-200 px-3 py-2">ID</th>
              <th className="border-b border-slate-200 px-3 py-2">Title</th>
              <th className="border-b border-slate-200 px-3 py-2">Client</th>
              <th className="border-b border-slate-200 px-3 py-2">Brand</th>
              <th className="border-b border-slate-200 px-3 py-2">Type</th>
              <th className="border-b border-slate-200 px-3 py-2">Status</th>
              <th className="border-b border-slate-200 px-3 py-2">Priority</th>
              <th className="border-b border-slate-200 px-3 py-2">Owners</th>
              <th className="border-b border-slate-200 px-3 py-2">Due</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-slate-100">
                <td className="px-3 py-2 font-mono whitespace-nowrap">{item.id}</td>
                <td className="px-3 py-2">{item.title}</td>
                <td className="px-3 py-2 whitespace-nowrap">{item.client}</td>
                <td className="px-3 py-2 whitespace-nowrap">{item.brand}</td>
                <td className="px-3 py-2 whitespace-nowrap">{item.type}</td>
                <td className="px-3 py-2 font-mono whitespace-nowrap">{item.status}</td>
                <td className="px-3 py-2 whitespace-nowrap">{item.priority}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {item.owners
                    .map((initials) => {
                      const person = peopleByInitials.get(initials)
                      return person ? `${initials} (${person.name})` : initials
                    })
                    .join(', ')}
                </td>
                <td className="px-3 py-2 font-mono whitespace-nowrap">{item.due}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}

export default App
