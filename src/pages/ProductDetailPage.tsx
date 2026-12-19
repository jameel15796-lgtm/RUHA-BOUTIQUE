import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Info,
  Ruler,
  Sparkles,
} from 'lucide-react';
import { CREATIONS, GarmentSize } from '../data/catalog';
import {
  buildWhatsAppProductMessage,
  getAbsoluteProductUrl,
} from '../config/whatsapp';
import { EASE_SILK, SPRING_SNAPPY, SQUASH_STRETCH_TAP } from '../motion/principles';
import { ConfirmationBloom, PageTransition, StageReveal } from '../components/MotionPrimitives';
import { EnquiryForm } from '../components/EnquiryForm';
import { ProductCard } from '../components/ProductCard';
import { ProductImageGallery } from '../components/ProductImageGallery';
import { SizeGuideDrawer } from '../components/SizeGuideDrawer';
import { WhatsAppEnquiryButton } from '../components/WhatsAppEnquiryButton';

export function ProductDetailPage() {
  const { slug } = useParams();
  const creation = CREATIONS.find((item) => item.slug === slug);

  const [selectedSize, setSelectedSize] = useState<GarmentSize>('Medium');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState<number>(0);
  const [openSection, setOpenSection] = useState<string>('craftsmanship');
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    setSelectedSize('Medium');
    setGalleryIndex(0);
    setOpenSection('craftsmanship');
    if (creation) {
      document.title = `${creation.name} — RUHA BOUTIQUE`;
    } else {
      document.title = 'Creation Not Found — RUHA BOUTIQUE';
    }
  }, [creation]);

  useEffect(() => {
    const onScroll = () => setShowStickyBar(window.scrollY > 520);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const related = CREATIONS.filter(
    (item) => item.id !== creation.id && item.collection === creation.collection,
  ).slice(0, 4);
  const detailImageIdx = creation.images.findIndex((img) => img.isDetail);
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

  const accordionItems = [
    {
      id: 'craftsmanship',
      title: 'Craftsmanship & Embroidery',
      content: `${creation.craftsmanshipNote} ${creation.embroideryStatus}`,
    },
    {
      id: 'fabric',
      title: 'Fabric & Colour Palette',
      content: `Palette direction: ${creation.colorSummary}. Fabric specification: ${creation.fabricStatus}`,
    },
    {
      id: 'care',
      title: 'Care & Preservation Guidance',
      content:
        'General guidance for embroidered Indian occasion wear: professional dry cleaning is recommended once final fabric is confirmed. Store folded in breathable cotton or muslin away from direct sunlight, moisture, and perfume sprays so delicate threadwork retains its poise. Exact garment-specific care instructions are confirmed with your enquiry.',
    },
    {
      id: 'sizing',
      title: 'Sizing & Tailoring Consultation',
      content:
        'Small, Medium, and Large indicate standard directional sizing. Because tailoring ease varies across suits, lehengas, and saree blouses, share your preferred measurements or heel height in your enquiry for personal guidance before confirming an order.',
    },
    {
      id: 'availability',
      title: 'Availability & Preview Transparency',
      content: creation.availabilityStatus,
    },
  ];

  return (
    <PageTransition>
      {/* Breadcrumb & Back Navigation */}
      <div className="surface-cream" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
        <div
          className="container"
          style={{
            paddingBlock: '0.85rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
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

          <nav
            aria-label="Breadcrumb"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: 'var(--text-xs)',
              color: 'var(--umber)',
            }}
          >
            <Link to="/">Home</Link>
            <ChevronRight size={12} />
            <Link to="/collections">Collections</Link>
            <ChevronRight size={12} />
            <span style={{ color: 'var(--espresso)' }}>{creation.referenceCode}</span>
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
              gap: 'clamp(2rem, 5vw, 4.25rem)',
              alignItems: 'start',
            }}
          >
            {/* Interactive Swipe, Lightbox & Keyboard Gallery */}
            <ProductImageGallery
              images={creation.images}
              productName={creation.name}
              badgeLabel={creation.badgeLabel || 'Placeholder Preview'}
              controlledIndex={galleryIndex}
              onIndexChange={setGalleryIndex}
            />

            {/* Details Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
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

              <div className="preview-notice-bar" style={{ padding: '0.85rem 1.05rem' }}>
                <Info size={16} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 2, color: 'var(--champagne)' }} />
                <p style={{ fontSize: 'var(--text-xs)' }}>
                  Editorial placeholder preview — not confirmed live stock. Exact fabric,
                  embroidery method, availability, and pricing are confirmed directly upon enquiry.
                </p>
              </div>

              <p className="prose-body">{creation.description}</p>

              {/* Embroidery Close-Up Jump Strip when detail shot exists */}
              {detailImageIdx >= 0 && (
                <button
                  type="button"
                  onClick={() => setGalleryIndex(detailImageIdx)}
                  className="touch-zoom-trigger"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '64px 1fr auto',
                    alignItems: 'center',
                    gap: '0.9rem',
                    padding: '0.6rem 0.9rem 0.6rem 0.6rem',
                    backgroundColor: 'var(--cream)',
                    border: '1px solid var(--cream-deep)',
                    textAlign: 'left',
                  }}
                >
                  <div className="touch-zoom-frame" style={{ width: 64, aspectRatio: '1 / 1' }}>
                    <img
                      src={creation.images[detailImageIdx].src}
                      alt=""
                      className="frame-cover-img frame-cover-img--center touch-zoom-img"
                    />
                  </div>
                  <div>
                    <p style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.66rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--wine)', fontWeight: 500 }}>
                      <Sparkles size={12} strokeWidth={1.5} />
                      <span>Embroidery &amp; Fabric Close-Up</span>
                    </p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--espresso-soft)', marginTop: '0.15rem' }}>
                      {creation.images[detailImageIdx].caption}
                    </p>
                  </div>
                  <ChevronRight size={16} strokeWidth={1.5} style={{ color: 'var(--umber)' }} />
                </button>
              )}

              {/* Size Selector */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', paddingTop: '0.25rem' }}>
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

                <div
                  role="radiogroup"
                  aria-label="Select preferred size"
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.6rem' }}
                >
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
                          minHeight: 48,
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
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

              {/* Expandable Specification & Care Accordion */}
              <div style={{ borderTop: '1px solid var(--cream-deep)', marginTop: '0.25rem' }}>
                {accordionItems.map((row) => {
                  const isOpen = openSection === row.id;
                  return (
                    <div key={row.id} className="accordion-row">
                      <button
                        type="button"
                        className="accordion-trigger"
                        aria-expanded={isOpen}
                        aria-controls={`accordion-panel-${row.id}`}
                        onClick={() => setOpenSection(isOpen ? '' : row.id)}
                      >
                        <span>{row.title}</span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.25, ease: EASE_SILK }}
                          style={{ display: 'inline-flex', color: 'var(--umber)' }}
                        >
                          <ChevronDown size={16} strokeWidth={1.5} />
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={`accordion-panel-${row.id}`}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.28, ease: EASE_SILK }}
                            style={{ overflow: 'hidden' }}
                          >
                            <p className="accordion-content">{row.content}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Creation Enquiry Section */}
      <section
        id="product-enquiry-section"
        className="section surface-cream"
        aria-labelledby="creation-enquiry-heading"
      >
        <div className="container-narrow">
          <div style={{ marginBottom: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <p className="eyebrow eyebrow--dark">Personal Consultation</p>
            <h2 id="creation-enquiry-heading" className="heading-lg">
              Enquire About {creation.name}
            </h2>
            <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
              Share your phone / WhatsApp number and occasion notes below. Your selected size (
              {selectedSize}) and creation name are pre-filled automatically.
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
      <section className="section surface-ivory" aria-labelledby="related-heading" style={{ paddingBottom: 'clamp(4rem, 6vw, 5rem)' }}>
        <div className="container">
          <StageReveal>
            <div style={{ marginBottom: '1.5rem' }}>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.5rem' }}>
                Continue Exploring
              </p>
              <h2 id="related-heading" className="heading-lg">
                More from {collectionTitle}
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

      {/* Responsive Size & Fit Guide Drawer */}
      <SizeGuideDrawer
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        selectedSize={selectedSize}
        onSelectSize={setSelectedSize}
        collection={collectionTitle}
      />

      {/* Sticky Mobile Bottom Enquiry Bar */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: EASE_SILK }}
            className="mobile-sticky-enquiry"
            aria-label="Quick enquiry actions"
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '0.92rem',
                  color: 'var(--espresso)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {creation.name}
              </p>
              <p style={{ fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--umber)' }}>
                Size: {selectedSize}
              </p>
            </div>
            <div style={{ display: 'inline-flex', gap: '0.45rem', flexShrink: 0 }}>
              <WhatsAppEnquiryButton
                message={whatsappMessage}
                label="WhatsApp"
                variant="card"
                subjectTitle={creation.name}
              />
              <a
                href="#product-enquiry-section"
                className="btn btn-primary"
                style={{ minHeight: 38, padding: '0.45rem 0.9rem', fontSize: '0.64rem' }}
              >
                Enquire
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
