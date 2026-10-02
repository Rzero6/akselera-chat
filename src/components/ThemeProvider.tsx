'use client'

import * as React from 'react'

export type Theme = 'light' | 'dark'

type ThemeContextValue = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const STORAGE_KEY = 'theme'
const ThemeContext = React.createContext<ThemeContextValue | null>(null)
const listeners = new Set<() => void>()

function readTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

// Applies the theme to the DOM/storage and notifies every subscribed
// useSyncExternalStore instance (e.g. all ThemeToggle components) to re-read it.
function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Ignore storage access errors (e.g. private browsing).
  }
  listeners.forEach(listener => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  attribute?: 'class'
  enableSystem?: boolean
}

export function ThemeProvider({ children, defaultTheme = 'light' }: ThemeProviderProps) {
  // getServerSnapshot returns the same value used for the server render, so the
  // first client render matches it exactly. Once hydration settles, React
  // re-reads the real DOM state (already applied by the inline anti-flash
  // script) via getSnapshot - no hydration mismatch, no setState-in-effect.
  const getServerSnapshot = React.useCallback(() => defaultTheme, [defaultTheme])
  const theme = React.useSyncExternalStore(subscribe, readTheme, getServerSnapshot)

  const setTheme = React.useCallback((next: Theme) => applyTheme(next), [])

  const value = React.useMemo(() => ({ theme, setTheme }), [theme, setTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = React.useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
