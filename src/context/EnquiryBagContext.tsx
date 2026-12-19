import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'ruha_enquiry_bag_v1';

export interface EnquiryBagEntry {
  id: string;
  size?: string;
}

interface EnquiryBagContextValue {
  items: EnquiryBagEntry[];
  count: number;
  isInBag: (productId: string) => boolean;
  toggleBagItem: (productId: string, size?: string) => void;
  addBagItem: (productId: string, size?: string) => void;
  removeBagItem: (productId: string) => void;
  clearBag: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const EnquiryBagContext = createContext<EnquiryBagContextValue | null>(null);

function loadInitialBag(): EnquiryBagEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is EnquiryBagEntry =>
        Boolean(entry) && typeof entry === 'object' && typeof entry.id === 'string',
    );
  } catch {
    return [];
  }
}

export function EnquiryBagProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<EnquiryBagEntry[]>(loadInitialBag);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }, [items]);

  const isInBag = useCallback(
    (productId: string) => items.some((entry) => entry.id === productId),
    [items],
  );

  const addBagItem = useCallback((productId: string, size?: string) => {
    setItems((prev) => {
      const existing = prev.find((e) => e.id === productId);
      if (existing) {
        return size ? prev.map((e) => (e.id === productId ? { ...e, size } : e)) : prev;
      }
      return [...prev, { id: productId, size }];
    });
  }, []);

  const removeBagItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((e) => e.id !== productId));
  }, []);

  const toggleBagItem = useCallback((productId: string, size?: string) => {
    setItems((prev) => {
      if (prev.some((e) => e.id === productId)) {
        return prev.filter((e) => e.id !== productId);
      }
      return [...prev, { id: productId, size }];
    });
  }, []);

  const clearBag = useCallback(() => setItems([]), []);

  const value = useMemo<EnquiryBagContextValue>(
    () => ({
      items,
      count: items.length,
      isInBag,
      toggleBagItem,
      addBagItem,
      removeBagItem,
      clearBag,
      drawerOpen,
      setDrawerOpen,
    }),
    [items, isInBag, toggleBagItem, addBagItem, removeBagItem, clearBag, drawerOpen],
  );

  return <EnquiryBagContext.Provider value={value}>{children}</EnquiryBagContext.Provider>;
}

export function useEnquiryBag(): EnquiryBagContextValue {
  const ctx = useContext(EnquiryBagContext);
  if (!ctx) {
    throw new Error('useEnquiryBag must be used inside EnquiryBagProvider');
  }
  return ctx;
}
