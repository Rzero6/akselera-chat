'use client'

import { useActionState, useState } from 'react'
import { sendMessage } from '@/app/(app)/chat/[id]/actions'

type SendMessageState = {
  success: boolean | null
}

const initialState: SendMessageState = { success: null }

export function SendMessageForm({ conversationId }: { conversationId: string }) {
  const [content, setContent] = useState('')
  const [state, formAction, pending] = useActionState(
    async (_previousState: SendMessageState, formData: FormData) => {
      const result = await sendMessage(formData)
      if (result.success) setContent('')
      return result
    },
    initialState
  )

  return (
    <form
      action={formAction}
      className="flex shrink-0 flex-col gap-2 border-t border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-black sm:px-6 sm:py-4"
    >
      <input type="hidden" name="conversation_id" value={conversationId} />
      <div className="flex items-center gap-2 sm:gap-3">
        <input
          type="text"
          name="content"
          value={content}
          onChange={event => setContent(event.target.value)}
          required
          maxLength={4000}
          disabled={pending}
          placeholder="Tulis pesan..."
          aria-label="Tulis pesan"
          className="min-w-0 flex-1 rounded-full border border-neutral-300 bg-white px-4 py-3 text-sm text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-2 focus:ring-neutral-300 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:focus:border-white dark:focus:ring-neutral-700"
        />
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="flex shrink-0 items-center justify-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-bold text-white transition hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-70 dark:bg-white dark:text-black dark:hover:bg-neutral-200 dark:focus-visible:outline-white"
        >
          {pending && (
            <span
              className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              aria-hidden="true"
            />
          )}
          {pending ? 'Mengirim' : 'Kirim'}
        </button>
      </div>
      {state.success === false && (
        <p role="alert" className="px-2 text-sm text-neutral-700 dark:text-neutral-300">
          Pesan gagal terkirim, coba lagi
        </p>
      )}
    </form>
  )
}
