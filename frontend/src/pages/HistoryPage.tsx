import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CalendarView from '../components/history/CalendarView'
import EntryCard from '../components/entry/EntryCard'
import EntryModal from '../components/history/EntryModal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorBanner from '../components/common/ErrorBanner'
import { entriesApi } from '../api/entries'
import { useEntriesStore } from '../store/entriesSlice'
import type { CalendarEntry, Entry } from '../types'

export default function HistoryPage() {
  const navigate = useNavigate()
  const { entries, fetchEntries, deleteEntry, isLoading, error } = useEntriesStore()
  const [calendarEntries, setCalendarEntries] = useState<CalendarEntry[]>([])
  const [modalEntry, setModalEntry] = useState<Entry | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  useEffect(() => {
    fetchEntries()
    entriesApi.calendar().then(setCalendarEntries)
  }, [])

  async function handleDayClick(cal: CalendarEntry) {
    const full = entries.find((e) => e.id === cal.id)
    if (full) setModalEntry(full)
    else {
      const fetched = await entriesApi.get(cal.id)
      setModalEntry(fetched)
    }
  }

  async function handleDelete(id: string) {
    await deleteEntry(id)
    setDeleteTarget(null)
    entriesApi.calendar().then(setCalendarEntries)
  }

  return (
    <div>
      <h1 style={{
        fontFamily: 'var(--font-sans)',
        fontWeight: 400,
        fontSize: 24,
        color: 'var(--color-text-secondary)',
        marginBottom: 'var(--spacing-lg)',
      }}>
        History
      </h1>

      {error && <ErrorBanner message={error} />}

      <section style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--spacing-lg)',
        marginBottom: 'var(--spacing-xl)',
      }}>
        <CalendarView entries={calendarEntries} onDayClick={handleDayClick} />
      </section>

      {isLoading && <LoadingSpinner />}

      <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
        {entries.map((entry) => (
          <EntryCard
            key={entry.id}
            entry={entry}
            onEdit={() => navigate(`/new?edit=${entry.id}`)}
            onDelete={() => setDeleteTarget(entry.id)}
          />
        ))}
        {!isLoading && entries.length === 0 && (
          <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: 'var(--spacing-xl)' }}>
            No entries yet. Start writing!
          </p>
        )}
      </section>

      {modalEntry && (
        <EntryModal entry={modalEntry} onClose={() => setModalEntry(null)} />
      )}

      {deleteTarget && (
        <ConfirmDialog
          message="Delete this entry? This cannot be undone."
          onConfirm={() => handleDelete(deleteTarget)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
