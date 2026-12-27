import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Heart, ShoppingBag } from 'lucide-react';
import { CreationItem, PRICE_TIER_LABELS } from '../data/catalog';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/EnquiryBagContext';
import {
  getEffectiveSaleMode,
  getProductVariants,
  getSizeRangeSummary,
  resolveProductPrice,
  resolveProductStock,
} from '../lib/commerce';
import {
  buildWhatsAppProductMessage,
  getAbsoluteProductUrl,
} from '../config/whatsapp';
import { EASE_SILK, STAGE_REVEAL_VIEWPORT } from '../motion/principles';
import { WhatsAppEnquiryButton } from './WhatsAppEnquiryButton';

function getShortBadge(item: CreationItem): string {
  const mode = getEffectiveSaleMode(item);
  if (mode === 'custom_made') return 'Custom Made';
  if (mode === 'wholesale') return 'Wholesale';
  const lower = item.badgeLabel.toLowerCase();
  if (lower.includes('sample') || lower.includes('demo')) return 'Sample Demo';
  if (lower.includes('awaiting')) return 'Archive';
  if (lower.includes('reference')) return 'Reference';
  if (lower.includes('slot')) return 'Slot';
  if (lower.includes('live')) return 'New';
  return 'Preview';
}

export function ProductCard({
  item,
  index = 0,
  animateOnMount = false,
  variant = 'grid',
}: {
  item: CreationItem;
  index?: number;
  animateOnMount?: boolean;
  variant?: 'grid' | 'carousel';
}) {
  const { isSaved, toggleSaved } = useWishlist();
  const { isInBag, addBagItem, setDrawerOpen } = useCart();
  const saved = isSaved(item.id);
  const inBag = isInBag(item.id);
  const isCarousel = variant === 'carousel';

  const primaryImage = item.images[0];
  const secondaryImage = item.images[1]?.src ? item.images[1] : null;
  const target = { opacity: 1, y: 0 };

  const collectionTitle =
    item.collection.charAt(0).toUpperCase() + item.collection.slice(1);
  const variants = getProductVariants(item);
  const defaultVariant = variants.find((v) => v.stockQuantity === null || v.stockQuantity > 0) || variants[0];
  const defaultSize = item.department === 'clothing' ? defaultVariant?.size : undefined;

  const price = resolveProductPrice(item, defaultSize);
  const stock = resolveProductStock(item, defaultSize);
  const sizeSummary = item.department === 'clothing' ? getSizeRangeSummary(item) : null;
  const saleMode = getEffectiveSaleMode(item);
  const isCustomOrWholesale = saleMode === 'custom_made' || saleMode === 'wholesale';

  const waMessage = buildWhatsAppProductMessage({
    name: item.name,
    category: `${collectionTitle}${item.division ? ` — ${item.division === 'everyday' ? 'Regular Range' : 'Premium Range'}` : ''}`,
    referenceCode: item.referenceCode,
    url: getAbsoluteProductUrl(item.slug),
    size: defaultSize,
    colorSummary: item.colorSummary,
  });

  const divisionTag =
    item.department === 'clothing'
      ? item.division === 'everyday'
        ? 'Regular'
        : 'Premium'
      : item.department === 'jewellery'
        ? item.division === 'signature'
          ? 'Premium'
          : item.division === 'everyday'
            ? 'Regular'
            : PRICE_TIER_LABELS[item.priceTier]
        : 'Accessory';

  const stockColor =
    stock.kind === 'out_of_stock'
      ? 'var(--error)'
      : stock.kind === 'in_stock'
        ? 'var(--success)'
        : stock.kind === 'low_stock'
          ? 'var(--wine)'
          : 'var(--umber-light)';

  const stockShortLabel =
    stock.kind === 'out_of_stock'
      ? 'Out of stock'
      : stock.kind === 'low_stock'
        ? `Only ${stock.quantity} left`
        : stock.kind === 'in_stock'
          ? 'In stock'
          : saleMode === 'custom_made'
            ? 'Made to order'
            : saleMode === 'wholesale'
              ? 'Wholesale'
              : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      {...(animateOnMount
        ? { animate: target }
        : { whileInView: target, viewport: STAGE_REVEAL_VIEWPORT })}
      transition={{ duration: 0.56, delay: Math.min(index * 0.035, 0.18), ease: EASE_SILK }}
      style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.55rem', position: 'relative' }}
    >
      {/* Wishlist / Save Heart */}
      <button
        type="button"
        onClick={() => toggleSaved(item.id)}
        aria-label={saved ? `Remove ${item.name} from saved` : `Save ${item.name}`}
        aria-pressed={saved}
        className={`wishlist-btn ${saved ? 'wishlist-btn--active' : ''}`}
      >
        <Heart
          size={15}
          strokeWidth={1.6}
          fill={saved ? 'currentColor' : 'none'}
        />
      </button>

      <Link
        to={`/product/${item.slug}`}
        className="touch-zoom-trigger"
        style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', flex: 1 }}
        aria-label={`View ${item.name}`}
      >
        <div
          className={`frame-3-4 touch-zoom-frame ${isCarousel ? 'card-frame-rounded' : ''}`}
          style={{ position: 'relative' }}
        >
          <img
            src={primaryImage.src}
            alt={primaryImage.alt}
            loading={animateOnMount && index < 4 ? 'eager' : 'lazy'}
            decoding="async"
            className="frame-cover-img touch-zoom-img"
          />
          {secondaryImage && (
            <img
              src={secondaryImage.src}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="frame-cover-img product-card__secondary-img"
            />
          )}
          <span
            className="preview-tag"
            style={{
              position: 'absolute',
              top: '0.5rem',
              left: '0.5rem',
              padding: '0.2rem 0.45rem',
              fontSize: '0.54rem',
              letterSpacing: '0.1em',
              zIndex: 2,
            }}
          >
            {getShortBadge(item)}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.24rem', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem' }}>
            <span
              className="caption-meta"
              style={{ color: 'var(--champagne)', fontSize: '0.6rem', letterSpacing: '0.1em' }}
            >
              {divisionTag}
            </span>
            <span className="caption-meta" style={{ fontSize: '0.58rem', letterSpacing: '0.07em' }}>
              {item.referenceCode}
            </span>
          </div>

          <h3 className="product-card__title">{item.name}</h3>
          <p className="product-card__note">{item.shortNote}</p>

          {/* Clear Price & Optional Stock Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: '0.4rem',
              flexWrap: 'wrap',
              marginTop: 'auto',
              paddingTop: '0.25rem',
            }}
          >
            <span
              style={{
                fontSize: price.formatted ? '0.9rem' : '0.72rem',
                fontWeight: price.formatted ? 600 : 500,
                letterSpacing: price.formatted ? '0.01em' : '0.02em',
                color: price.formatted ? 'var(--espresso)' : 'var(--wine)',
              }}
            >
              {price.label}
              {price.isDemoPrice && (
                <span style={{ fontSize: '0.56rem', fontWeight: 400, color: 'var(--umber-light)', marginLeft: '0.3rem' }}>
                  Demo
                </span>
              )}
            </span>
            {stockShortLabel && (
              <span
                style={{
                  fontSize: '0.58rem',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  fontWeight: 500,
                  color: stockColor,
                }}
              >
                {stockShortLabel}
              </span>
            )}
          </div>

          {/* Configured Size Range (never hardcoded) */}
          <span
            style={{
              fontSize: '0.6rem',
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              color: 'var(--umber-light)',
            }}
          >
            {sizeSummary || getSizeRangeSummary(item) || collectionTitle}
          </span>
        </div>
      </Link>

      {isCarousel || !isCustomOrWholesale ? (
        <div className="product-card__carousel-actions">
          <button
            type="button"
            disabled={stock.kind === 'out_of_stock'}
            onClick={() => {
              addBagItem(
                item.id,
                defaultSize,
                1,
                stock.quantity !== null ? stock.quantity : undefined,
              );
              setDrawerOpen(true);
            }}
            aria-label={
              stock.kind === 'out_of_stock'
                ? `${item.name} is out of stock`
                : inBag
                  ? `View ${item.name} in cart`
                  : `Add ${item.name} to cart`
            }
            className={`card-bag-btn ${inBag ? 'card-bag-btn--active' : ''}`}
            style={{
              flex: 1,
              opacity: stock.kind === 'out_of_stock' ? 0.5 : 1,
              cursor: stock.kind === 'out_of_stock' ? 'not-allowed' : 'pointer',
            }}
          >
            {inBag ? <Check size={13} strokeWidth={2} /> : <ShoppingBag size={13} strokeWidth={1.6} />}
            <span>
              {stock.kind === 'out_of_stock'
                ? 'Out of Stock'
                : inBag
                  ? 'In Cart'
                  : price.formatted
                    ? 'Add to Cart'
                    : 'Add to Bag'}
            </span>
          </button>
          <WhatsAppEnquiryButton
            message={waMessage}
            label="WhatsApp"
            compactLabel="WhatsApp"
            variant="card"
            subjectTitle={item.name}
          />
        </div>
      ) : (
        <WhatsAppEnquiryButton
          message={waMessage}
          label={saleMode === 'wholesale' ? 'Wholesale Enquiry' : 'Custom Enquiry'}
          compactLabel="WhatsApp"
          variant="card"
          subjectTitle={item.name}
        />
      )}
    </motion.article>
  );
}
