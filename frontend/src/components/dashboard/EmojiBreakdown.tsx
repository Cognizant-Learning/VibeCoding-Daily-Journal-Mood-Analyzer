import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { MOOD_EMOJIS } from '../../types'
import type { Entry } from '../../types'

interface Props {
  entries: Entry[]
}

export default function EmojiBreakdown({ entries }: Props) {
  const counts = new Map<string, number>()
  entries.forEach((e) => {
    if (e.emoji) counts.set(e.emoji, (counts.get(e.emoji) ?? 0) + 1)
  })

  const data = MOOD_EMOJIS
    .map(({ key, symbol }) => ({ name: symbol, label: key, count: counts.get(key) ?? 0 }))
    .filter((d) => d.count > 0)

  if (data.length === 0) {
    return <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>No emoji data yet.</p>
  }

  return (
    <div>
      <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 12 }}>Mood frequency</p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="name" tick={{ fontSize: 18 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{ fontSize: 13, borderRadius: 8, border: '1px solid var(--color-border)' }}
            formatter={(v: number, _: string, p: { payload: { label: string } }) => [v, p.payload.label]}
          />
          <Bar dataKey="count" fill="var(--color-accent-light)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
