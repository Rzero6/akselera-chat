'use client'

import { useEffect, useRef, type ReactNode } from 'react'

export function MessageScroller({
  children,
  messageCount,
}: {
  children: ReactNode
  messageCount: number
}) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messageCount])

  return (
    <div
      aria-label="Pesan percakapan"
      className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6"
    >
      {children}
      <div ref={endRef} aria-hidden="true" />
    </div>
  )
}
