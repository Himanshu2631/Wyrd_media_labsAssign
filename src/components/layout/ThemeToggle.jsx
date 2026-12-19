import { Moon, Sun } from 'lucide-react'

function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark'
  const nextLabel = isDark ? 'light' : 'dark'

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${nextLabel} theme`}
      aria-pressed={isDark}
      className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-ink transition-colors hover:bg-surface-subtle sm:min-h-9"
    >
      {isDark ? (
        <Sun className="h-3.5 w-3.5 text-blocked" aria-hidden="true" />
      ) : (
        <Moon className="h-3.5 w-3.5 text-ink-secondary" aria-hidden="true" />
      )}
      <span>{isDark ? 'Light' : 'Dark'}</span>
    </button>
  )
}

export default ThemeToggle
