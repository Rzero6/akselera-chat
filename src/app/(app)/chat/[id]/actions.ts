'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function sendMessage(formData: FormData) {
  const conversation_id = formData.get('conversation_id') as string
  const content = formData.get('content') as string
  
  if (!content || content.trim() === '') return { success: false }
  if (content.length > 4000) return { success: false }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false }

  const { error } = await supabase
    .from('messages')
    .insert({
      conversation_id,
      sender_id: user.id,
      content: content.trim()
    })

  if (error) {
    console.error('Error sending message:', error)
    return { success: false }
  }

  revalidatePath(`/chat/${conversation_id}`)
  return { success: true }
}
