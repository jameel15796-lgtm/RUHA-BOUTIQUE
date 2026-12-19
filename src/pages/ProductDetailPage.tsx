import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, ChevronRight, Info, Ruler, X } from 'lucide-react';
import { CREATIONS, GarmentSize, SIZE_GUIDE_ROWS } from '../data/catalog';
import {
  buildWhatsAppProductMessage,
  getAbsoluteProductUrl,
} from '../config/whatsapp';
import { EASE_SILK, SPRING_SNAPPY, SQUASH_STRETCH_TAP } from '../motion/principles';
import { ConfirmationBloom, PageTransition, StageReveal } from '../components/MotionPrimitives';
import { EnquiryForm } from '../components/EnquiryForm';
import { ProductCard } from '../components/ProductCard';
import { ProductImageGallery } from '../components/ProductImageGallery';
import { WhatsAppEnquiryButton } from '../components/WhatsAppEnquiryButton';

export function ProductDetailPage() {
  const { slug } = useParams();
  const creation = CREATIONS.find((item) => item.slug === slug);

  const [selectedSize, setSelectedSize] = useState<GarmentSize>('Medium');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    setSelectedSize('Medium');
    if (creation) {
      document.title = `${creation.name} — RUHA BOUTIQUE`;
    } else {
      document.title = 'Creation Not Found — RUHA BOUTIQUE';
    }
  }, [creation]);

  useEffect(() => {
    if (!sizeGuideOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSizeGuideOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sizeGuideOpen]);

  if (!creation) {
    return (
      <PageTransition>
        <section className="section surface-ivory">
          <div className="container-narrow" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
            <p className="eyebrow eyebrow--plain eyebrow--dark">Archive Notice</p>
            <h1 className="heading-xl">Creation Not Found</h1>
            <p className="prose-body">
              This preview entry could not be located. Please return to our collections to browse
              current studies.
            </p>
            <Link to="/collections" className="btn btn-primary">
              Return to Collections
            </Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const related = CREATIONS.filter((item) => item.id !== creation.id && item.collection === creation.collection).slice(0, 4);
  const collectionTitle =
    creation.collection.charAt(0).toUpperCase() + creation.collection.slice(1);
  const whatsappMessage = buildWhatsAppProductMessage({
    name: creation.name,
    category: collectionTitle,
    referenceCode: creation.referenceCode,
    url: getAbsoluteProductUrl(creation.slug),
    size: selectedSize,
    colorSummary: creation.colorSummary,
  });

  return (
    <PageTransition>
      {/* Breadcrumb & Back Navigation */}
      <div className="surface-cream" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
        <div className="container" style={{ paddingBlock: '1rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <Link
            to={`/collections?category=${creation.collection}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontSize: 'var(--text-xs)',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--espresso)',
              minHeight: 36,
            }}
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            <span>Back to {creation.collection}</span>
          </Link>

          <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: 'var(--text-xs)', color: 'var(--umber)' }}>
            <Link to="/">Home</Link>
            <ChevronRight size={12} />
            <Link to="/collections">Collections</Link>
            <ChevronRight size={12} />
            <span style={{ color: 'var(--espresso)' }}>{creation.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Product Showcase */}
      <section className="section-compact surface-ivory">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))',
              gap: 'clamp(2.25rem, 5vw, 4.5rem)',
              alignItems: 'start',
            }}
          >
            {/* Interactive Swipe & Keyboard Product Gallery */}
            <ProductImageGallery
              images={creation.images}
              productName={creation.name}
              badgeLabel={creation.badgeLabel || 'Placeholder Preview'}
            />

            {/* Details Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <span className="eyebrow eyebrow--dark">{creation.collection}</span>
                  <span className="caption-meta" style={{ fontSize: '0.7rem' }}>
                    {creation.referenceCode}
                  </span>
                </div>
                <h1 className="heading-xl">{creation.name}</h1>
                <p className="caption-meta" style={{ color: 'var(--wine)' }}>
                  {creation.priceStatus}
                </p>
              </div>

              <div className="preview-notice-bar">
                <Info size={18} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 2, color: 'var(--champagne)' }} />
                <p style={{ fontSize: 'var(--text-xs)' }}>
                  This entry uses clearly identified placeholder editorial imagery. Do not treat it
                  as confirmed live stock — exact fabric, embroidery details, availability, and
                  pricing are confirmed through enquiry.
                </p>
              </div>

              <p className="prose-body">{creation.description}</p>

              {/* Size Selector (Principle 9: Snappy Timing, Principle 10: Exaggerated Feedback) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingTop: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                  <span className="field-label">
                    Preferred Size: <strong style={{ color: 'var(--espresso)' }}>{selectedSize}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: 'var(--text-xs)',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: 'var(--wine)',
                      textDecoration: 'underline',
                      textUnderlineOffset: '4px',
                      minHeight: 36,
                    }}
                  >
                    <Ruler size={14} strokeWidth={1.5} />
                    <span>Size Guide</span>
                  </button>
                </div>

                <div role="radiogroup" aria-label="Select preferred size" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.65rem' }}>
                  {creation.sizes.map((size) => {
                    const isActive = selectedSize === size;
                    return (
                      <motion.button
                        key={size}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        onClick={() => setSelectedSize(size)}
                        whileTap={SQUASH_STRETCH_TAP}
                        transition={SPRING_SNAPPY}
                        style={{
                          minHeight: 50,
                          border: isActive ? '1.5px solid var(--espresso)' : '1px solid var(--stone)',
                          backgroundColor: isActive ? 'var(--espresso)' : 'transparent',
                          color: isActive ? 'var(--ivory)' : 'var(--espresso)',
                          fontSize: 'var(--text-xs)',
                          fontWeight: 500,
                          letterSpacing: '0.14em',
                          textTransform: 'uppercase',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.45rem',
                        }}
                      >
                        <span>{size}</span>
                        {isActive && (
                          <ConfirmationBloom>
                            <Check size={14} strokeWidth={2} />
                          </ConfirmationBloom>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Primary WhatsApp & Form Enquiry Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <WhatsAppEnquiryButton
                  message={whatsappMessage}
                  label={`Enquire on WhatsApp (${selectedSize})`}
                  variant="whatsapp"
                  fullWidth
                  subjectTitle={creation.name}
                />
                <a href="#product-enquiry-section" className="btn btn-outline" style={{ width: '100%' }}>
                  Send Enquiry Form ({selectedSize})
                </a>
              </div>

              {/* Honest Specification Table */}
              <dl style={{ borderTop: '1px solid var(--cream-deep)', marginTop: '0.5rem' }}>
                {[
                  { label: 'Colour Palette', value: creation.colorSummary },
                  { label: 'Craftsmanship Note', value: creation.craftsmanshipNote },
                  { label: 'Fabric Details', value: creation.fabricStatus },
                  { label: 'Embroidery Verification', value: creation.embroideryStatus },
                  { label: 'Availability', value: creation.availabilityStatus },
                ].map((row) => (
                  <div
                    key={row.label}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(130px, 160px) 1fr',
                      gap: '1rem',
                      paddingBlock: '0.95rem',
                      borderBottom: '1px solid var(--cream-deep)',
                    }}
                  >
                    <dt className="field-label" style={{ fontSize: '0.7rem', color: 'var(--umber)' }}>
                      {row.label}
                    </dt>
                    <dd className="prose-body" style={{ fontSize: 'var(--text-sm)', lineHeight: 1.55 }}>
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Creation Enquiry Section */}
      <section id="product-enquiry-section" className="section surface-cream" aria-labelledby="creation-enquiry-heading">
        <div className="container-narrow">
          <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <p className="eyebrow eyebrow--dark">Personal Consultation</p>
            <h2 id="creation-enquiry-heading" className="heading-lg">
              Enquire About {creation.name}
            </h2>
            <p className="prose-body">
              Share your country and questions below. Your selected size ({selectedSize}) is
              pre-filled and can be adjusted in your message.
            </p>
          </div>
          <EnquiryForm
            productName={creation.name}
            preferredSize={selectedSize}
            defaultInterest="Specific Creation Preview"
            compact
          />
        </div>
      </section>

      {/* Related Creations */}
      <section className="section surface-ivory" aria-labelledby="related-heading">
        <div className="container">
          <StageReveal>
            <div style={{ marginBottom: '2.5rem' }}>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.7rem' }}>
                Continue Exploring
              </p>
              <h2 id="related-heading" className="heading-lg">
                Related Previews
              </h2>
            </div>
          </StageReveal>
          <div className="grid-products">
            {related.map((item, idx) => (
              <ProductCard key={item.id} item={item} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={() => setSizeGuideOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 160,
              backgroundColor: 'rgba(29, 19, 15, 0.62)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.25rem',
            }}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.34, ease: EASE_SILK }}
              style={{
                width: '100%',
                maxWidth: 620,
                backgroundColor: 'var(--ivory)',
                padding: 'clamp(1.75rem, 4vw, 2.5rem)',
                boxShadow: 'var(--shadow-panel)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <h2 id="size-guide-title" className="heading-md">
                  Size Guide
                </h2>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  aria-label="Close size guide"
                  style={{ width: 40, height: 40, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>
              <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
                RUHA BOUTIQUE previews currently indicate Small, Medium, and Large sizing
                directions. Because exact garment ease differs across suits, lehengas, and blouse
                pieces, verified measurements are shared personally upon enquiry.
              </p>
              <div style={{ borderTop: '1px solid var(--cream-deep)' }}>
                {SIZE_GUIDE_ROWS.map((row) => (
                  <div
                    key={row.size}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '100px 1fr',
                      gap: '1rem',
                      paddingBlock: '1rem',
                      borderBottom: '1px solid var(--cream-deep)',
                    }}
                  >
                    <div>
                      <p className="heading-sm">{row.size}</p>
                      <p className="caption-meta" style={{ fontSize: '0.68rem' }}>
                        {row.note}
                      </p>
                    </div>
                    <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
                      {row.detail}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
