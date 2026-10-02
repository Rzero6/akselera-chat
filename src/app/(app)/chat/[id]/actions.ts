'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function sendMessage(formData: FormData) {
  const conversation_id = formData.get('conversation_id') as string
  const content = formData.get('content') as string
  
  if (!content || content.trim() === '') return
  if (content.length > 4000) return

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { error } = await supabase
    .from('messages')
    .insert({
      conversation_id,
      sender_id: user.id,
      content: content.trim()
    })

  if (error) {
    console.error('Error sending message:', error)
  }

  revalidatePath(`/chat/${conversation_id}`)
}
