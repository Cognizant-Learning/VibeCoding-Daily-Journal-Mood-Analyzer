import { MOOD_EMOJIS } from '../../types'
import type { Entry } from '../../types'

interface Props {
  entry: Entry
  onEdit?: () => void
  onDelete?: () => void
}

function getEmojiSymbol(key: string | null) {
  if (!key) return null
  return MOOD_EMOJIS.find((m) => m.key === key)?.symbol ?? key
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
}

export default function EntryCard({ entry, onEdit, onDelete }: Props) {
  const emojiSymbol = getEmojiSymbol(entry.emoji)

  return (
    <article style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--spacing-lg)',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <time style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
            {formatDate(entry.entry_date)}
          </time>
          <div style={{ display: 'flex', gap: 12, marginTop: 6, alignItems: 'center' }}>
            {emojiSymbol && (
              <span title={entry.emoji ?? undefined} style={{ fontSize: 24 }}>{emojiSymbol}</span>
            )}
            {entry.star_rating && (
              <span style={{ color: '#c9956a', fontSize: 16 }}>
                {'★'.repeat(entry.star_rating)}{'☆'.repeat(5 - entry.star_rating)}
              </span>
            )}
          </div>
        </div>
        {(onEdit || onDelete) && (
          <div style={{ display: 'flex', gap: 8 }}>
            {onEdit && (
              <button
                onClick={onEdit}
                style={{
                  background: 'none', border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)', padding: '4px 12px',
                  fontSize: 13, color: 'var(--color-text-secondary)', cursor: 'pointer',
                }}
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                onClick={onDelete}
                style={{
                  background: 'none', border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)', padding: '4px 12px',
                  fontSize: 13, color: 'var(--color-text-secondary)', cursor: 'pointer',
                }}
              >
                Delete
              </button>
            )}
          </div>
        )}
      </header>

      <p style={{
        fontFamily: 'var(--font-sans)',
        lineHeight: 1.8,
        whiteSpace: 'pre-wrap',
        color: 'var(--color-text-primary)',
        marginBottom: entry.ai_insight ? 'var(--spacing-md)' : 0,
      }}>
        {entry.text}
      </p>

      {entry.ai_insight && (
        <div style={{
          borderTop: '1px solid var(--color-border)',
          paddingTop: 'var(--spacing-md)',
          marginTop: 'var(--spacing-md)',
        }}>
          {entry.ai_mood_label && (
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {entry.ai_mood_label}
            </p>
          )}
          <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: 1.6, fontStyle: 'italic' }}>
            {entry.ai_insight}
          </p>
          {entry.divergence_flag && entry.divergence_note && (
            <p style={{
              marginTop: 10, fontSize: 13,
              color: 'var(--color-accent)',
              background: 'var(--color-surface-raised)',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 12px',
              lineHeight: 1.5,
            }}>
              {entry.divergence_note}
            </p>
          )}
        </div>
      )}
    </article>
  )
}
