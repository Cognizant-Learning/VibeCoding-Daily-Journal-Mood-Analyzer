interface Props {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export default function JournalTextArea({ value, onChange, placeholder }: Props) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder ?? "What's on your mind today?"}
      rows={10}
      style={{
        width: '100%',
        resize: 'vertical',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--spacing-md)',
        fontSize: 16,
        fontFamily: 'var(--font-sans)',
        lineHeight: 1.8,
        color: 'var(--color-text-primary)',
        background: 'var(--color-surface)',
        outline: 'none',
        transition: 'border-color 0.15s',
      }}
      onFocus={(e) => { e.target.style.borderColor = 'var(--color-accent-light)' }}
      onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)' }}
    />
  )
}
