export const MOOD_EMOJIS = [
  { key: 'Happy',     symbol: '😊' },
  { key: 'Calm',      symbol: '😌' },
  { key: 'Anxious',   symbol: '😰' },
  { key: 'Sad',       symbol: '😢' },
  { key: 'Angry',     symbol: '😠' },
  { key: 'Energised', symbol: '⚡' },
  { key: 'Numb',      symbol: '😶' },
  { key: 'Grateful',  symbol: '🙏' },
] as const

export type MoodEmojiKey = typeof MOOD_EMOJIS[number]['key']

export interface Entry {
  id: string
  created_at: string
  updated_at: string
  entry_date: string
  text: string
  emoji: string | null
  star_rating: number | null
  ai_mood_label: string | null
  ai_insight: string | null
  divergence_flag: boolean
  divergence_note: string | null
}

export interface CalendarEntry {
  id: string
  entry_date: string
  emoji: string | null
}

export interface TrendPoint {
  entry_date: string
  star_rating: number | null
  ai_mood_label: string | null
}

export interface TrendsResponse {
  range: string
  data: TrendPoint[]
}

export interface Digest {
  id: string
  created_at: string
  digest_type: string
  period_start: string
  period_end: string
  narrative: string | null
  three_words: string | null
  pattern_obs: string | null
  best_moment: string | null
  observation: string | null
  strength: string | null
  nudge: string | null
}

export interface TriggerInsight {
  id: string
  created_at: string
  insight_type: string
  insight_text: string
  computed_at: string
}

export interface TriggerInsightsBundle {
  high: TriggerInsight | null
  low: TriggerInsight | null
  entry_count: number
}

export interface CreateEntryPayload {
  text: string
  emoji?: string | null
  star_rating?: number | null
  entry_date?: string | null
}

export interface UpdateEntryPayload {
  text?: string
  emoji?: string | null
  star_rating?: number | null
}
