import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  return (
    <div className="flex h-full min-h-0 items-center justify-center p-6 text-center">
      <p className="max-w-sm text-lg font-medium text-neutral-500 dark:text-neutral-400">
        Pilih percakapan atau mulai chat baru
      </p>
    </div>
  )
}
