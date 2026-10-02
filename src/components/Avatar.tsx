const sizeClasses = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
}

export function Avatar({ name, size = 'md' }: { name: string; size?: keyof typeof sizeClasses }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-neutral-300 font-bold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200 ${sizeClasses[size]}`}
    >
      {initials || '?'}
    </div>
  )
}
