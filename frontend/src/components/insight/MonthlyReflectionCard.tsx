import type { Digest } from '../../types'

export default function MonthlyReflectionCard({ digest }: { digest: Digest }) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--spacing-lg)',
    }}>
      <h3 style={{ fontFamily: 'var(--font-sans)', marginBottom: 'var(--spacing-md)', fontWeight: 400 }}>
        Your month
      </h3>

      {digest.narrative && (
        <p style={{ lineHeight: 1.8, color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-md)' }}>
          {digest.narrative}
        </p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
        {digest.observation && (
          <div style={{
            padding: '10px 14px',
            background: 'var(--color-surface-raised)',
            borderRadius: 'var(--radius-sm)',
            fontSize: 14,
            color: 'var(--color-text-secondary)',
          }}>
            <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 4, color: 'var(--color-text-muted)' }}>
              Observation
            </span>
            {digest.observation}
          </div>
        )}
        {digest.strength && (
          <div style={{
            padding: '10px 14px',
            background: 'var(--color-surface-raised)',
            borderRadius: 'var(--radius-sm)',
            fontSize: 14,
            color: 'var(--color-text-secondary)',
          }}>
            <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 4, color: 'var(--color-text-muted)' }}>
              Strength
            </span>
            {digest.strength}
          </div>
        )}
        {digest.nudge && (
          <p style={{ fontSize: 14, color: 'var(--color-accent)', fontStyle: 'italic', lineHeight: 1.6, paddingTop: 4 }}>
            {digest.nudge}
          </p>
        )}
      </div>
    </div>
  )
}
