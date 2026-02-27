import { Link, useParams } from 'react-router-dom'
import DailyInsightCard from '../components/insight/DailyInsightCard'
import { useEntriesStore } from '../store/entriesSlice'

export default function DailyInsightPage() {
  const { entryId } = useParams<{ entryId: string }>()
  const { selectedEntry } = useEntriesStore()

  const entry = selectedEntry?.id === entryId ? selectedEntry : null

  if (!entry) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--spacing-xl)', color: 'var(--color-text-muted)' }}>
        <p>Entry not found.</p>
        <Link to="/new" style={{ color: 'var(--color-accent)' }}>Write a new entry</Link>
      </div>
    )
  }

  return (
    <div>
      <DailyInsightCard entry={entry} />

      <div style={{
        display: 'flex',
        gap: 'var(--spacing-md)',
        justifyContent: 'center',
        marginTop: 'var(--spacing-xl)',
        flexWrap: 'wrap',
      }}>
        <Link
          to="/new"
          style={{
            padding: '10px 28px',
            borderRadius: 'var(--radius-pill)',
            background: 'var(--color-accent)',
            color: '#fff',
            fontSize: 14,
          }}
        >
          Write another
        </Link>
        <Link
          to="/history"
          style={{
            padding: '10px 28px',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid var(--color-border)',
            background: 'transparent',
            color: 'var(--color-text-secondary)',
            fontSize: 14,
          }}
        >
          View history
        </Link>
      </div>
    </div>
  )
}
