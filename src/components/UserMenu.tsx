'use client'

import { useEffect, useRef, useState } from 'react'
import { Avatar } from './Avatar'

export function UserMenu({
  name,
  logoutAction,
}: {
  name: string
  logoutAction: () => void | Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full p-1 pr-1 transition hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:hover:bg-neutral-900 dark:focus-visible:outline-white"
      >
        <span className="hidden max-w-32 truncate text-sm font-semibold sm:inline">{name}</span>
        <Avatar name={name} size="sm" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-2 w-36 overflow-hidden rounded-lg border border-neutral-200 bg-white py-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-950"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              setConfirmOpen(true)
            }}
            className="w-full px-4 py-2 text-left text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100 hover:text-black dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white"
          >
            Keluar
          </button>
        </div>
      )}

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-confirm-title"
            className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-5 text-black shadow-xl dark:border-neutral-800 dark:bg-neutral-950 dark:text-white sm:p-6"
          >
            <h2 id="logout-confirm-title" className="text-lg font-bold">Yakin ingin keluar?</h2>
            <form action={logoutAction} className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold transition hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:border-neutral-700 dark:hover:bg-neutral-900 dark:focus-visible:outline-white"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-lg bg-black px-4 py-2 text-sm font-bold text-white transition hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:bg-white dark:text-black dark:hover:bg-neutral-200 dark:focus-visible:outline-white"
              >
                Keluar
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
