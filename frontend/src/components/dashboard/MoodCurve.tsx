import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { TrendPoint } from '../../types'

const POSITIVE = new Set(['grateful', 'happy', 'calm', 'energised', 'content', 'hopeful', 'joyful', 'peaceful'])
const NEGATIVE = new Set(['anxious', 'sad', 'angry', 'numb', 'restless', 'overwhelmed', 'exhausted', 'stressed'])

function moodScore(label: string | null): number | null {
  if (!label) return null
  const l = label.toLowerCase()
  if (POSITIVE.has(l)) return 1
  if (NEGATIVE.has(l)) return -1
  return 0
}

interface Props {
  data: TrendPoint[]
}

export default function MoodCurve({ data }: Props) {
  const chartData = data
    .map((d) => ({ date: d.entry_date.slice(5), score: moodScore(d.ai_mood_label) }))
    .filter((d) => d.score !== null)

  if (chartData.length === 0) {
    return <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Not enough data for AI mood curve.</p>
  }

  return (
    <div>
      <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 12 }}>AI mood trend</p>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis domain={[-1, 1]} ticks={[-1, 0, 1]} tickFormatter={(v) => v === 1 ? '↑' : v === -1 ? '↓' : '–'} tick={{ fontSize: 13 }} />
          <Tooltip
            contentStyle={{ fontSize: 13, borderRadius: 8, border: '1px solid var(--color-border)' }}
            formatter={(v: number) => [v === 1 ? 'Positive' : v === -1 ? 'Difficult' : 'Neutral', 'Mood']}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="var(--color-accent)"
            strokeWidth={2}
            dot={{ r: 4, fill: 'var(--color-accent)' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
