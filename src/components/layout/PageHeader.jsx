/**
 * Formats an ISO calendar date (YYYY-MM-DD) for humans using UTC
 * so the rendered date never shifts due to local timezone offsets.
 */
function formatReferenceDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const utcDate = new Date(Date.UTC(year, month - 1, day))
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

  return (
    <header className="mb-6 border-b-[3px] border-double border-border pb-4 md:mb-6 md:pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-secondary">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-[36px] font-normal leading-[1.08] tracking-[-0.015em] text-ink md:text-[44px]">
            {title}
          </h1>
          <p className="mt-2 font-serif text-[15px] italic text-ink-secondary md:text-[16px]">
            {totalJobs} {jobLabel}
            {typeof activeJobs === 'number' ? ` · ${activeJobs} active` : ''}
            {` · ${clientCount} ${clientLabel}`}
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <p className="text-[12px] text-ink-secondary">
            <span className="text-[10px] font-medium uppercase tracking-[0.12em]">
              Reference date
            </span>{' '}
            <time
              dateTime={referenceDate}
              className="font-mono text-[12px] text-ink"
            >
              {formatReferenceDate(referenceDate)}
            </time>
          </p>
          {children}
        </div>
      </div>
    </header>
  )
}

export default PageHeader
