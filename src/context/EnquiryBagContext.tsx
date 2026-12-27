import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'ruha_enquiry_bag_v1';
const DEFAULT_MAX_QTY = 20;

export interface CartEntry {
  key: string;
  id: string;
  size?: string;
  quantity: number;
}

/** @deprecated Alias kept for backward compatibility with existing components. */
export type EnquiryBagEntry = CartEntry;

function makeLineKey(productId: string, size?: string): string {
  return `${productId}::${size ? size.trim() : '__default__'}`;
}

function clampQty(qty: number, maxQty?: number): number {
  const cap = typeof maxQty === 'number' && maxQty > 0 ? Math.min(maxQty, 99) : DEFAULT_MAX_QTY;
  if (!Number.isFinite(qty) || qty < 1) return 1;
  return Math.min(Math.floor(qty), cap);
}

interface CartContextValue {
  items: CartEntry[];
  /** Total unit count across all cart lines. */
  count: number;
  lineCount: number;
  isInBag: (productId: string, size?: string) => boolean;
  toggleBagItem: (productId: string, size?: string) => void;
  addBagItem: (productId: string, size?: string, quantity?: number, maxStock?: number) => void;
  updateQuantity: (lineKeyOrProductId: string, quantity: number, maxStock?: number) => void;
  removeBagItem: (lineKeyOrProductId: string) => void;
  clearBag: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const EnquiryBagContext = createContext<CartContextValue | null>(null);

function loadInitialBag(): CartEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const migrated: CartEntry[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string') continue;
      const size = typeof entry.size === 'string' && entry.size.trim() ? entry.size.trim() : undefined;
      const key = typeof entry.key === 'string' && entry.key.trim() ? entry.key : makeLineKey(entry.id, size);
      const quantity = clampQty(typeof entry.quantity === 'number' ? entry.quantity : 1);
      const existing = migrated.find((m) => m.key === key);
      if (existing) {
        existing.quantity = clampQty(existing.quantity + quantity);
      } else {
        migrated.push({ key, id: entry.id, size, quantity });
      }
    }
    return migrated;
  } catch {
    return [];
  }
}

export function EnquiryBagProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartEntry[]>(loadInitialBag);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }, [items]);

  const isInBag = useCallback(
    (productId: string, size?: string) => {
      if (size !== undefined) {
        return items.some((entry) => entry.key === makeLineKey(productId, size));
      }
      return items.some((entry) => entry.id === productId);
    },
    [items],
  );

  const addBagItem = useCallback(
    (productId: string, size?: string, quantity = 1, maxStock?: number) => {
      const normalizedSize = size && size.trim() ? size.trim() : undefined;
      const key = makeLineKey(productId, normalizedSize);
      setItems((prev) => {
        const existing = prev.find((e) => e.key === key);
        if (existing) {
          return prev.map((e) =>
            e.key === key
              ? { ...e, quantity: clampQty(e.quantity + Math.max(1, quantity), maxStock) }
              : e,
          );
        }
        return [...prev, { key, id: productId, size: normalizedSize, quantity: clampQty(quantity, maxStock) }];
      });
    },
    [],
  );

  const updateQuantity = useCallback(
    (lineKeyOrProductId: string, quantity: number, maxStock?: number) => {
      setItems((prev) =>
        prev.map((e) =>
          e.key === lineKeyOrProductId || e.id === lineKeyOrProductId
            ? { ...e, quantity: clampQty(quantity, maxStock) }
            : e,
        ),
      );
    },
    [],
  );

  const removeBagItem = useCallback((lineKeyOrProductId: string) => {
    setItems((prev) =>
      prev.filter((e) => e.key !== lineKeyOrProductId && e.id !== lineKeyOrProductId),
    );
  }, []);

  const toggleBagItem = useCallback((productId: string, size?: string) => {
    const normalizedSize = size && size.trim() ? size.trim() : undefined;
    const key = makeLineKey(productId, normalizedSize);
    setItems((prev) => {
      if (prev.some((e) => e.key === key || (size === undefined && e.id === productId))) {
        return prev.filter((e) => e.key !== key && !(size === undefined && e.id === productId));
      }
      return [...prev, { key, id: productId, size: normalizedSize, quantity: 1 }];
    });
  }, []);

  const clearBag = useCallback(() => setItems([]), []);

  const count = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count,
      lineCount: items.length,
      isInBag,
      toggleBagItem,
      addBagItem,
      updateQuantity,
      removeBagItem,
      clearBag,
      drawerOpen,
      setDrawerOpen,
    }),
    [items, count, isInBag, toggleBagItem, addBagItem, updateQuantity, removeBagItem, clearBag, drawerOpen],
  );

  return <EnquiryBagContext.Provider value={value}>{children}</EnquiryBagContext.Provider>;
}

export function useEnquiryBag(): CartContextValue {
  const ctx = useContext(EnquiryBagContext);
  if (!ctx) {
    throw new Error('useEnquiryBag must be used inside EnquiryBagProvider');
  }
  return ctx;
}

/** Alias for cart-oriented components (`Add to Cart`, `CheckoutPage`). */
export const useCart = useEnquiryBag;
