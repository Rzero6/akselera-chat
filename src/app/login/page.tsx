import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/Header'
import { LoginForm } from '@/components/LoginForm'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  async function login(formData: FormData) {
    'use server'
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    console.log('[login] attempting sign-in for:', email)

    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      console.error('[login] signInWithPassword error:', {
        message: error.message,
        status: error.status,
        code: error.code,
      })
      redirect('/login?error=1')
    }

    console.log('[login] success, user:', data.user?.id, data.user?.email)
    redirect('/')
  }

  return (
    <div className="flex min-h-dvh flex-col bg-white text-black dark:bg-black dark:text-white">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <section className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 sm:p-8">
          <h1 className="mb-7 text-center text-3xl font-bold">Masuk</h1>

          <LoginForm action={login} hasError={Boolean(error)} />
          <p className="mt-5 text-center text-sm text-neutral-600 dark:text-neutral-400">
            Belum punya akun?{' '}
            <Link href="/register" className="font-semibold text-black underline underline-offset-4 dark:text-white">
              Daftar
            </Link>
          </p>
        </section>
      </main>
    </div>
  )
}
