'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'

const inputClass =
  'w-full rounded-full bg-neutral-100 py-3.5 pl-5 text-black outline-none transition placeholder:text-neutral-500 focus:ring-2 focus:ring-black dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-400 dark:focus:ring-white'

const iconButtonClass =
  'flex size-7 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-300 hover:text-black focus-visible:outline-2 focus-visible:outline-black dark:text-neutral-300 dark:hover:bg-neutral-700 dark:hover:text-white dark:focus-visible:outline-white'

// The page remounts when ?error=1 is added to the URL, so keep typed values in memory to survive it.
const draft = { email: '', password: '' }

function ClearButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={`${iconButtonClass} bg-neutral-300 dark:bg-neutral-700`}>
      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  )
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {!hidden && <path d="M4 4l16 16" />}
    </svg>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="flex w-full items-center justify-center gap-2 rounded-full bg-black px-4 py-3.5 font-bold text-white transition hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-70 dark:bg-white dark:text-black dark:hover:bg-neutral-200 dark:focus-visible:outline-white"
    >
      {pending && (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
      )}
      Masuk
    </button>
  )
}

export function LoginForm({
  action,
  hasError,
}: {
  action: (formData: FormData) => void | Promise<void>
  hasError: boolean
}) {
  const [email, setEmailState] = useState(() => (hasError ? draft.email : ''))
  const [password, setPasswordState] = useState(() => (hasError ? draft.password : ''))
  const [showPassword, setShowPassword] = useState(false)

  function setEmail(value: string) {
    draft.email = value
    setEmailState(value)
  }

  function setPassword(value: string) {
    draft.password = value
    setPasswordState(value)
  }

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-semibold">Email</label>
        <div className="relative">
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            className={`${inputClass} pr-12`}
          />
          {email && (
            <div className="absolute inset-y-0 right-3 flex items-center">
              <ClearButton label="Hapus email" onClick={() => setEmail('')} />
            </div>
          )}
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-semibold">Password</label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            className={`${inputClass} pr-24`}
          />
          <div className="absolute inset-y-0 right-3 flex items-center gap-1">
            {password && <ClearButton label="Hapus password" onClick={() => setPassword('')} />}
            <button
              type="button"
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword(prev => !prev)}
              className={iconButtonClass}
            >
              <EyeIcon hidden={!showPassword} />
            </button>
          </div>
        </div>
      </div>

      {hasError && (
        <p role="alert" className="rounded-2xl bg-neutral-100 px-4 py-3 text-sm font-medium text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
          Email atau password salah
        </p>
      )}
      <SubmitButton />
    </form>
  )
}
