'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

type Profile = {
  id: string
  name: string
  email: string
}

export function NewChat({ currentUserId }: { currentUserId: string }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!search.trim()) return

    const { data } = await supabase
      .from('profiles')
      .select('id, name, email')
      .neq('id', currentUserId)
      .or(`name.ilike.%${search}%,email.ilike.%${search}%`)
      .limit(10)
    
    if (data) setProfiles(data)
  }

  async function startChat(otherUserId: string) {
    const { data, error } = await supabase.rpc('start_chat', { other_user: otherUserId })
    if (data) {
      setOpen(false)
      router.push(`/chat/${data}`)
    } else {
      console.error(error)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="shrink-0 whitespace-nowrap rounded-lg bg-black px-4 py-2 text-sm font-bold text-white transition hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:bg-white dark:text-black dark:hover:bg-neutral-200 dark:focus-visible:outline-white"
      >
        + Chat baru
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-chat-title"
            className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-5 text-black shadow-xl dark:border-neutral-800 dark:bg-neutral-950 dark:text-white sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="new-chat-title" className="text-xl font-bold">Chat baru</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-black dark:text-neutral-300 dark:hover:bg-neutral-900 dark:focus-visible:outline-white"
              >
                Tutup
              </button>
            </div>
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="search"
                placeholder="Cari nama atau email"
                aria-label="Cari pengguna berdasarkan nama atau email"
                value={search}
                onChange={e => {
                  setSearch(e.target.value)
                  setSelectedProfileId(null)
                }}
                required
                className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-black outline-none focus:border-black focus:ring-2 focus:ring-neutral-300 dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white dark:focus:ring-neutral-700"
              />
              <button
                type="submit"
                className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold transition hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-black dark:border-neutral-700 dark:hover:bg-neutral-900 dark:focus-visible:outline-white"
              >
                Cari
              </button>
            </form>

            <ul className="mt-4 max-h-72 space-y-1 overflow-y-auto">
              {profiles.map(profile => (
                <li key={profile.id}>
                  <button
                    type="button"
                    aria-pressed={selectedProfileId === profile.id}
                    onClick={() => setSelectedProfileId(profile.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left transition ${
                      selectedProfileId === profile.id
                        ? 'bg-neutral-200 dark:bg-neutral-800'
                        : 'hover:bg-neutral-100 dark:hover:bg-neutral-900'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{profile.name}</span>
                      <span className="block truncate text-sm text-neutral-500 dark:text-neutral-400">{profile.email}</span>
                    </span>
                    {selectedProfileId === profile.id && (
                      <span className="ml-3 text-xs font-bold">Dipilih</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              disabled={!selectedProfileId}
              onClick={() => selectedProfileId && startChat(selectedProfileId)}
              className="mt-5 w-full rounded-lg bg-black px-4 py-3 text-sm font-bold text-white transition hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500 dark:bg-white dark:text-black dark:hover:bg-neutral-200 dark:focus-visible:outline-white dark:disabled:bg-neutral-800 dark:disabled:text-neutral-500"
            >
              Mulai chat
            </button>
          </section>
        </div>
      )}
    </div>
  )
}
