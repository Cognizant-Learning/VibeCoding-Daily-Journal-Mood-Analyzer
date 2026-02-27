import { useEffect, useState } from 'react'
import StarTrendChart from '../components/dashboard/StarTrendChart'
import EmojiBreakdown from '../components/dashboard/EmojiBreakdown'
import MoodCurve from '../components/dashboard/MoodCurve'
import WeeklyDigestCard from '../components/insight/WeeklyDigestCard'
import MonthlyReflectionCard from '../components/insight/MonthlyReflectionCard'
import TriggerInsightCard from '../components/insight/TriggerInsightCard'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorBanner from '../components/common/ErrorBanner'
import { entriesApi } from '../api/entries'
import { insightsApi } from '../api/insights'
import { useEntriesStore } from '../store/entriesSlice'
import type { Digest, TrendPoint, TriggerInsightsBundle } from '../types'

const btnStyle = (loading: boolean): React.CSSProperties => ({
  padding: '8px 20px',
  borderRadius: 'var(--radius-pill)',
  border: '1px solid var(--color-border)',
  background: 'transparent',
  color: loading ? 'var(--color-text-muted)' : 'var(--color-accent)',
  fontSize: 13,
  cursor: loading ? 'not-allowed' : 'pointer',
})

export default function DashboardPage() {
  const { entries, fetchEntries } = useEntriesStore()
  const [trends7, setTrends7] = useState<TrendPoint[]>([])
  const [trends30, setTrends30] = useState<TrendPoint[]>([])
  const [weeklyDigest, setWeeklyDigest] = useState<Digest | null>(null)
  const [monthlyDigest, setMonthlyDigest] = useState<Digest | null>(null)
  const [triggers, setTriggers] = useState<TriggerInsightsBundle | null>(null)
  const [genLoading, setGenLoading] = useState<string | null>(null)
  const [genError, setGenError] = useState<string | null>(null)

  useEffect(() => {
    fetchEntries()
    entriesApi.trends('7d').then((r) => setTrends7(r.data))
    entriesApi.trends('30d').then((r) => setTrends30(r.data))
    insightsApi.getWeekly().then(setWeeklyDigest).catch(() => null)
    insightsApi.getMonthly().then(setMonthlyDigest).catch(() => null)
    insightsApi.getTriggers().then(setTriggers).catch(() => null)
  }, [])

  async function generateWeekly() {
    setGenLoading('weekly')
    setGenError(null)
    try {
      const digest = await insightsApi.generateWeekly()
      setWeeklyDigest(digest)
    } catch {
      setGenError('Could not generate weekly digest — need at least 1 entry.')
    } finally {
      setGenLoading(null)
    }
  }

  async function generateMonthly() {
    setGenLoading('monthly')
    setGenError(null)
    try {
      const digest = await insightsApi.generateMonthly()
      setMonthlyDigest(digest)
    } catch {
      setGenError('Could not generate monthly reflection — need entries this month.')
    } finally {
      setGenLoading(null)
    }
  }

  async function computeTriggers() {
    setGenLoading('triggers')
    setGenError(null)
    try {
      const result = await insightsApi.computeTriggers()
      setTriggers(result)
    } catch {
      setGenError('Need at least 7 entries to compute trigger insights.')
    } finally {
      setGenLoading(null)
    }
  }

  const sectionStyle: React.CSSProperties = {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--spacing-lg)',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
      <h1 style={{
        fontFamily: 'var(--font-sans)',
        fontWeight: 400,
        fontSize: 24,
        color: 'var(--color-text-secondary)',
      }}>
        Trends
      </h1>

      {genError && <ErrorBanner message={genError} />}

      <div style={sectionStyle}>
        <StarTrendChart data={trends7} label="Star rating — last 7 days" />
      </div>

      <div style={sectionStyle}>
        <StarTrendChart data={trends30} label="Star rating — last 30 days" />
      </div>

      <div style={sectionStyle}>
        <EmojiBreakdown entries={entries} />
      </div>

      <div style={sectionStyle}>
        <MoodCurve data={trends30} />
      </div>

      {/* Weekly Digest */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--spacing-sm)' }}>
          <span style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>Weekly digest</span>
          <button
            onClick={generateWeekly}
            disabled={genLoading === 'weekly'}
            style={btnStyle(genLoading === 'weekly')}
          >
            {genLoading === 'weekly' ? 'Generating…' : weeklyDigest ? 'Regenerate' : 'Generate'}
          </button>
        </div>
        {genLoading === 'weekly' && <LoadingSpinner label="Writing your weekly digest…" />}
        {weeklyDigest && <WeeklyDigestCard digest={weeklyDigest} />}
      </div>

      {/* Trigger Insights */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--spacing-sm)' }}>
          <span style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>
            Trigger insights {entries.length < 7 ? `(${7 - entries.length} more entries needed)` : ''}
          </span>
          <button
            onClick={computeTriggers}
            disabled={genLoading === 'triggers' || entries.length < 7}
            style={btnStyle(genLoading === 'triggers' || entries.length < 7)}
          >
            {genLoading === 'triggers' ? 'Computing…' : triggers ? 'Recompute' : 'Compute'}
          </button>
        </div>
        {genLoading === 'triggers' && <LoadingSpinner label="Finding patterns…" />}
        {triggers && <TriggerInsightCard bundle={triggers} />}
      </div>

      {/* Monthly Reflection */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--spacing-sm)' }}>
          <span style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>Monthly reflection</span>
          <button
            onClick={generateMonthly}
            disabled={genLoading === 'monthly'}
            style={btnStyle(genLoading === 'monthly')}
          >
            {genLoading === 'monthly' ? 'Generating…' : monthlyDigest ? 'Regenerate' : 'Generate'}
          </button>
        </div>
        {genLoading === 'monthly' && <LoadingSpinner label="Writing your monthly reflection…" />}
        {monthlyDigest && <MonthlyReflectionCard digest={monthlyDigest} />}
      </div>
    </div>
  )
}
