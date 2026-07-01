import { create } from 'zustand'

interface UIState {
  selectedCategory: number | null
  searchQuery: string
  showPaymentModal: boolean
  showOrderModal: boolean
  setSelectedCategory: (id: number | null) => void
  setSearchQuery: (q: string) => void
  setShowPaymentModal: (show: boolean) => void
  setShowOrderModal: (show: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  selectedCategory: null,
  searchQuery: '',
  showPaymentModal: false,
  showOrderModal: false,
  setSelectedCategory: (id) => set({ selectedCategory: id }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setShowPaymentModal: (show) => set({ showPaymentModal: show }),
  setShowOrderModal: (show) => set({ showOrderModal: show }),
}))
