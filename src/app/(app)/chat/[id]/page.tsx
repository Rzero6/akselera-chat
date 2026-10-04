import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Avatar } from '@/components/Avatar'
import { MessageList, type ChatMessage } from '@/components/MessageList'
import { MarkAsRead } from '@/components/MarkAsRead'
import { SendMessageForm } from '@/components/SendMessageForm'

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

      <SendMessageForm conversationId={conversationId} />
    </div>
  )
}
