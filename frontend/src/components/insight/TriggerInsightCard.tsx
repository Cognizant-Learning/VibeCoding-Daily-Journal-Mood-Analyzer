import type { TriggerInsightsBundle } from '../../types'

export default function TriggerInsightCard({ bundle }: { bundle: TriggerInsightsBundle }) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--spacing-lg)',
    }}>
      <h3 style={{ fontFamily: 'var(--font-sans)', marginBottom: 'var(--spacing-md)', fontWeight: 400 }}>
        What shapes your days
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
        {bundle.high && (
          <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>
            {bundle.high.insight_text}
          </p>
        )}
        {bundle.low && (
          <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>
            {bundle.low.insight_text}
          </p>
        )}
      </div>
    </div>
  )
}
