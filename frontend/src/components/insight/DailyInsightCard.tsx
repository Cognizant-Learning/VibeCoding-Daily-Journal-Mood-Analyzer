import type { Entry } from '../../types'

interface Props {
  entry: Entry
}

export default function DailyInsightCard({ entry }: Props) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-lg)',
      padding: 'var(--spacing-xl)',
      textAlign: 'center',
      boxShadow: 'var(--shadow-md)',
    }}>
      {entry.ai_mood_label && (
        <p style={{
          fontSize: 13,
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          color: 'var(--color-text-muted)',
          marginBottom: 8,
        }}>
          Today's word
        </p>
      )}
      {entry.ai_mood_label && (
        <h2 style={{
          fontFamily: 'var(--font-sans)',
          fontSize: 36,
          fontWeight: 400,
          color: 'var(--color-accent)',
          marginBottom: 'var(--spacing-lg)',
        }}>
          {entry.ai_mood_label}
        </h2>
      )}

      {entry.ai_insight && (
        <p style={{
          fontFamily: 'var(--font-sans)',
          fontSize: 17,
          lineHeight: 1.8,
          color: 'var(--color-text-secondary)',
          fontStyle: 'italic',
          maxWidth: 480,
          margin: '0 auto',
        }}>
          {entry.ai_insight}
        </p>
      )}

      {entry.divergence_flag && entry.divergence_note && (
        <div style={{
          marginTop: 'var(--spacing-lg)',
          padding: 'var(--spacing-md)',
          background: 'var(--color-surface-raised)',
          borderRadius: 'var(--radius-md)',
          fontSize: 14,
          color: 'var(--color-accent)',
          lineHeight: 1.6,
        }}>
          {entry.divergence_note}
        </div>
      )}
    </div>
  )
}
