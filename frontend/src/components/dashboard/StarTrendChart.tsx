import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { TrendPoint } from '../../types'

interface Props {
  data: TrendPoint[]
  label?: string
}

export default function StarTrendChart({ data, label = 'Star rating over time' }: Props) {
  const chartData = data.map((d) => ({
    date: d.entry_date.slice(5), // MM-DD
    stars: d.star_rating,
  }))

  return (
    <div>
      <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 12 }}>{label}</p>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{ fontSize: 13, borderRadius: 8, border: '1px solid var(--color-border)' }}
            formatter={(v: number) => [`${v} ★`, 'Stars']}
          />
          <Line
            type="monotone"
            dataKey="stars"
            stroke="#c9956a"
            strokeWidth={2}
            dot={{ r: 4, fill: '#c9956a' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
