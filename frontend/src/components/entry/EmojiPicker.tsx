import { MOOD_EMOJIS, type MoodEmojiKey } from '../../types'

interface Props {
  value: MoodEmojiKey | null
  onChange: (key: MoodEmojiKey) => void
}

export default function EmojiPicker({ value, onChange }: Props) {
  return (
    <div>
      <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 10 }}>
        How are you feeling?
      </p>
      <div
        role="group"
        aria-label="Mood selector"
        style={{
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
          paddingBottom: 4,
        }}
      >
        {MOOD_EMOJIS.map(({ key, symbol }) => (
          <button
            key={key}
            type="button"
            aria-pressed={value === key}
            aria-label={key}
            onClick={() => onChange(key)}
            style={{
              flexShrink: 0,
              width: 56,
              height: 56,
              borderRadius: 'var(--radius-md)',
              border: value === key
                ? '2px solid var(--color-accent)'
                : '2px solid var(--color-border)',
              background: value === key ? 'var(--color-surface-raised)' : 'var(--color-surface)',
              fontSize: 26,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              transition: 'border-color 0.15s, background 0.15s',
              cursor: 'pointer',
            }}
          >
            <span>{symbol}</span>
            <span style={{ fontSize: 9, color: 'var(--color-text-muted)', fontFamily: 'var(--font-ui)' }}>
              {key}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
