import { useEffect } from 'react';

interface RecentlyViewedItem {
  id: string;
  title: string;
  image: string;
  price: number;
  location: string;
  timestamp: number;
}

const MAX_ITEMS = 10;
const STORAGE_KEY = 'rentease_recently_viewed';

export const useRecentlyViewed = () => {
  const addToRecentlyViewed = (item: Omit<RecentlyViewedItem, 'timestamp'>) => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const items: RecentlyViewedItem[] = stored ? JSON.parse(stored) : [];
      
      // Remove if already exists
      const filtered = items.filter(i => i.id !== item.id);
      
      // Add to beginning with timestamp
      const newItems = [
        { ...item, timestamp: Date.now() },
        ...filtered
      ].slice(0, MAX_ITEMS);
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
    } catch (error) {
      console.error('Error saving to recently viewed:', error);
    }
  };

  const getRecentlyViewed = (): RecentlyViewedItem[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error getting recently viewed:', error);
      return [];
    }
  };

  const clearRecentlyViewed = () => {
    localStorage.removeItem(STORAGE_KEY);
  };

  return {
    addToRecentlyViewed,
    getRecentlyViewed,
    clearRecentlyViewed
  };
};
