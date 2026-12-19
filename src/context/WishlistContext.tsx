import React, { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'ruha_saved_items_v1';

interface WishlistContextValue {
  savedIds: string[];
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
  clearSaved: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const WishlistContext = createContext<WishlistContextValue>({
  savedIds: [],
  isSaved: () => false,
  toggleSaved: () => {},
  clearSaved: () => {},
  drawerOpen: false,
  setDrawerOpen: () => {},
});

/**
 * Local wishlist / saved items store for Guests (persisted in localStorage).
 * Syncs cleanly to Supabase `public.saved_items` once user Auth is connected.
 */
export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }, [savedIds]);

  function isSaved(id: string) {
    return savedIds.includes(id);
  }

  function toggleSaved(id: string) {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function clearSaved() {
    setSavedIds([]);
  }

  return (
    <WishlistContext.Provider
      value={{ savedIds, isSaved, toggleSaved, clearSaved, drawerOpen, setDrawerOpen }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
