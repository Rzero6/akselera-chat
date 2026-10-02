'use client'

import { Fragment, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { MessageScroller } from './MessageScroller'
import { formatBubbleTime, formatMessageDateDivider, getDateKey } from '@/lib/date'

export type ChatMessage = {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  created_at: string
}

function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]) {
  const byId = new Map<string, ChatMessage>()
  for (const msg of current) byId.set(msg.id, msg)
  for (const msg of incoming) byId.set(msg.id, msg)
  return [...byId.values()].sort((a, b) => a.created_at.localeCompare(b.created_at))
}

export function MessageList({
  conversationId,
  currentUserId,
  initialMessages,
}: {
  conversationId: string
  currentUserId: string
  initialMessages: ChatMessage[]
}) {
  const [supabase] = useState(() => createClient())
  const [messages, setMessages] = useState(initialMessages)
  const [prevInitial, setPrevInitial] = useState(initialMessages)

  // Server re-renders (e.g. after sending) hand us a fresh snapshot; merge it in.
  if (initialMessages !== prevInitial) {
    setPrevInitial(initialMessages)
    setMessages(current => mergeMessages(current, initialMessages))
  }

  useEffect(() => {
    const channel = supabase
      .channel(`messages-${conversationId}-${Math.random().toString(36).slice(2)}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        payload => {
          const msg = payload.new as ChatMessage
          setMessages(current => mergeMessages(current, [msg]))
          if (msg.sender_id !== currentUserId) {
            void supabase.rpc('mark_read', { conv: conversationId })
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, conversationId, currentUserId])

  return (
    <MessageScroller messageCount={messages.length}>
      <div className="flex min-h-full flex-col justify-end gap-3">
        {messages.map((msg, index) => {
          const isMe = msg.sender_id === currentUserId
          const showDateDivider =
            index === 0 || getDateKey(msg.created_at) !== getDateKey(messages[index - 1].created_at)

          return (
            <Fragment key={msg.id}>
              {showDateDivider && (
                <div className="flex justify-center py-1">
                  <span className="rounded-full bg-neutral-200 px-3 py-1 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                    {formatMessageDateDivider(msg.created_at)}
                  </span>
                </div>
              )}
              <div
                className={`flex max-w-[80%] flex-col gap-1 rounded-2xl px-4 py-2.5 ${
                  isMe
                    ? 'self-end rounded-br-md bg-black text-white dark:bg-white dark:text-black'
                    : 'self-start rounded-bl-md bg-neutral-100 text-black dark:bg-neutral-800 dark:text-white'
                }`}
              >
                <p className="whitespace-pre-wrap break-words text-sm">{msg.content}</p>
                <time
                  dateTime={msg.created_at}
                  className={`self-end text-[11px] ${
                    isMe
                      ? 'text-neutral-300 dark:text-neutral-500'
                      : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  {formatBubbleTime(msg.created_at)}
                </time>
              </div>
            </Fragment>
          )
        })}
        {messages.length === 0 && (
          <p className="py-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
            Belum ada pesan
          </p>
        )}
      </div>
    </MessageScroller>
  )
}
