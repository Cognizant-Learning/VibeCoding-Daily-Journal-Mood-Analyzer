import { useState } from 'react'
import { MOOD_EMOJIS } from '../../types'
import type { CalendarEntry } from '../../types'

interface Props {
  entries: CalendarEntry[]
  onDayClick: (entry: CalendarEntry) => void
}

function getEmojiSymbol(key: string | null) {
  if (!key) return null
  return MOOD_EMOJIS.find((m) => m.key === key)?.symbol ?? null
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function CalendarView({ entries, onDayClick }: Props) {
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth()) // 0-indexed

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const entryMap = new Map<string, CalendarEntry>()
  entries.forEach((e) => { entryMap.set(e.entry_date, e) })

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const monthLabel = new Date(year, month).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }

  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--spacing-md)' }}>
        <button onClick={prevMonth} style={{ background: 'none', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: '4px 12px', cursor: 'pointer' }}>‹</button>
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: 16 }}>{monthLabel}</span>
        <button onClick={nextMonth} style={{ background: 'none', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: '4px 12px', cursor: 'pointer' }}>›</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 4 }}>
        {DAYS.map((d) => (
          <div key={d} style={{ textAlign: 'center', fontSize: 11, color: 'var(--color-text-muted)', padding: '4px 0' }}>{d}</div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
        {cells.map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} />

          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const entry = entryMap.get(dateStr)
          const symbol = entry ? getEmojiSymbol(entry.emoji) : null

          return (
            <button
              key={dateStr}
              onClick={() => entry && onDayClick(entry)}
              aria-label={`${dateStr}${entry ? ', has entry' : ''}`}
              disabled={!entry}
              style={{
                aspectRatio: '1',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                background: entry ? 'var(--color-surface)' : 'transparent',
                cursor: entry ? 'pointer' : 'default',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                gap: 1,
                transition: 'background 0.1s',
              }}
              onMouseEnter={(e) => { if (entry) (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-surface-raised)' }}
              onMouseLeave={(e) => { if (entry) (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-surface)' }}
            >
              <span style={{ color: 'var(--color-text-muted)' }}>{day}</span>
              {symbol && <span style={{ fontSize: 16 }}>{symbol}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
