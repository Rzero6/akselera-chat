'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { useFormStatus } from 'react-dom'

type RegisterState = {
  error: string | null
}

const initialState: RegisterState = { error: null }
const inputClass =
  'w-full rounded-full bg-neutral-100 py-3.5 pl-5 text-black outline-none transition placeholder:text-neutral-500 focus:ring-2 focus:ring-black dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-400 dark:focus:ring-white'
const iconButtonClass =
  'flex size-7 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-300 hover:text-black focus-visible:outline-2 focus-visible:outline-black dark:text-neutral-300 dark:hover:bg-neutral-700 dark:hover:text-white dark:focus-visible:outline-white'

function ClearButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`${iconButtonClass} bg-neutral-300 dark:bg-neutral-700`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  )
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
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
      Daftar
    </button>
  )
}

export function RegisterForm({
  action,
}: {
  action: (state: RegisterState, formData: FormData) => Promise<RegisterState>
}) {
  const [state, formAction, pending] = useActionState(action, initialState)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [confirmationError, setConfirmationError] = useState<string | null>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (password !== confirmation) {
      event.preventDefault()
      setConfirmationError('Konfirmasi password tidak cocok')
      return
    }

    setConfirmationError(null)
  }

  function passwordField({
    id,
    label,
    value,
    setValue,
    show,
    setShow,
    autocomplete,
  }: {
    id: string
    label: string
    value: string
    setValue: (value: string) => void
    show: boolean
    setShow: (show: boolean) => void
    autocomplete: string
  }) {
    return (
      <div className="space-y-2">
        <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
        <div className="relative">
          <input
            id={id}
            name={id}
            type={show ? 'text' : 'password'}
            autoComplete={autocomplete}
            required
            minLength={8}
            value={value}
            disabled={pending}
            onChange={event => {
              setValue(event.target.value)
              setConfirmationError(null)
            }}
            className={`${inputClass} pr-24`}
          />
          <div className="absolute inset-y-0 right-3 flex items-center gap-1">
            {value && (
              <ClearButton
                label={`Hapus ${label.toLowerCase()}`}
                onClick={() => {
                  setValue('')
                  setConfirmationError(null)
                }}
                disabled={pending}
              />
            )}
            <button
              type="button"
              aria-label={show ? `Sembunyikan ${label.toLowerCase()}` : `Tampilkan ${label.toLowerCase()}`}
              aria-pressed={show}
              onClick={() => setShow(!show)}
              disabled={pending}
              className={iconButtonClass}
            >
              <EyeIcon hidden={!show} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <form action={formAction} onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label htmlFor="name" className="block text-sm font-semibold">Nama</label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            disabled={pending}
            value={name}
            onChange={event => setName(event.target.value)}
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm font-semibold">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={pending}
            value={email}
            onChange={event => setEmail(event.target.value)}
            className={inputClass}
          />
        </div>

        {passwordField({
          id: 'password',
          label: 'Password',
          value: password,
          setValue: setPassword,
          show: showPassword,
          setShow: setShowPassword,
          autocomplete: 'new-password',
        })}
        {passwordField({
          id: 'confirmPassword',
          label: 'Konfirmasi password',
          value: confirmation,
          setValue: setConfirmation,
          show: showConfirmation,
          setShow: setShowConfirmation,
          autocomplete: 'new-password',
        })}

        {(confirmationError || state.error) && (
          <p role="alert" className="rounded-2xl bg-neutral-100 px-4 py-3 text-sm font-medium text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
            {confirmationError ?? state.error}
          </p>
        )}
        <SubmitButton />
      </form>

      <p className="mt-5 text-center text-sm text-neutral-600 dark:text-neutral-400">
        Sudah punya akun?{' '}
        <Link href="/login" className="font-semibold text-black underline underline-offset-4 dark:text-white">
          Masuk
        </Link>
      </p>
    </>
  )
}
