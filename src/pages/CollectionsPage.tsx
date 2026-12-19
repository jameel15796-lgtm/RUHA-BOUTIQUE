import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, Search } from 'lucide-react';
import { COLLECTIONS, CollectionSlug, CREATIONS } from '../data/catalog';
import {
  buildWhatsAppCollectionMessage,
  getAbsoluteCurrentUrl,
} from '../config/whatsapp';
import { EASE_SILK, SPRING_SNAPPY, SQUASH_STRETCH_TAP } from '../motion/principles';
import {
  CraftButton,
  EditorialLineReveal,
  PageTransition,
  StageReveal,
} from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';
import { WhatsAppEnquiryButton } from '../components/WhatsAppEnquiryButton';

type FilterValue = 'all' | CollectionSlug;
type SortValue = 'featured' | 'code' | 'name-asc' | 'collection';

const COUNTS = {
  all: CREATIONS.length,
  suits: CREATIONS.filter((c) => c.collection === 'suits').length,
  lehengas: CREATIONS.filter((c) => c.collection === 'lehengas').length,
  sarees: CREATIONS.filter((c) => c.collection === 'sarees').length,
};

const FILTER_TABS: Array<{ value: FilterValue; label: string }> = [
  { value: 'all', label: `All (${COUNTS.all})` },
  { value: 'suits', label: `Suits (${COUNTS.suits})` },
  { value: 'lehengas', label: `Lehengas (${COUNTS.lehengas})` },
  { value: 'sarees', label: `Sarees (${COUNTS.sarees})` },
];

const INITIAL_VISIBLE = 12;

export function CollectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category');
  const activeFilter: FilterValue =
    initialCategory === 'suits' || initialCategory === 'lehengas' || initialCategory === 'sarees'
      ? initialCategory
      : 'all';

  const [sortBy, setSortBy] = useState<SortValue>('featured');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  useEffect(() => {
    const label =
      activeFilter === 'all'
        ? 'Collections'
        : COLLECTIONS.find((c) => c.slug === activeFilter)?.title || 'Collections';
    document.title = `${label} — RUHA BOUTIQUE`;
    setVisibleCount(INITIAL_VISIBLE);
  }, [activeFilter]);

  function selectFilter(value: FilterValue) {
    if (value === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: value });
    }
  }

  const activeCollectionMeta = useMemo(
    () => COLLECTIONS.find((c) => c.slug === activeFilter) || null,
    [activeFilter],
  );

  const filteredCreations = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const base = CREATIONS.filter((item) => {
      const matchesCat = activeFilter === 'all' || item.collection === activeFilter;
      if (!matchesCat) return false;
      if (!normalizedQuery) return true;
      return (
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.referenceCode.toLowerCase().includes(normalizedQuery) ||
        item.colorSummary.toLowerCase().includes(normalizedQuery) ||
        item.collection.toLowerCase().includes(normalizedQuery)
      );
    });

    if (sortBy === 'name-asc') {
      return [...base].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'code') {
      return [...base].sort((a, b) => a.referenceCode.localeCompare(b.referenceCode));
    }
    if (sortBy === 'collection') {
      return [...base].sort((a, b) => a.collection.localeCompare(b.collection));
    }
    return [...base].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [activeFilter, query, sortBy]);

  const displayedCreations = filteredCreations.slice(0, visibleCount);
  const hasMore = visibleCount < filteredCreations.length;
  const activeLabel = activeCollectionMeta ? activeCollectionMeta.title : 'All Collections';

  return (
    <PageTransition>
      {/* Compact Header — products appear immediately near the fold */}
      <section
        className="surface-cream"
        style={{
          paddingBlock: 'clamp(1.35rem, 2.8vw, 2.25rem)',
          borderBottom: '1px solid var(--cream-deep)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1rem 2rem',
          }}
        >
          <div style={{ maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <StageReveal immediate>
              <p className="eyebrow eyebrow--dark">
                {activeCollectionMeta ? activeCollectionMeta.eyebrow : 'Occasion Wear Archive'}
              </p>
            </StageReveal>
            <EditorialLineReveal immediate>
              <h1 className="heading-xl">{activeLabel}</h1>
            </EditorialLineReveal>
            <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
              {activeCollectionMeta
                ? activeCollectionMeta.shortDescription
                : '10 Suits · 10 Lehengas · 10 Sarees — select any card for details or direct WhatsApp enquiry.'}
            </p>
          </div>

          <WhatsAppEnquiryButton
            message={buildWhatsAppCollectionMessage(activeLabel, getAbsoluteCurrentUrl())}
            label={`Ask on WhatsApp`}
            variant="whatsapp"
            subjectTitle={`${activeLabel} Collection`}
          />
        </div>
      </section>

      {/* Filter, Search, Sort Controls + 2-col Mobile / 3-col Tablet / 4-col Desktop Product Grid */}
      <section className="section-compact surface-ivory" aria-label="Collection creations">
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.9rem',
              paddingBottom: '1rem',
              marginBottom: '1.5rem',
              borderBottom: '1px solid var(--cream-deep)',
            }}
          >
            {/* Category Tabs */}
            <div role="tablist" aria-label="Filter by collection" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem 1.35rem' }}>
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab.value;
                return (
                  <motion.button
                    key={tab.value}
                    type="button"
                    role="tab"
                    className="collection-tab"
                    aria-selected={isActive}
                    onClick={() => selectFilter(tab.value)}
                    whileTap={SQUASH_STRETCH_TAP}
                    style={{
                      position: 'relative',
                      minHeight: 40,
                      paddingBlock: '0.35rem',
                      fontSize: 'var(--text-xs)',
                      fontWeight: isActive ? 600 : 400,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: isActive ? 'var(--espresso)' : 'var(--umber)',
                    }}
                  >
                    {tab.label}
                    {isActive && (
                      <motion.span
                        layoutId="collection-filter-underline"
                        transition={SPRING_SNAPPY}
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 0,
                          height: '2px',
                          backgroundColor: 'var(--wine)',
                        }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Search, Count & Sort Row */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
              <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 320 }}>
                <Search
                  size={14}
                  strokeWidth={1.5}
                  style={{
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--umber-light)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleCount(INITIAL_VISIBLE);
                  }}
                  aria-label="Search collections by name, code, or colour"
                  placeholder="Search name or code (RB-ST-01)..."
                  style={{
                    width: '100%',
                    minHeight: 38,
                    padding: '0.4rem 0.75rem 0.4rem 2.15rem',
                    border: '1px solid var(--stone)',
                    backgroundColor: 'var(--ivory-elevated)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--espresso)',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.9rem' }}>
                <span className="caption-meta" style={{ fontSize: '0.68rem' }}>
                  {displayedCreations.length} of {filteredCreations.length}
                </span>
                <label
                  htmlFor="collection-sort"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.68rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--umber)',
                  }}
                >
                  <span>Sort</span>
                  <select
                    id="collection-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortValue)}
                    style={{
                      minHeight: 38,
                      padding: '0.25rem 0.55rem',
                      border: '1px solid var(--stone)',
                      backgroundColor: 'var(--ivory-elevated)',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--espresso)',
                    }}
                  >
                    <option value="featured">Curated</option>
                    <option value="code">Code</option>
                    <option value="name-asc">Name (A–Z)</option>
                    <option value="collection">Category</option>
                  </select>
                </label>
              </div>
            </div>
          </div>

          {displayedCreations.length === 0 ? (
            <div style={{ paddingBlock: '3rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.9rem', alignItems: 'center' }}>
              <p className="heading-md">No matching previews found</p>
              <CraftButton
                type="button"
                variant="outline"
                onClick={() => {
                  setQuery('');
                  selectFilter('all');
                }}
              >
                Reset Filters
              </CraftButton>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeFilter}-${sortBy}-${query}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: EASE_SILK }}
                className="grid-products"
              >
                {displayedCreations.map((item, idx) => (
                  <ProductCard key={item.id} item={item} index={idx} animateOnMount />
                ))}
              </motion.div>
            </AnimatePresence>
          )}

          {hasMore && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: '2.25rem' }}>
              <CraftButton
                type="button"
                variant="outline"
                onClick={() => setVisibleCount((prev) => prev + 12)}
              >
                Show More ({filteredCreations.length - visibleCount})
              </CraftButton>
              <CraftButton
                type="button"
                variant="primary"
                onClick={() => setVisibleCount(filteredCreations.length)}
              >
                View All {filteredCreations.length}
              </CraftButton>
            </div>
          )}

          <div
            style={{
              marginTop: '2rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              fontSize: '0.72rem',
              color: 'var(--umber)',
              borderTop: '1px solid var(--cream-deep)',
              paddingTop: '1rem',
            }}
          >
            <Info size={14} strokeWidth={1.5} style={{ flexShrink: 0, color: 'var(--champagne)' }} />
            <span>
              <em>Preview</em>, <em>Reference</em>, and <em>Slot</em> cards use placeholder imagery
              until replaced with authenticated RUHA BOUTIQUE product photography.
            </span>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
