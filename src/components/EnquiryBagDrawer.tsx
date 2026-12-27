import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/EnquiryBagContext';
import {
  formatPriceMinor,
  getDisplaySizeLabel,
  resolveProductPrice,
  resolveProductStock,
} from '../lib/commerce';
import { getAbsoluteProductUrl, WHATSAPP_CONFIG } from '../config/whatsapp';
import { EASE_SILK } from '../motion/principles';
import { WhatsAppEnquiryButton } from './WhatsAppEnquiryButton';

export function EnquiryBagDrawer() {
  const navigate = useNavigate();
  const { items: catalogItems, findById } = useCatalog();
  const {
    items,
    count,
    addBagItem,
    updateQuantity,
    removeBagItem,
    clearBag,
    drawerOpen,
    setDrawerOpen,
  } = useCart();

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
      const product = findById(entry.id);
      if (!product) return null;
      const price = resolveProductPrice(product, entry.size);
      const stock = resolveProductStock(product, entry.size);
      const lineTotalMinor =
        price.priceMinor !== null ? price.priceMinor * entry.quantity : null;
      return { entry, product, price, stock, lineTotalMinor };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  // Real subtotal strictly grouped by currency (never treats unpriced items as 0)
  const subtotalsByCurrency = new Map<string, number>();
  let unpricedLines = 0;
  for (const row of resolved) {
    if (row.lineTotalMinor !== null) {
      subtotalsByCurrency.set(
        row.price.currencyCode,
        (subtotalsByCurrency.get(row.price.currencyCode) || 0) + row.lineTotalMinor,
      );
    } else {
      unpricedLines += 1;
    }
  }
  const subtotalEntries = Array.from(subtotalsByCurrency.entries()).map(([code, minor]) => ({
    code,
    formatted: formatPriceMinor(minor, code) || `${code} ${(minor / 100).toFixed(2)}`,
  }));

  const bagIds = new Set(resolved.map((r) => r.product.id));
  const hasClothing = resolved.some((r) => r.product.department === 'clothing');
  const complementarySuggestions =
    resolved.length === 0
      ? []
      : catalogItems
          .filter((c) => {
            if (bagIds.has(c.id) || !c.featured) return false;
            return hasClothing ? c.department !== 'clothing' : c.department === 'clothing';
          })
          .slice(0, 2);

  const combinedWhatsAppMessage = [
    `Hello ${WHATSAPP_CONFIG.brandName},`,
    '',
    `I would like to order / enquire about the following ${count} ${count === 1 ? 'item' : 'items'}:`,
    '',
    ...resolved.map(({ entry, product, price }, idx) => {
      const sizeText = entry.size ? ` · Size: ${getDisplaySizeLabel(entry.size)}` : '';
      const qtyText = ` · Qty: ${entry.quantity}`;
      const priceText = price.formatted ? ` · ${price.formatted}` : ' · Price on enquiry';
      return `${idx + 1}. ${product.name} [${product.referenceCode}]${sizeText}${qtyText}${priceText}\n   ${getAbsoluteProductUrl(product.slug)}`;
    }),
    '',
    ...(subtotalEntries.length > 0
      ? [`Estimated subtotal (priced items): ${subtotalEntries.map((s) => s.formatted).join(' + ')}`, '']
      : []),
    'Please confirm availability, final pricing, tailoring, and shipping details.',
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
                    Shopping Bag ({count})
                  </h2>
                  <p className="caption-meta" style={{ fontSize: '0.62rem' }}>
                    Proceed to checkout or enquire on WhatsApp
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close shopping bag"
                onClick={() => setDrawerOpen(false)}
                style={{ width: 40, height: 40, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <div className="size-drawer__body">
              {resolved.length === 0 ? (
                <div
                  style={{
                    paddingBlock: '3rem',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.9rem',
                    alignItems: 'center',
                  }}
                >
                  <ShoppingBag size={28} strokeWidth={1.2} style={{ color: 'var(--stone)' }} />
                  <p className="heading-sm">Your shopping bag is empty</p>
                  <p className="prose-body" style={{ fontSize: 'var(--text-xs)', maxWidth: '30ch' }}>
                    Add clothing, jewellery, or accessories to review sizes, quantities, pricing,
                    and checkout options in one place.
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
                  {resolved.map(({ entry, product, price, stock, lineTotalMinor }) => {
                    const maxStock =
                      stock.quantity !== null && stock.quantity > 0 ? stock.quantity : undefined;
                    const maxQty = maxStock ? Math.min(maxStock, 99) : 20;
                    const lineTotalFormatted =
                      lineTotalMinor !== null
                        ? formatPriceMinor(lineTotalMinor, price.currencyCode)
                        : null;
                    return (
                      <div
                        key={entry.key}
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
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.32rem', minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'flex-start' }}>
                            <Link
                              to={`/product/${product.slug}`}
                              onClick={() => setDrawerOpen(false)}
                              className="heading-sm"
                              style={{ fontSize: '0.94rem', lineHeight: 1.25 }}
                            >
                              {product.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeBagItem(entry.key)}
                              aria-label={`Remove ${product.name} from bag`}
                              style={{ color: 'var(--umber)', padding: '0.15rem', flexShrink: 0 }}
                            >
                              <Trash2 size={14} strokeWidth={1.5} />
                            </button>
                          </div>

                          <span className="caption-meta" style={{ fontSize: '0.6rem', color: 'var(--champagne)' }}>
                            {product.referenceCode}
                            {entry.size ? ` · Size: ${getDisplaySizeLabel(entry.size)}` : ''}
                          </span>

                          <span
                            style={{
                              fontSize: price.formatted ? '0.82rem' : '0.72rem',
                              fontWeight: price.formatted ? 600 : 500,
                              color: price.formatted ? 'var(--espresso)' : 'var(--wine)',
                            }}
                          >
                            {lineTotalFormatted || price.label}
                            {lineTotalFormatted && entry.quantity > 1 && price.formatted
                              ? ` (${price.formatted} each)`
                              : ''}
                          </span>

                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginTop: '0.15rem' }}>
                            <div
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                border: '1px solid var(--stone)',
                                backgroundColor: 'var(--ivory-elevated)',
                              }}
                            >
                              <button
                                type="button"
                                aria-label={`Decrease quantity for ${product.name}`}
                                disabled={entry.quantity <= 1}
                                onClick={() => updateQuantity(entry.key, entry.quantity - 1, maxStock)}
                                style={{ width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', opacity: entry.quantity <= 1 ? 0.35 : 1 }}
                              >
                                <Minus size={11} />
                              </button>
                              <span style={{ minWidth: 24, textAlign: 'center', fontSize: '0.74rem', fontWeight: 500 }}>
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity for ${product.name}`}
                                disabled={entry.quantity >= maxQty}
                                onClick={() => updateQuantity(entry.key, entry.quantity + 1, maxStock)}
                                style={{ width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', opacity: entry.quantity >= maxQty ? 0.35 : 1 }}
                              >
                                <Plus size={11} />
                              </button>
                            </div>

                            {stock.kind === 'out_of_stock' && (
                              <span style={{ fontSize: '0.6rem', color: 'var(--error)', fontWeight: 500 }}>
                                Out of stock
                              </span>
                            )}
                            {stock.kind === 'low_stock' && (
                              <span style={{ fontSize: '0.6rem', color: 'var(--wine)' }}>
                                {stock.quantity} left
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Honest Subtotal Summary */}
                  <div
                    style={{
                      backgroundColor: 'var(--cream)',
                      border: '1px solid var(--cream-deep)',
                      padding: '0.85rem 1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.3rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
                      <span className="field-label" style={{ fontSize: '0.68rem' }}>
                        Subtotal ({count} {count === 1 ? 'item' : 'items'})
                      </span>
                      <span style={{ fontSize: '0.94rem', fontWeight: 600, color: subtotalEntries.length > 0 ? 'var(--espresso)' : 'var(--wine)' }}>
                        {subtotalEntries.length > 0
                          ? subtotalEntries.map((s) => s.formatted).join(' + ')
                          : 'Confirmed on enquiry'}
                      </span>
                    </div>
                    {unpricedLines > 0 && subtotalEntries.length > 0 && (
                      <p style={{ fontSize: '0.66rem', color: 'var(--umber)', margin: 0 }}>
                        + {unpricedLines} {unpricedLines === 1 ? 'item' : 'items'} awaiting price confirmation on enquiry.
                      </p>
                    )}
                    <p style={{ fontSize: '0.66rem', color: 'var(--umber-light)', margin: 0 }}>
                      Shipping &amp; taxes are confirmed at checkout before payment.
                    </p>
                  </div>

                  {/* Primary Bag Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', paddingTop: '0.2rem' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        navigate('/checkout');
                      }}
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                    >
                      Proceed to Checkout
                    </button>
                    <WhatsAppEnquiryButton
                      message={combinedWhatsAppMessage}
                      label={`WhatsApp Order / Enquiry (${count})`}
                      variant="whatsapp"
                      fullWidth
                      subjectTitle="Combined Shopping Bag"
                    />
                    <button
                      type="button"
                      onClick={clearBag}
                      style={{
                        alignSelf: 'center',
                        marginTop: '0.2rem',
                        fontSize: '0.68rem',
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: 'var(--umber)',
                        textDecoration: 'underline',
                      }}
                    >
                      Clear Bag
                    </button>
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
                      <p className="caption-meta" style={{ fontSize: '0.62rem', color: 'var(--champagne)' }}>
                        Complete the Look
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                        {complementarySuggestions.map((item) => {
                          const sPrice = resolveProductPrice(item, item.department === 'clothing' ? item.sizes[0] : undefined);
                          return (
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
                                <span className="caption-meta" style={{ fontSize: '0.56rem', color: 'var(--umber)' }}>
                                  {sPrice.label}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  addBagItem(
                                    item.id,
                                    item.department === 'clothing' ? item.sizes[0] : undefined,
                                    1,
                                  )
                                }
                                aria-label={`Add ${item.name} to bag`}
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
                          );
                        })}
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
