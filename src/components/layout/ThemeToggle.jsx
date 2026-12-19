import { Moon, Sun } from 'lucide-react'

function ThemeToggle({ theme, onToggle, compactOnMobile = false }) {
  const isDark = theme === 'dark'
  const nextLabel = isDark ? 'light' : 'dark'

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${nextLabel} theme`}
      aria-pressed={isDark}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded border border-border bg-surface text-[12px] font-medium text-ink transition-colors hover:border-ink-secondary hover:bg-surface-subtle ${
        compactOnMobile
          ? 'h-11 w-11 md:h-9 md:w-auto md:px-3'
          : 'min-h-10 px-3 py-1.5 sm:min-h-9'
      }`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-blocked md:h-3.5 md:w-3.5" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-ink-secondary md:h-3.5 md:w-3.5" aria-hidden="true" />
      )}
      <span className={compactOnMobile ? 'hidden md:inline' : ''}>
        {isDark ? 'Light' : 'Dark'}
      </span>
    </button>
  )
}

export default ThemeToggle
