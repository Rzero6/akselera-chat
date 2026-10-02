'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

/**
 * Marks the conversation as read once when it is opened, then refreshes the
 * route so the sidebar's unread badge clears. Messages arriving while the
 * chat stays open are handled by MessageList.
 */
export function MarkAsRead({ conversationId }: { conversationId: string }) {
  const router = useRouter()
  const [supabase] = useState(() => createClient())
  const lastMarkedRef = useRef<string | null>(null)

  useEffect(() => {
    // Intentionally no "cancelled" guard: Strict Mode's dev cleanup would
    // otherwise skip the refresh even though mark_read succeeded.
    async function markRead() {
      if (lastMarkedRef.current === conversationId) return
      lastMarkedRef.current = conversationId
      const { error } = await supabase.rpc('mark_read', { conv: conversationId })
      if (!error) router.refresh()
    }
    markRead()
  }, [conversationId, router, supabase])

  return null
}
