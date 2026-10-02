import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { sendMessage } from './actions'
import { Avatar } from '@/components/Avatar'
import { MessageList, type ChatMessage } from '@/components/MessageList'
import { MarkAsRead } from '@/components/MarkAsRead'

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: conversationId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  // Check if conversation exists and user has access
  const { data: conversation, error: convError } = await supabase
    .from('conversations')
    .select('id')
    .eq('id', conversationId)
    .single()

  if (convError || !conversation) {
    notFound()
  }

  // Fetch messages
  const { data: messages } = await supabase
    .from('messages')
    .select('*, profiles(name)')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })

  // Find the other user to show their name
  const { data: members } = await supabase
    .from('conversation_members')
    .select('user_id, profiles(name, email)')
    .eq('conversation_id', conversationId)

  const otherMember = members?.find(m => m.user_id !== user.id)
  const otherProfile = otherMember?.profiles as { name?: string; email?: string } | null
  const chatPartnerName = otherProfile?.name || 'Unknown User'
  const chatPartnerEmail = otherProfile?.email || ''

  return (
    <div className="flex h-full min-h-0 flex-col bg-white dark:bg-black">
      <MarkAsRead conversationId={conversationId} />
      <header className="flex shrink-0 items-center gap-3 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800 sm:px-6">
        <Avatar name={chatPartnerName} />
        <div className="min-w-0">
          <h1 className="truncate font-bold">{chatPartnerName}</h1>
          <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">{chatPartnerEmail}</p>
        </div>
      </header>

      <MessageList
        key={conversationId}
        conversationId={conversationId}
        currentUserId={user.id}
        initialMessages={(messages ?? []) as ChatMessage[]}
      />

      <form action={sendMessage} className="flex shrink-0 items-center gap-2 border-t border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-black sm:gap-3 sm:px-6 sm:py-4">
        <input type="hidden" name="conversation_id" value={conversationId} />
        <input
          type="text"
          name="content"
          required
          maxLength={4000}
          placeholder="Tulis pesan..."
          aria-label="Tulis pesan"
          className="min-w-0 flex-1 rounded-full border border-neutral-300 bg-white px-4 py-3 text-sm text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-2 focus:ring-neutral-300 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:focus:border-white dark:focus:ring-neutral-700"
        />
        <button
          type="submit"
          className="shrink-0 rounded-full bg-black px-5 py-3 text-sm font-bold text-white transition hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:bg-white dark:text-black dark:hover:bg-neutral-200 dark:focus-visible:outline-white"
        >
          Kirim
        </button>
      </form>
    </div>
  )
}
