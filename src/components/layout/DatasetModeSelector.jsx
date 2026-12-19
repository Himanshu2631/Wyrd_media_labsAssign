function DatasetModeSelector({ mode, options, onSelectMode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary">
        Demo data
      </span>
      <div
        role="group"
        aria-label="Demo dataset mode"
        className="inline-flex flex-wrap rounded border border-border bg-surface p-0.5"
      >
        {options.map((option) => {
          const isSelected = mode === option.key
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectMode(option.key)}
              className={`inline-flex min-h-9 items-center gap-1 rounded-sm px-2.5 py-1 text-[11.5px] font-medium transition-colors sm:min-h-8 ${
                isSelected
                  ? 'bg-ink text-bg'
                  : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
              }`}
            >
              <span>{option.label}</span>
              <span
                className={`font-mono text-[10.5px] tabular-nums ${
                  isSelected ? 'text-bg/85' : 'text-ink-secondary'
                }`}
              >
                ({option.count})
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default DatasetModeSelector
