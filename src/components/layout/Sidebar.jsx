import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'

function ClientList({ clients }) {
  return (
    <ul className="space-y-1">
      {clients.map((client) => (
        <li
          key={client.name}
          className="flex items-baseline justify-between gap-2 py-1 text-[13px] text-ink-sidebar-secondary"
        >
          <span className="truncate">{client.name}</span>
          <span className="font-mono text-[11px] tabular-nums text-ink-sidebar-secondary">
            {client.count}
          </span>
        </li>
      ))}
    </ul>
  )
}

function Sidebar({ clients }) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  return (
    <>
      {/* Mobile compact header (replaces permanent sidebar below md) */}
      <header className="border-b border-border bg-sidebar md:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-2">
          <div className="flex min-w-0 items-baseline gap-3">
            <span className="font-serif text-[20px] italic leading-none text-ink">
              Workspace
            </span>
            <span className="text-[11px] uppercase tracking-[0.14em] text-ink-sidebar-secondary">
              All work
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-workspace-nav"
            aria-label={menuOpen ? 'Close workspace directory' : 'Open workspace directory'}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded border border-border bg-surface text-ink transition-colors hover:bg-surface-subtle"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {menuOpen && (
          <nav
            id="mobile-workspace-nav"
            aria-label="Workspace directory"
            className="border-t border-border px-4 py-4"
          >
            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-sidebar-secondary">
              Production
            </p>
            <a
              href="#main-content"
              aria-current="page"
              onClick={() => setMenuOpen(false)}
              className="mb-4 flex min-h-11 items-center rounded border border-border bg-surface px-3 text-[13px] font-medium text-ink"
            >
              All work
            </a>

            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-sidebar-secondary">
              Clients
            </p>
            <ClientList clients={clients} />
          </nav>
        )}
      </header>

      {/* Desktop compact left sidebar */}
      <aside className="hidden bg-sidebar md:sticky md:top-0 md:flex md:h-screen md:w-[220px] md:shrink-0 md:flex-col md:border-r md:border-border md:px-6 md:py-8">
        <div className="mb-6 border-b border-border pb-4">
          <p className="font-serif text-[21px] italic leading-none text-ink">
            Workspace
          </p>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto">
          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-sidebar-secondary">
            Production
          </p>
          <a
            href="#main-content"
            aria-current="page"
            className="mb-6 block border-l-2 border-ink py-1 pl-3 text-[13px] font-medium text-ink"
          >
            All work
          </a>

          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-sidebar-secondary">
            Clients
          </p>
          <ClientList clients={clients} />
        </nav>
      </aside>
    </>
  )
}

export default Sidebar
