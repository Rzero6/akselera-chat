import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { logout } from './actions'
import { ChatSidebar } from '@/components/ChatSidebar'
import { Header } from '@/components/Header'
import { UserMenu } from '@/components/UserMenu'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch the current user's profile name for the header menu
  const { data: profile } = await supabase
    .from('profiles')
    .select('name')
    .eq('id', user.id)
    .single()

  const displayName = profile?.name || user.email || 'User'

  // Fetch chats for the sidebar
  const { data: chats } = await supabase.rpc('get_my_chats')

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-white text-black dark:bg-black dark:text-white">
      <Header>
        <UserMenu name={displayName} logoutAction={logout} />
      </Header>
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ChatSidebar chats={chats || []} currentUserId={user.id} />
        <main className="min-w-0 flex-1 overflow-hidden bg-white dark:bg-black">
          {children}
        </main>
      </div>
    </div>
  )
}
