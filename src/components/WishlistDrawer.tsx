import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Trash2, X } from 'lucide-react';
import { CREATIONS } from '../data/catalog';
import { useWishlist } from '../context/WishlistContext';
import {
  buildWhatsAppProductMessage,
  getAbsoluteProductUrl,
} from '../config/whatsapp';
import { EASE_SILK } from '../motion/principles';
import { WhatsAppEnquiryButton } from './WhatsAppEnquiryButton';

export function WishlistDrawer() {
  const { savedIds, toggleSaved, clearSaved, drawerOpen, setDrawerOpen } = useWishlist();

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen, setDrawerOpen]);

  const savedItems = savedIds
    .map((id) => CREATIONS.find((c) => c.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="wishlist-drawer-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => setDrawerOpen(false)}
          className="drawer-backdrop"
        >
          <motion.aside
            onClick={(e) => e.stopPropagation()}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: EASE_SILK }}
            className="size-drawer"
          >
            <div className="size-drawer__header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Heart size={18} strokeWidth={1.5} style={{ color: 'var(--wine)' }} />
                <div>
                  <h2 id="wishlist-drawer-title" className="heading-md" style={{ fontSize: 'var(--text-lg)' }}>
                    Saved Pieces ({savedItems.length})
                  </h2>
                  <p className="caption-meta" style={{ fontSize: '0.62rem' }}>
                    Stored locally in this browser
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close saved items"
                onClick={() => setDrawerOpen(false)}
                style={{ width: 40, height: 40, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <div className="size-drawer__body">
              {savedItems.length === 0 ? (
                <div style={{ paddingBlock: '3rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.9rem', alignItems: 'center' }}>
                  <Heart size={28} strokeWidth={1.2} style={{ color: 'var(--stone)' }} />
                  <p className="heading-sm">No saved creations yet</p>
                  <p className="prose-body" style={{ fontSize: 'var(--text-xs)', maxWidth: '28ch' }}>
                    Tap the heart icon on any suit, lehenga, saree, jewellery piece, or accessory to
                    save it here for quick comparison.
                  </p>
                  <Link
                    to="/collections"
                    onClick={() => setDrawerOpen(false)}
                    className="btn btn-primary"
                  >
                    Explore Collections
                  </Link>
                </div>
              ) : (
                <>
                  {savedItems.map((item) => {
                    const waMsg = buildWhatsAppProductMessage({
                      name: item.name,
                      category: item.collection.toString(),
                      url: getAbsoluteProductUrl(item.slug),
                      colorSummary: item.colorSummary,
                    });
                    return (
                      <div
                        key={item.id}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '74px 1fr',
                          gap: '0.85rem',
                          paddingBottom: '1rem',
                          borderBottom: '1px solid var(--cream-deep)',
                        }}
                      >
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="frame-3-4 touch-zoom-frame"
                        >
                          <img
                            src={item.images[0].src}
                            alt={item.images[0].alt}
                            className="frame-cover-img touch-zoom-img"
                          />
                        </Link>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'flex-start' }}>
                            <Link
                              to={`/product/${item.slug}`}
                              onClick={() => setDrawerOpen(false)}
                              className="heading-sm"
                              style={{ fontSize: '0.96rem', lineHeight: 1.25 }}
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleSaved(item.id)}
                              aria-label={`Remove ${item.name} from saved`}
                              style={{ color: 'var(--umber)', padding: '0.15rem', flexShrink: 0 }}
                            >
                              <Trash2 size={14} strokeWidth={1.5} />
                            </button>
                          </div>
                          <span className="caption-meta" style={{ fontSize: '0.62rem', color: 'var(--champagne)' }}>
                            {item.department} · {item.referenceCode}
                          </span>
                          <div style={{ marginTop: 'auto' }}>
                            <WhatsAppEnquiryButton
                              message={waMsg}
                              label="WhatsApp"
                              variant="card"
                              subjectTitle={item.name}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={clearSaved}
                      style={{ fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--umber)', textDecoration: 'underline' }}
                    >
                      Clear All Saved
                    </button>
                    <Link
                      to="/contact"
                      onClick={() => setDrawerOpen(false)}
                      className="btn btn-outline"
                      style={{ minHeight: 38, padding: '0.4rem 1rem' }}
                    >
                      Enquire
                    </Link>
                  </div>
                </>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
