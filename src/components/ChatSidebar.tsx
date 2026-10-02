'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useOptimistic, useState, useTransition } from 'react'
import { NewChat } from './NewChat'
import { Avatar } from './Avatar'
import { formatChatListTimestamp } from '@/lib/date'
import { createClient } from '@/lib/supabase/client'

type Chat = {
  conversation_id: string
  partner_id: string
  partner_name: string
  partner_email: string
  last_message: string | null
  last_message_at: string
  unread_count: number
}

export function ChatSidebar({
  chats: initialChats,
  currentUserId,
}: {
  chats: Chat[]
  currentUserId: string
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [, startTransition] = useTransition()
  // Highlights the clicked chat immediately; reverts to the real pathname once the transition settles.
  const [optimisticPath, setOptimisticPath] = useOptimistic(pathname)
  const [search, setSearch] = useState('')
  const [supabase] = useState(() => createClient())
  const [chats, setChats] = useState(initialChats)
  const [prevInitial, setPrevInitial] = useState(initialChats)

  // Server re-renders (router.refresh) provide a fresh list; adopt it.
  if (initialChats !== prevInitial) {
    setPrevInitial(initialChats)
    setChats(initialChats)
  }

  // Latest pathname for the realtime handler without re-subscribing on navigation.
  const activeConversationId = pathname.startsWith('/chat/') ? pathname.slice('/chat/'.length) : null
  const [activeRef] = useState(() => ({ current: activeConversationId }))
  useEffect(() => {
    activeRef.current = activeConversationId
  }, [activeRef, activeConversationId])

  useEffect(() => {
    const channel = supabase
      .channel(`sidebar-messages-${Math.random().toString(36).slice(2)}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        async payload => {
          const msg = payload.new as { conversation_id: string; sender_id: string }
          // Keep a chat the user is viewing from showing a badge.
          if (msg.conversation_id === activeRef.current && msg.sender_id !== currentUserId) {
            await supabase.rpc('mark_read', { conv: msg.conversation_id })
          }
          const { data } = await supabase.rpc('get_my_chats')
          if (data) setChats(data as Chat[])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, activeRef, currentUserId])

  const filteredChats = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return chats

    return chats.filter(chat =>
      chat.partner_name.toLowerCase().includes(query) ||
      (chat.last_message ?? '').toLowerCase().includes(query)
    )
  }, [chats, search])

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 sm:w-80">
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-4 dark:border-neutral-800">
        <h2 className="text-lg font-bold">Chats</h2>
      </div>
      <div className="flex items-center gap-2 p-3">
        <input
          type="text"
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Cari chat"
          aria-label="Cari chat"
          className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-2 focus:ring-neutral-300 dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white dark:focus:ring-neutral-700"
        />
        <NewChat currentUserId={currentUserId} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {filteredChats.length === 0 && (
          <p className="px-3 py-4 text-center text-sm text-neutral-500 dark:text-neutral-400">
            Chat tidak ditemukan
          </p>
        )}
        {filteredChats.map(chat => {
          const href = `/chat/${chat.conversation_id}`
          const isActive = optimisticPath === href
          const truncatedMessage = chat.last_message 
            ? (chat.last_message.length > 30 ? chat.last_message.substring(0, 30) + '...' : chat.last_message)
            : 'No messages yet'
            
          return (
            <Link 
              key={chat.conversation_id} 
              href={href}
              onClick={event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
                event.preventDefault()
                if (pathname === href) return
                startTransition(() => {
                  setOptimisticPath(href)
                  router.push(href)
                })
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 transition-colors ${
                isActive
                  ? 'bg-neutral-200 dark:bg-neutral-800'
                  : 'hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}
            >
              <Avatar name={chat.partner_name} />
              <div className="min-w-0 flex-1">
                <div className="mb-1 truncate font-bold">{chat.partner_name}</div>
                <div className="truncate text-sm text-neutral-600 dark:text-neutral-400">
                  {truncatedMessage}
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 self-stretch">
                <span className="text-xs text-neutral-500 dark:text-neutral-400">{formatChatListTimestamp(chat.last_message_at)}</span>
                {chat.unread_count > 0 && (
                  <span
                    aria-label={`${chat.unread_count} pesan belum dibaca`}
                    className="flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[11px] font-bold text-white dark:bg-white dark:text-black"
                  >
                    {chat.unread_count > 99 ? '99+' : chat.unread_count}
                  </span>
                )}
              </div>
            </Link>
          )
        })}
      </div>
    </aside>
  )
}
