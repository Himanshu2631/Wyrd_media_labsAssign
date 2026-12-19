import Sidebar from './Sidebar.jsx'

function AppLayout({
  clients,
  selectedClient,
  onSelectClient,
  theme,
  onToggleTheme,
  header,
  children,
}) {
  return (
    <div className="min-h-screen bg-bg text-ink md:flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:border focus:border-border focus:bg-surface focus:px-3 focus:py-2 focus:text-[13px] focus:font-medium focus:text-ink"
      >
        Skip to main content
      </a>

      <Sidebar
        clients={clients}
        selectedClient={selectedClient}
        onSelectClient={onSelectClient}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="min-w-0 flex-1 px-4 py-4 outline-none sm:px-6 sm:py-6 md:px-8 md:py-8 lg:px-12 lg:py-10"
      >
        <div className="mx-auto min-w-0 max-w-[1200px]">
          {header}
          {children}
        </div>
      </main>
    </div>
  )
}

export default AppLayout
