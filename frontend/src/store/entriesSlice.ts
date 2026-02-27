import { create } from 'zustand'
import { entriesApi } from '../api/entries'
import type { CreateEntryPayload, Entry, UpdateEntryPayload } from '../types'

interface EntriesState {
  entries: Entry[]
  selectedEntry: Entry | null
  isLoading: boolean
  error: string | null
  fetchEntries: () => Promise<void>
  createEntry: (payload: CreateEntryPayload) => Promise<Entry>
  updateEntry: (id: string, payload: UpdateEntryPayload) => Promise<void>
  deleteEntry: (id: string) => Promise<void>
  setSelectedEntry: (entry: Entry | null) => void
}

export const useEntriesStore = create<EntriesState>((set, get) => ({
  entries: [],
  selectedEntry: null,
  isLoading: false,
  error: null,

  fetchEntries: async () => {
    set({ isLoading: true, error: null })
    try {
      const entries = await entriesApi.list()
      set({ entries, isLoading: false })
    } catch {
      set({ error: 'Failed to load entries', isLoading: false })
    }
  },

  createEntry: async (payload) => {
    set({ isLoading: true, error: null })
    try {
      const entry = await entriesApi.create(payload)
      set((state) => ({
        entries: [entry, ...state.entries],
        selectedEntry: entry,
        isLoading: false,
      }))
      return entry
    } catch {
      set({ error: 'Failed to save entry', isLoading: false })
      throw new Error('Failed to save entry')
    }
  },

  updateEntry: async (id, payload) => {
    const updated = await entriesApi.update(id, payload)
    set((state) => ({
      entries: state.entries.map((e) => (e.id === id ? updated : e)),
      selectedEntry: state.selectedEntry?.id === id ? updated : state.selectedEntry,
    }))
  },

  deleteEntry: async (id) => {
    await entriesApi.delete(id)
    set((state) => ({
      entries: state.entries.filter((e) => e.id !== id),
      selectedEntry: state.selectedEntry?.id === id ? null : state.selectedEntry,
    }))
  },

  setSelectedEntry: (entry) => set({ selectedEntry: entry }),
}))
