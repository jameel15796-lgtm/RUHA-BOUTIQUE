import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreationItem } from '../data/catalog';
import {
  buildWhatsAppProductMessage,
  getAbsoluteProductUrl,
} from '../config/whatsapp';
import { EASE_SILK, STAGE_REVEAL_VIEWPORT } from '../motion/principles';
import { WhatsAppEnquiryButton } from './WhatsAppEnquiryButton';

function getShortBadge(label: string): string {
  if (label.toLowerCase().includes('reference')) return 'Reference';
  if (label.toLowerCase().includes('slot')) return 'Slot';
  return 'Preview';
}

export function ProductCard({
  item,
  index = 0,
  animateOnMount = false,
}: {
  item: CreationItem;
  index?: number;
  animateOnMount?: boolean;
}) {
  const primaryImage = item.images[0];
  const secondaryImage = item.images[1]?.src ? item.images[1] : null;
  const target = { opacity: 1, y: 0 };

  const collectionTitle = item.collection.charAt(0).toUpperCase() + item.collection.slice(1);
  const waMessage = buildWhatsAppProductMessage({
    name: item.name,
    category: collectionTitle,
    referenceCode: item.referenceCode,
    url: getAbsoluteProductUrl(item.slug),
    colorSummary: item.colorSummary,
  });

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      {...(animateOnMount
        ? { animate: target }
        : { whileInView: target, viewport: STAGE_REVEAL_VIEWPORT })}
      transition={{ duration: 0.58, delay: Math.min(index * 0.04, 0.2), ease: EASE_SILK }}
      style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.6rem' }}
    >
      <Link
        to={`/product/${item.slug}`}
        className="touch-zoom-trigger"
        style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', flex: 1 }}
        aria-label={`View ${item.name}`}
      >
        <div
          className="frame-3-4 touch-zoom-frame"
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
              padding: '0.22rem 0.48rem',
              fontSize: '0.56rem',
              letterSpacing: '0.1em',
              zIndex: 2,
            }}
          >
            {getShortBadge(item.badgeLabel)}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
            <span
              className="caption-meta"
              style={{ color: 'var(--champagne)', fontSize: '0.62rem', letterSpacing: '0.1em' }}
            >
              {collectionTitle}
            </span>
            <span className="caption-meta" style={{ fontSize: '0.6rem', letterSpacing: '0.08em' }}>
              {item.referenceCode}
            </span>
          </div>

          <h3 className="product-card__title">{item.name}</h3>
          <p className="product-card__note">{item.shortNote}</p>

          <p
            style={{
              fontSize: '0.62rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--umber-light)',
              marginTop: 'auto',
              paddingTop: '0.15rem',
            }}
          >
            Sizes: S · M · L (confirm on enquiry)
          </p>
        </div>
      </Link>

      <WhatsAppEnquiryButton
        message={waMessage}
        label="Enquire on WhatsApp"
        compactLabel="WhatsApp"
        variant="card"
        subjectTitle={item.name}
      />
    </motion.article>
  );
}
