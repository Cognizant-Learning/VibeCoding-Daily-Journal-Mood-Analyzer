import type { Digest } from '../../types'

export default function WeeklyDigestCard({ digest }: { digest: Digest }) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--spacing-lg)',
    }}>
      <h3 style={{ fontFamily: 'var(--font-sans)', marginBottom: 'var(--spacing-md)', fontWeight: 400 }}>
        Your week
      </h3>

      {digest.three_words && (
        <p style={{
          fontSize: 22,
          fontFamily: 'var(--font-sans)',
          color: 'var(--color-accent)',
          marginBottom: 'var(--spacing-md)',
          fontStyle: 'italic',
        }}>
          {digest.three_words}
        </p>
      )}

      {digest.narrative && (
        <p style={{ lineHeight: 1.8, color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-md)' }}>
          {digest.narrative}
        </p>
      )}

      {digest.pattern_obs && (
        <p style={{
          fontSize: 14, color: 'var(--color-text-secondary)',
          background: 'var(--color-surface-raised)',
          borderRadius: 'var(--radius-sm)',
          padding: '10px 14px',
          marginBottom: 'var(--spacing-sm)',
        }}>
          {digest.pattern_obs}
        </p>
      )}

      {digest.best_moment && (
        <p style={{ fontSize: 14, color: 'var(--color-accent)', fontStyle: 'italic' }}>
          ✦ {digest.best_moment}
        </p>
      )}
    </div>
  )
}
