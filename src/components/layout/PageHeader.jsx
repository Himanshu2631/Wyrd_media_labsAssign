/**
 * Formats an ISO calendar date (YYYY-MM-DD) for humans using UTC
 * so the rendered date never shifts due to local timezone offsets.
 */
function formatReferenceDate(isoDate, compact = false) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const utcDate = new Date(Date.UTC(year, month - 1, day))
  if (compact) {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(utcDate)
  }
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate)
}

function PageHeader({
  eyebrow = 'Production',
  title = 'All work.',
  totalJobs,
  activeJobs,
  clientCount,
  referenceDate,
  children,
}) {
  const jobLabel = totalJobs === 1 ? 'job' : 'jobs'
  const clientLabel = clientCount === 1 ? 'client' : 'clients'
  const fullDate = formatReferenceDate(referenceDate, false)
  const shortDate = formatReferenceDate(referenceDate, true)

  return (
    <header className="mb-4 border-b-[3px] border-double border-border pb-3 sm:mb-5 sm:pb-4 md:mb-6 md:pb-6">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline justify-between gap-2 sm:block">
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-secondary">
              {eyebrow}
            </p>
            <time
              dateTime={referenceDate}
              aria-label={`Reference date: ${fullDate}`}
              className="font-mono text-[11px] text-ink-secondary sm:hidden"
            >
              {shortDate}
            </time>
          </div>
          <h1 className="mt-1 font-serif text-[32px] font-normal leading-[1.06] tracking-[-0.015em] text-ink sm:mt-2 sm:text-[38px] md:text-[44px]">
            {title}
          </h1>
          <p className="mt-1 font-serif text-[14.5px] italic text-ink-secondary sm:mt-2 sm:text-[16px]">
            {totalJobs} {jobLabel}
            {typeof activeJobs === 'number' ? ` · ${activeJobs} active` : ''}
            {` · ${clientCount} ${clientLabel}`}
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <p className="hidden text-[12px] text-ink-secondary sm:block">
            <span className="text-[10px] font-medium uppercase tracking-[0.12em]">
              Reference date
            </span>{' '}
            <time
              dateTime={referenceDate}
              className="font-mono text-[12px] text-ink"
            >
              {fullDate}
            </time>
          </p>
          {children}
        </div>
      </div>
    </header>
  )
}

export default PageHeader
