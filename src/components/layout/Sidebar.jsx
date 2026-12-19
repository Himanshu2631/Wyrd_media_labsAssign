import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import ThemeToggle from './ThemeToggle.jsx'

function ClientList({ clients, selectedClient, onSelectClient }) {
  return (
    <ul className="space-y-0.5">
      {clients.map((client) => {
        const isSelected = selectedClient === client.name
        return (
          <li key={client.name}>
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectClient(isSelected ? '' : client.name)}
              className={`flex min-h-9 w-full items-baseline justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-[13px] transition-colors md:min-h-0 md:py-1 ${
                isSelected
                  ? 'bg-surface font-medium text-ink'
                  : 'text-ink-sidebar-secondary hover:bg-surface/60 hover:text-ink'
              }`}
            >
              <span className="truncate">{client.name}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isSelected ? 'text-ink' : 'text-ink-sidebar-secondary'
                }`}
              >
                {client.count}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function Sidebar({
  clients,
  selectedClient = '',
  onSelectClient,
  theme,
  onToggleTheme,
}) {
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

  function handleMobileSelectClient(clientName) {
    onSelectClient(clientName)
    setMenuOpen(false)
  }

  return (
    <>
      {/* Mobile compact header (replaces permanent sidebar below md) */}
      <header className="border-b border-border bg-sidebar md:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-2">
          <div className="flex min-w-0 items-baseline gap-3">
            <span className="font-serif text-[20px] italic leading-none text-ink">
              Workspace
            </span>
            <span className="truncate text-[11px] uppercase tracking-[0.14em] text-ink-sidebar-secondary">
              {selectedClient || 'All work'}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle
              theme={theme}
              onToggle={onToggleTheme}
              compactOnMobile
            />

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-workspace-nav"
              aria-label={menuOpen ? 'Close workspace directory' : 'Open workspace directory'}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded border border-border bg-surface text-ink transition-colors hover:bg-surface-subtle"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <nav
          id="mobile-workspace-nav"
          aria-label="Mobile workspace directory"
          hidden={!menuOpen}
          className="border-t border-border px-4 py-4"
        >
          {menuOpen && (
            <>
              <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-sidebar-secondary">
                Production
              </p>
              <button
                type="button"
                aria-pressed={!selectedClient}
                onClick={() => handleMobileSelectClient('')}
                className={`mb-4 flex min-h-11 w-full items-center rounded border px-3 text-left text-[13px] transition-colors ${
                  !selectedClient
                    ? 'border-ink bg-surface font-medium text-ink'
                    : 'border-border bg-bg text-ink-sidebar-secondary hover:bg-surface'
                }`}
              >
                All clients
              </button>

              <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-sidebar-secondary">
                Clients
              </p>
              <ClientList
                clients={clients}
                selectedClient={selectedClient}
                onSelectClient={handleMobileSelectClient}
              />
            </>
          )}
        </nav>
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
          <button
            type="button"
            aria-pressed={!selectedClient}
            onClick={() => onSelectClient('')}
            className={`mb-6 block w-full border-l-2 py-1 pl-3 text-left text-[13px] transition-colors ${
              !selectedClient
                ? 'border-ink font-medium text-ink'
                : 'border-transparent text-ink-sidebar-secondary hover:text-ink'
            }`}
          >
            All work
          </button>

          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-sidebar-secondary">
            Clients
          </p>
          <ClientList
            clients={clients}
            selectedClient={selectedClient}
            onSelectClient={onSelectClient}
          />
        </nav>
      </aside>
    </>
  )
}

export default Sidebar
