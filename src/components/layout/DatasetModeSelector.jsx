function DatasetModeSelector({ mode, options, onSelectMode }) {
  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="dataset-mode-select-mobile"
        className="shrink-0 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary md:hidden"
      >
        Demo data
      </label>
      <select
        id="dataset-mode-select-mobile"
        value={mode}
        onChange={(event) => onSelectMode(event.target.value)}
        aria-label="Demo dataset mode"
        className="h-9 min-w-[140px] rounded border border-border bg-surface px-2.5 text-[12px] font-medium text-ink transition-colors hover:border-ink-secondary md:hidden"
      >
        {options.map((option) => (
          <option key={option.key} value={option.key}>
            {option.label} ({option.count})
          </option>
        ))}
      </select>

      <span className="hidden text-[10px] font-medium uppercase tracking-[0.12em] text-ink-secondary md:inline">
        Demo data
      </span>
      <div
        role="group"
        aria-label="Demo dataset mode"
        className="hidden rounded border border-border bg-surface p-0.5 md:inline-flex"
      >
        {options.map((option) => {
          const isSelected = mode === option.key
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectMode(option.key)}
              className={`inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-sm px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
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
