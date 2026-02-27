export default function LoadingSpinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 'var(--spacing-xl)',
        color: 'var(--color-text-muted)',
        fontSize: 14,
        gap: 8,
      }}
    >
      <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
      {label}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
