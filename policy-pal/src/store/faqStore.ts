import { create } from 'zustand';
import type { FAQCategory } from '@/types';

interface FAQState {
  selectedCategory: FAQCategory | 'All';
  searchQuery: string;
  setSelectedCategory: (category: FAQCategory | 'All') => void;
  setSearchQuery: (query: string) => void;
}

export const useFAQStore = create<FAQState>((set) => ({
  selectedCategory: 'All',
  searchQuery: '',
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),
}));
