import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/Header'
import { RegisterForm } from '@/components/RegisterForm'

type RegisterState = {
  error: string | null
}

export default function RegisterPage() {
  async function register(_previousState: RegisterState, formData: FormData): Promise<RegisterState> {
    'use server'

    const name = String(formData.get('name') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')
    const confirmPassword = String(formData.get('confirmPassword') ?? '')

    if (!name || !email) return { error: 'Nama dan email wajib diisi' }
    if (password.length < 8) return { error: 'Password minimal 8 karakter' }
    if (password !== confirmPassword) return { error: 'Konfirmasi password tidak cocok' }

    const supabase = await createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    })

    if (error) {
      if (error.code === 'user_already_exists' || error.message.toLowerCase().includes('already registered')) {
        return { error: 'Email sudah terdaftar' }
      }
      console.error('[register] signUp error:', { message: error.message, code: error.code })
      return { error: 'Pendaftaran gagal. Silakan coba lagi' }
    }

    redirect('/')
  }

  return (
    <div className="flex min-h-dvh flex-col bg-white text-black dark:bg-black dark:text-white">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <section className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 sm:p-8">
          <h1 className="mb-7 text-center text-3xl font-bold">Daftar</h1>
          <RegisterForm action={register} />
        </section>
      </main>
    </div>
  )
}
