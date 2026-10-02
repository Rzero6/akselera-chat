import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="z-10 flex shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-4 py-3 text-black dark:border-neutral-800 dark:bg-black dark:text-white sm:px-6">
      <Logo />
      <div className="flex items-center gap-3 sm:gap-5">
        {children}
        <ThemeToggle />
      </div>
    </header>
  )
}
