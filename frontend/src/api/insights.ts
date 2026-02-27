import client from './client'
import type { Digest, TriggerInsightsBundle } from '../types'

export const insightsApi = {
  generateWeekly: () =>
    client.post<Digest>('/api/insights/weekly').then((r) => r.data),

  getWeekly: () =>
    client.get<Digest | null>('/api/insights/weekly').then((r) => r.data),

  generateMonthly: () =>
    client.post<Digest>('/api/insights/monthly').then((r) => r.data),

  getMonthly: () =>
    client.get<Digest | null>('/api/insights/monthly').then((r) => r.data),

  computeTriggers: () =>
    client.post<TriggerInsightsBundle>('/api/insights/triggers').then((r) => r.data),

  getTriggers: () =>
    client.get<TriggerInsightsBundle>('/api/insights/triggers').then((r) => r.data),
}
