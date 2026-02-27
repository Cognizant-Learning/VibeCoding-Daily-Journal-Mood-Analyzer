export default function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      style={{
        background: '#fdf3f0',
        border: '1px solid #e8c9c0',
        borderRadius: 'var(--radius-sm)',
        padding: 'var(--spacing-md)',
        color: '#8b4a3a',
        fontSize: 14,
        marginBottom: 'var(--spacing-md)',
      }}
    >
      {message}
    </div>
  )
}
