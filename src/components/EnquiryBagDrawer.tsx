import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CREATIONS } from '../data/catalog';
import { useEnquiryBag } from '../context/EnquiryBagContext';
import { getAbsoluteProductUrl, WHATSAPP_CONFIG } from '../config/whatsapp';
import { EASE_SILK } from '../motion/principles';
import { WhatsAppEnquiryButton } from './WhatsAppEnquiryButton';

export function EnquiryBagDrawer() {
  const { items, addBagItem, removeBagItem, clearBag, drawerOpen, setDrawerOpen } = useEnquiryBag();

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [drawerOpen, setDrawerOpen]);

  const resolved = items
    .map((entry) => {
      const product = CREATIONS.find((c) => c.id === entry.id);
      return product ? { product, size: entry.size } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const bagIds = new Set(resolved.map((r) => r.product.id));
  const hasClothing = resolved.some((r) => r.product.department === 'clothing');
  const complementarySuggestions = resolved.length === 0
    ? []
    : CREATIONS.filter((c) => {
        if (bagIds.has(c.id) || !c.featured) return false;
        return hasClothing ? c.department !== 'clothing' : c.department === 'clothing';
      }).slice(0, 2);

  const combinedWhatsAppMessage = [
    `Hello ${WHATSAPP_CONFIG.brandName},`,
    '',
    `I would like to enquire about the following ${resolved.length} selected ${resolved.length === 1 ? 'creation' : 'creations'}:`,
    '',
    ...resolved.map(({ product, size }, idx) => {
      const sizeText = size ? ` (Preferred size: ${size})` : '';
      return `${idx + 1}. ${product.name} [${product.referenceCode}]${sizeText}\n   ${getAbsoluteProductUrl(product.slug)}`;
    }),
    '',
    'Please share availability, exact details, pricing, and ordering guidance.',
    '',
    'Thank you.',
  ].join('\n');

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-bag-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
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
                <ShoppingBag size={18} strokeWidth={1.5} style={{ color: 'var(--espresso)' }} />
                <div>
                  <h2 id="enquiry-bag-title" className="heading-md" style={{ fontSize: 'var(--text-lg)' }}>
                    Enquiry Bag ({resolved.length})
                  </h2>
                  <p className="caption-meta" style={{ fontSize: '0.62rem' }}>
                    Send one combined WhatsApp or boutique enquiry
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close enquiry bag"
                onClick={() => setDrawerOpen(false)}
                style={{ width: 40, height: 40, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <div className="size-drawer__body">
              {resolved.length === 0 ? (
                <div style={{ paddingBlock: '3rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.9rem', alignItems: 'center' }}>
                  <ShoppingBag size={28} strokeWidth={1.2} style={{ color: 'var(--stone)' }} />
                  <p className="heading-sm">Your enquiry bag is empty</p>
                  <p className="prose-body" style={{ fontSize: 'var(--text-xs)', maxWidth: '30ch' }}>
                    Add suits, lehengas, sarees, jewellery, or accessories here to request pricing
                    and availability together in one message. No online payment is collected here.
                  </p>
                  <Link
                    to="/collections"
                    onClick={() => setDrawerOpen(false)}
                    className="btn btn-primary"
                  >
                    Browse Collections
                  </Link>
                </div>
              ) : (
                <>
                  {resolved.map(({ product, size }) => (
                    <div
                      key={product.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '74px 1fr',
                        gap: '0.85rem',
                        paddingBottom: '1rem',
                        borderBottom: '1px solid var(--cream-deep)',
                      }}
                    >
                      <Link
                        to={`/product/${product.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="frame-3-4 touch-zoom-frame"
                        style={{ borderRadius: '8px' }}
                      >
                        <img
                          src={product.images[0].src}
                          alt={product.images[0].alt}
                          className="frame-cover-img touch-zoom-img"
                        />
                      </Link>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'flex-start' }}>
                          <Link
                            to={`/product/${product.slug}`}
                            onClick={() => setDrawerOpen(false)}
                            className="heading-sm"
                            style={{ fontSize: '0.96rem', lineHeight: 1.25 }}
                          >
                            {product.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeBagItem(product.id)}
                            aria-label={`Remove ${product.name} from enquiry bag`}
                            style={{ color: 'var(--umber)', padding: '0.15rem', flexShrink: 0 }}
                          >
                            <Trash2 size={14} strokeWidth={1.5} />
                          </button>
                        </div>
                        <span className="caption-meta" style={{ fontSize: '0.6rem', color: 'var(--champagne)' }}>
                          {product.department} · {product.referenceCode}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--umber)' }}>
                          {size ? `Preferred size: ${size} · ` : ''}Price on enquiry
                        </span>
                      </div>
                    </div>
                  ))}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', paddingTop: '0.35rem' }}>
                    <WhatsAppEnquiryButton
                      message={combinedWhatsAppMessage}
                      label={`Enquire on WhatsApp (${resolved.length})`}
                      variant="whatsapp"
                      fullWidth
                      subjectTitle="Combined Enquiry Bag"
                    />
                    <Link
                      to="/contact"
                      onClick={() => setDrawerOpen(false)}
                      className="btn btn-outline"
                      style={{ width: '100%' }}
                    >
                      Open Boutique Enquiry Form
                    </Link>
                    <button
                      type="button"
                      onClick={clearBag}
                      style={{
                        alignSelf: 'center',
                        marginTop: '0.25rem',
                        fontSize: '0.68rem',
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: 'var(--umber)',
                        textDecoration: 'underline',
                      }}
                    >
                      Clear Enquiry Bag
                    </button>
                    <p style={{ fontSize: '0.68rem', color: 'var(--umber-light)', textAlign: 'center', lineHeight: 1.5 }}>
                      This is an enquiry bag for personal consultation — pricing, sizing, and shipping
                      are confirmed directly with you before any order.
                    </p>
                  </div>

                  {complementarySuggestions.length > 0 && (
                    <div
                      aria-label="Complementary styling suggestions"
                      style={{
                        marginTop: '1rem',
                        paddingTop: '1.1rem',
                        borderTop: '1px solid var(--cream-deep)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem',
                      }}
                    >
                      <p
                        className="caption-meta"
                        style={{ fontSize: '0.62rem', color: 'var(--champagne)' }}
                      >
                        Complete the Look
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                        {complementarySuggestions.map((item) => (
                          <div
                            key={item.id}
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '52px 1fr auto',
                              gap: '0.7rem',
                              alignItems: 'center',
                              padding: '0.5rem',
                              backgroundColor: 'var(--cream)',
                              border: '1px solid var(--cream-deep)',
                            }}
                          >
                            <Link
                              to={`/product/${item.slug}`}
                              onClick={() => setDrawerOpen(false)}
                              className="frame-3-4"
                              style={{ width: 52, borderRadius: '6px', overflow: 'hidden' }}
                            >
                              <img
                                src={item.images[0].src}
                                alt={item.images[0].alt}
                                loading="lazy"
                                className="frame-cover-img"
                              />
                            </Link>
                            <div style={{ minWidth: 0 }}>
                              <Link
                                to={`/product/${item.slug}`}
                                onClick={() => setDrawerOpen(false)}
                                style={{
                                  display: 'block',
                                  fontFamily: 'var(--font-serif)',
                                  fontSize: '0.88rem',
                                  lineHeight: 1.25,
                                  color: 'var(--espresso)',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {item.name}
                              </Link>
                              <span
                                className="caption-meta"
                                style={{ fontSize: '0.56rem', color: 'var(--umber)' }}
                              >
                                {item.department} · Price on enquiry
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                addBagItem(
                                  item.id,
                                  item.department === 'clothing' ? 'Medium' : undefined,
                                )
                              }
                              aria-label={`Add ${item.name} to enquiry bag`}
                              className="btn btn-outline"
                              style={{
                                minHeight: 34,
                                padding: '0.3rem 0.65rem',
                                fontSize: '0.6rem',
                                gap: '0.25rem',
                                flexShrink: 0,
                              }}
                            >
                              <Plus size={12} strokeWidth={1.8} />
                              <span>Add</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
