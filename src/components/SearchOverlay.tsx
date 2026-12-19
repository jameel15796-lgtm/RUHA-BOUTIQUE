import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { CREATIONS, OCCASIONS } from '../data/catalog';
import { EASE_SILK } from '../motion/principles';

const QUICK_SEARCHES = ['Ivory', 'Lehenga', 'Saree', 'Jhumkas', 'Bridal', 'Everyday', 'Clutch', 'Kurta'];

export function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 80);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CREATIONS.filter((c) => c.featured).slice(0, 4);
    return CREATIONS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.collection.toLowerCase().includes(q) ||
        item.subcategory.toLowerCase().includes(q) ||
        item.colorSummary.toLowerCase().includes(q) ||
        item.occasions.some((o) => o.includes(q)),
    ).slice(0, 8);
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search RUHA BOUTIQUE"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="search-overlay-backdrop"
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_SILK }}
            className="search-overlay-panel"
          >
            <div className="container" style={{ paddingBlock: '1.5rem 2.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--espresso)', paddingBottom: '0.6rem' }}>
                <Search size={19} strokeWidth={1.5} style={{ color: 'var(--umber)', flexShrink: 0 }} />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search suits, lehengas, sarees, jhumkas, bridal, or code..."
                  aria-label="Search products across all departments"
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    fontSize: 'clamp(1rem, 0.9rem + 0.4vw, 1.25rem)',
                    fontFamily: 'var(--font-serif)',
                    color: 'var(--espresso)',
                    outline: 'none',
                  }}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search query"
                    style={{ padding: '0.25rem', color: 'var(--umber)' }}
                  >
                    <X size={16} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  style={{ width: 38, height: 38, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>

              {/* Popular / Quick Suggestions */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
                <span className="caption-meta" style={{ fontSize: '0.62rem', marginRight: '0.35rem' }}>
                  Explore:
                </span>
                {QUICK_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="filter-chip"
                    onClick={() => setQuery(term)}
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Results */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                  <p className="caption-meta" style={{ fontSize: '0.66rem' }}>
                    {query.trim() ? `${results.length} matching results` : 'Featured Across Departments'}
                  </p>
                  {query.trim() && (
                    <Link
                      to={`/collections?q=${encodeURIComponent(query.trim())}`}
                      onClick={onClose}
                      className="btn-text"
                      style={{ minHeight: 32, fontSize: '0.66rem' }}
                    >
                      <span>View All Results</span>
                      <ArrowRight size={13} strokeWidth={1.5} />
                    </Link>
                  )}
                </div>

                {results.length === 0 ? (
                  <div style={{ paddingBlock: '2rem', textAlign: 'center', color: 'var(--umber)', fontSize: 'var(--text-sm)' }}>
                    No items matched &ldquo;{query}&rdquo;. Try browsing by occasion below.
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.45rem', marginTop: '0.9rem' }}>
                      {OCCASIONS.slice(0, 5).map((occ) => (
                        <Link
                          key={occ.slug}
                          to={`/collections?occasion=${occ.slug}`}
                          onClick={onClose}
                          className="filter-chip"
                        >
                          {occ.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="search-results-grid">
                    {results.map((item) => (
                      <Link
                        key={item.id}
                        to={`/product/${item.slug}`}
                        onClick={onClose}
                        className="touch-zoom-trigger"
                        style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}
                      >
                        <div className="frame-3-4 touch-zoom-frame">
                          <img
                            src={item.images[0].src}
                            alt={item.images[0].alt}
                            className="frame-cover-img touch-zoom-img"
                          />
                        </div>
                        <span className="caption-meta" style={{ fontSize: '0.58rem', color: 'var(--champagne)' }}>
                          {item.department}
                        </span>
                        <span className="product-card__title" style={{ fontSize: '0.92rem' }}>
                          {item.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
