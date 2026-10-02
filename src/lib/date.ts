// Shared date-formatting helpers for the chat list and conversation screens.

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

type DayCategory = 'today' | 'yesterday' | 'other'

// Shared categorization reused by both the chat list timestamp and the
// message list date divider, so "today"/"yesterday" logic lives in one place.
function getDayCategory(date: Date, reference: Date = new Date()): DayCategory {
  if (isSameDay(date, reference)) return 'today'

  const yesterday = new Date(reference)
  yesterday.setDate(yesterday.getDate() - 1)
  if (isSameDay(date, yesterday)) return 'yesterday'

  return 'other'
}

// Chat list item timestamp (top-right): HH.mm today, "Kemarin" yesterday,
// otherwise DD/MM/YYYY.
export function formatChatListTimestamp(isoString: string | null | undefined): string {
  if (!isoString) return ''
  const date = new Date(isoString)
  const category = getDayCategory(date)

  if (category === 'today') {
    return date
      .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
      .replace(':', '.')
  }
  if (category === 'yesterday') return 'Kemarin'

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

// Message list date divider label: "Hari ini", "Kemarin", or the full
// Indonesian date, e.g. "Senin, 27 September 2026".
export function formatMessageDateDivider(isoString: string): string {
  const date = new Date(isoString)
  const category = getDayCategory(date)

  if (category === 'today') return 'Hari ini'
  if (category === 'yesterday') return 'Kemarin'

  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Key used to detect when the calendar day changes between consecutive messages.
export function getDateKey(isoString: string): string {
  const date = new Date(isoString)
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

// Message bubble timestamp: HH.mm, unchanged from the previous behavior.
export function formatBubbleTime(isoString: string): string {
  return new Date(isoString)
    .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
    .replace(':', '.')
}
