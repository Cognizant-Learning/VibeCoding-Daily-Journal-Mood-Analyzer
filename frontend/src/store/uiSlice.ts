import { create } from 'zustand'
import type { Entry } from '../types'

interface UIState {
  entryModalEntry: Entry | null
  isEntryModalOpen: boolean
  openEntryModal: (entry: Entry) => void
  closeEntryModal: () => void
}

export const useUIStore = create<UIState>((set) => ({
  entryModalEntry: null,
  isEntryModalOpen: false,
  openEntryModal: (entry) => set({ entryModalEntry: entry, isEntryModalOpen: true }),
  closeEntryModal: () => set({ entryModalEntry: null, isEntryModalOpen: false }),
}))
