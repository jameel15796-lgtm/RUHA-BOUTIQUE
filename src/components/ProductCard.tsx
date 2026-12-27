import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Heart, ShoppingBag } from 'lucide-react';
import { CreationItem, PRICE_TIER_LABELS } from '../data/catalog';
import { useWishlist } from '../context/WishlistContext';
import { useEnquiryBag } from '../context/EnquiryBagContext';
import {
  buildWhatsAppProductMessage,
  getAbsoluteProductUrl,
} from '../config/whatsapp';
import { EASE_SILK, STAGE_REVEAL_VIEWPORT } from '../motion/principles';
import { WhatsAppEnquiryButton } from './WhatsAppEnquiryButton';

function getShortBadge(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes('sample') || lower.includes('demo')) return 'Sample Demo';
  if (lower.includes('awaiting')) return 'Archive';
  if (lower.includes('reference')) return 'Reference';
  if (lower.includes('slot')) return 'Slot';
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
  const { isInBag, toggleBagItem } = useEnquiryBag();
  const saved = isSaved(item.id);
  const inBag = isInBag(item.id);
  const isCarousel = variant === 'carousel';

  const primaryImage = item.images[0];
  const secondaryImage = item.images[1]?.src ? item.images[1] : null;
  const target = { opacity: 1, y: 0 };

  const collectionTitle =
    item.collection.charAt(0).toUpperCase() + item.collection.slice(1);
  const waMessage = buildWhatsAppProductMessage({
    name: item.name,
    category: `${collectionTitle}${item.division ? ` — ${item.division === 'everyday' ? 'Regular Range' : 'Premium Range'}` : ''}`,
    referenceCode: item.referenceCode,
    url: getAbsoluteProductUrl(item.slug),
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

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      {...(animateOnMount
        ? { animate: target }
        : { whileInView: target, viewport: STAGE_REVEAL_VIEWPORT })}
      transition={{ duration: 0.56, delay: Math.min(index * 0.035, 0.18), ease: EASE_SILK }}
      style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.55rem', position: 'relative' }}
    >
      {/* Wishlist / Save Heart (outside link so tapping never navigates) */}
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
            {getShortBadge(item.badgeLabel)}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.22rem', flex: 1 }}>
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

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.35rem',
              marginTop: 'auto',
              paddingTop: '0.2rem',
            }}
          >
            <span
              style={{
                fontSize: isCarousel ? '0.72rem' : '0.62rem',
                letterSpacing: isCarousel ? '0.02em' : '0.08em',
                textTransform: isCarousel ? 'none' : 'uppercase',
                fontWeight: isCarousel ? 500 : 400,
                color: isCarousel ? 'var(--espresso)' : 'var(--umber-light)',
              }}
            >
              {isCarousel
                ? 'Price on enquiry'
                : item.department === 'clothing'
                  ? 'Sizes: S · M · L'
                  : item.components?.[0] || collectionTitle}
            </span>
          </div>
        </div>
      </Link>

      {isCarousel ? (
        <div className="product-card__carousel-actions">
          <WhatsAppEnquiryButton
            message={waMessage}
            label="WhatsApp"
            compactLabel="WhatsApp"
            variant="card"
            subjectTitle={item.name}
          />
          <button
            type="button"
            onClick={() => toggleBagItem(item.id, item.department === 'clothing' ? 'Medium' : undefined)}
            aria-label={inBag ? `Remove ${item.name} from enquiry bag` : `Add ${item.name} to enquiry bag`}
            aria-pressed={inBag}
            className={`card-bag-btn ${inBag ? 'card-bag-btn--active' : ''}`}
          >
            {inBag ? <Check size={13} strokeWidth={2} /> : <ShoppingBag size={13} strokeWidth={1.6} />}
            <span>{inBag ? 'In Bag' : 'Bag'}</span>
          </button>
        </div>
      ) : (
        <WhatsAppEnquiryButton
          message={waMessage}
          label="Enquire on WhatsApp"
          compactLabel="WhatsApp"
          variant="card"
          subjectTitle={item.name}
        />
      )}
    </motion.article>
  );
}
