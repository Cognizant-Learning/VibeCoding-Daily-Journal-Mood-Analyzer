import client from './client'
import type {
  CalendarEntry,
  CreateEntryPayload,
  Entry,
  TrendsResponse,
  UpdateEntryPayload,
} from '../types'

export const entriesApi = {
  create: (payload: CreateEntryPayload) =>
    client.post<Entry>('/api/entries', payload).then((r) => r.data),

  list: (limit = 50, offset = 0) =>
    client.get<Entry[]>('/api/entries', { params: { limit, offset } }).then((r) => r.data),

  get: (id: string) =>
    client.get<Entry>(`/api/entries/${id}`).then((r) => r.data),

  update: (id: string, payload: UpdateEntryPayload) =>
    client.patch<Entry>(`/api/entries/${id}`, payload).then((r) => r.data),

  delete: (id: string) =>
    client.delete(`/api/entries/${id}`),

  calendar: () =>
    client.get<CalendarEntry[]>('/api/entries/calendar').then((r) => r.data),

  trends: (range: '7d' | '30d' = '7d') =>
    client.get<TrendsResponse>('/api/entries/trends', { params: { range } }).then((r) => r.data),
}
