import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import JournalTextArea from '../components/entry/JournalTextArea'
import EmojiPicker from '../components/entry/EmojiPicker'
import StarRating from '../components/entry/StarRating'
import ErrorBanner from '../components/common/ErrorBanner'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { useEntriesStore } from '../store/entriesSlice'
import type { MoodEmojiKey } from '../types'

export default function NewEntryPage() {
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('edit')
  const navigate = useNavigate()

  const { entries, createEntry, updateEntry, isLoading, error } = useEntriesStore()

  const [text, setText] = useState('')
  const [emoji, setEmoji] = useState<MoodEmojiKey | null>(null)
  const [stars, setStars] = useState<number | null>(null)

  // Pre-fill if editing
  useEffect(() => {
    if (editId) {
      const existing = entries.find((e) => e.id === editId)
      if (existing) {
        setText(existing.text)
        setEmoji((existing.emoji as MoodEmojiKey) ?? null)
        setStars(existing.star_rating)
      }
    }
  }, [editId, entries])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return

    if (editId) {
      await updateEntry(editId, { text, emoji, star_rating: stars })
      navigate('/history')
    } else {
      const entry = await createEntry({ text, emoji, star_rating: stars })
      navigate(`/insight/${entry.id}`)
    }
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
        {editId ? 'Edit entry' : new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
      </h1>

      {error && <ErrorBanner message={error} />}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
        <JournalTextArea value={text} onChange={setText} />

        <EmojiPicker value={emoji} onChange={setEmoji} />

        <StarRating value={stars} onChange={setStars} />

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            disabled={isLoading || !text.trim()}
            style={{
              padding: '12px 32px',
              borderRadius: 'var(--radius-pill)',
              border: 'none',
              background: isLoading || !text.trim() ? 'var(--color-border)' : 'var(--color-accent)',
              color: isLoading || !text.trim() ? 'var(--color-text-muted)' : '#fff',
              fontSize: 15,
              fontFamily: 'var(--font-ui)',
              cursor: isLoading || !text.trim() ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s',
            }}
          >
            {isLoading ? 'Saving…' : editId ? 'Save changes' : 'Save & reflect'}
          </button>
        </div>
      </form>

      {isLoading && <LoadingSpinner label="Analysing your entry…" />}
    </div>
  )
}
