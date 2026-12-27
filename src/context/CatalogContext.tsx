import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CREATIONS, type CreationItem } from '../data/catalog';
import {
  fetchPublishedSupabaseProducts,
  isSupabaseStorefrontConfigured,
} from '../lib/supabaseCatalog';

export type CatalogSource = 'supabase' | 'local_preview';

interface CatalogContextValue {
  items: CreationItem[];
  source: CatalogSource;
  loading: boolean;
  supabaseConfigured: boolean;
  findById: (id: string) => CreationItem | undefined;
  findBySlug: (slug: string | undefined) => CreationItem | undefined;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const supabaseConfigured = isSupabaseStorefrontConfigured();
  const [items, setItems] = useState<CreationItem[]>(CREATIONS);
  const [source, setSource] = useState<CatalogSource>('local_preview');
  const [loading, setLoading] = useState<boolean>(supabaseConfigured);

  useEffect(() => {
    if (!supabaseConfigured) return;
    let active = true;
    fetchPublishedSupabaseProducts().then((remote) => {
      if (!active) return;
      if (remote && remote.length > 0) {
        setItems(remote);
        setSource('supabase');
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [supabaseConfigured]);

  const value = useMemo<CatalogContextValue>(
    () => ({
      items,
      source,
      loading,
      supabaseConfigured,
      findById: (id: string) => items.find((item) => item.id === id),
      findBySlug: (slug: string | undefined) =>
        slug ? items.find((item) => item.slug === slug) : undefined,
    }),
    [items, source, loading, supabaseConfigured],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used inside CatalogProvider');
  }
  return ctx;
}
