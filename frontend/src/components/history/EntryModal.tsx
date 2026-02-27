import EntryCard from '../entry/EntryCard'
import type { Entry } from '../../types'

interface Props {
  entry: Entry
  onClose: () => void
}

export default function EntryModal({ entry, onClose }: Props) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.35)',
        padding: 'var(--spacing-lg)',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{ width: '100%', maxWidth: 640, maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              background: 'none', border: 'none',
              fontSize: 22, color: '#fff', cursor: 'pointer', lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>
        <EntryCard entry={entry} />
      </div>
    </div>
  )
}
