'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Avatar } from './Avatar'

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
  const [loading, setLoading] = useState(false)
  const [supabase] = useState(() => createClient())

  async function openDialog() {
    setOpen(true)
    setSearch('')
    setSelectedProfileId(null)
    setLoading(true)
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, email')
      .neq('id', currentUserId)
      .order('name')
    if (error) console.error(error)
    setProfiles(data ?? [])
    setLoading(false)
  }

  const query = search.trim().toLowerCase()
  const visibleProfiles = query
    ? profiles.filter(
        p => p.name.toLowerCase().includes(query) || p.email.toLowerCase().includes(query)
      )
    : profiles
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
        onClick={openDialog}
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
            <input
              type="search"
              placeholder="Cari nama atau email"
              aria-label="Cari pengguna berdasarkan nama atau email"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-black outline-none focus:border-black focus:ring-2 focus:ring-neutral-300 dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white dark:focus:ring-neutral-700"
            />

            <ul role="radiogroup" aria-label="Pilih pengguna" className="mt-4 max-h-72 space-y-2 overflow-y-auto">
              {visibleProfiles.map(profile => {
                const selected = selectedProfileId === profile.id
                return (
                  <li key={profile.id}>
                    <label
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 transition ${
                        selected
                          ? 'border-black bg-neutral-100 dark:border-white dark:bg-neutral-900'
                          : 'border-transparent hover:bg-neutral-100 dark:hover:bg-neutral-900'
                      }`}
                    >
                      <Avatar name={profile.name} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">{profile.name}</span>
                        <span className="block truncate text-sm text-neutral-500 dark:text-neutral-400">{profile.email}</span>
                      </span>
                      <input
                        type="radio"
                        name="new-chat-user"
                        value={profile.id}
                        checked={selected}
                        onChange={() => setSelectedProfileId(profile.id)}
                        className="size-5 shrink-0 accent-black dark:accent-white"
                      />
                    </label>
                  </li>
                )
              })}
              {visibleProfiles.length === 0 && (
                <li className="px-3 py-4 text-center text-sm text-neutral-500 dark:text-neutral-400">
                  {loading ? 'Memuat...' : 'Pengguna tidak ditemukan'}
                </li>
              )}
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
