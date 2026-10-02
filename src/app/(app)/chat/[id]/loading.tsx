export default function Loading() {
  const bubbles = [
    'self-start w-2/5 rounded-bl-md',
    'self-end w-1/3 rounded-br-md',
    'self-start w-1/2 rounded-bl-md',
    'self-end w-2/5 rounded-br-md',
    'self-start w-1/4 rounded-bl-md',
  ]

  return (
    <div className="flex h-full min-h-0 flex-col bg-white dark:bg-black" aria-busy="true">
      <header className="flex shrink-0 items-center gap-3 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800 sm:px-6">
        <div className="size-10 animate-pulse rounded-full bg-neutral-300 dark:bg-neutral-700" />
        <div className="space-y-2">
          <div className="h-4 w-28 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-3 w-40 animate-pulse rounded bg-neutral-100 dark:bg-neutral-900" />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-hidden px-4 py-4 sm:px-6">
        {bubbles.map((shape, i) => (
          <div
            key={i}
            className={`h-12 max-w-[80%] animate-pulse rounded-2xl bg-neutral-200 dark:bg-neutral-800 ${shape}`}
          />
        ))}
      </div>

      <div className="flex shrink-0 items-center gap-2 border-t border-neutral-200 p-3 dark:border-neutral-800 sm:gap-3 sm:px-6 sm:py-4">
        <div className="h-11 flex-1 rounded-full border border-neutral-300 dark:border-neutral-700" />
        <div className="h-11 w-20 rounded-full bg-neutral-300 dark:bg-neutral-700" />
      </div>
    </div>
  )
}
