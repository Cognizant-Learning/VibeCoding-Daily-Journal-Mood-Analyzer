import { useState } from 'react'

interface Props {
  value: number | null
  onChange: (rating: number) => void
}

export default function StarRating({ value, onChange }: Props) {
  const [hovered, setHovered] = useState<number | null>(null)

  return (
    <div>
      <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 10 }}>
        How was your day?
      </p>
      <div
        role="group"
        aria-label="Star rating"
        style={{ display: 'flex', gap: 6 }}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = (hovered ?? value ?? 0) >= star
          return (
            <button
              key={star}
              type="button"
              aria-label={`${star} star${star > 1 ? 's' : ''}`}
              aria-pressed={value === star}
              onClick={() => onChange(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(null)}
              style={{
                background: 'none',
                border: 'none',
                padding: 2,
                fontSize: 32,
                color: filled ? '#c9956a' : 'var(--color-border)',
                transition: 'color 0.1s',
                lineHeight: 1,
              }}
            >
              ★
            </button>
          )
        })}
      </div>
    </div>
  )
}
