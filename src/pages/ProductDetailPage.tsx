import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Globe,
  Heart,
  Info,
  MessageCircle,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { CREATIONS, GarmentSize, PRICE_TIER_LABELS } from '../data/catalog';
import { useWishlist } from '../context/WishlistContext';
import { useEnquiryBag } from '../context/EnquiryBagContext';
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
  const { isSaved, toggleSaved } = useWishlist();
  const { isInBag, addBagItem, setDrawerOpen: setBagOpen } = useEnquiryBag();

  const [selectedSize, setSelectedSize] = useState<GarmentSize>('Medium');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState<number>(0);
  const [openSection, setOpenSection] = useState<string>('primary');
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    setSelectedSize('Medium');
    setGalleryIndex(0);
    setOpenSection('primary');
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
            <Link to="/collections" className="btn btn-primary">
              Return to Collections
            </Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const isClothing = creation.department === 'clothing';
  const saved = isSaved(creation.id);
  const detailImageIdx = creation.images.findIndex((img) => img.isDetail);
  const collectionTitle =
    creation.collection.charAt(0).toUpperCase() + creation.collection.slice(1);

  const lengthLabelMap: Record<string, string> = {
    short: 'Short length',
    'knee-length': 'Knee-length',
    midi: 'Midi length',
    long: 'Long length',
  };

  const conciseHighlights: string[] = isClothing
    ? [
        [
          creation.dressLength ? lengthLabelMap[creation.dressLength] : collectionTitle,
          creation.colorSummary,
        ]
          .filter(Boolean)
          .join(' · '),
        creation.sizes.length > 0
          ? `Sizes ${creation.sizes.join(' / ')} — Size Guide & fit guidance available`
          : 'Sizing guidance confirmed individually upon enquiry',
        'Exact fabric, embroidery details & availability confirmed before ordering',
      ]
    : [
        creation.components && creation.components.length > 0
          ? `Includes: ${creation.components.join(' · ')}`
          : `${collectionTitle} · ${creation.referenceCode}`,
        creation.colorSummary
          ? `Palette / tone: ${creation.colorSummary}`
          : 'Finish direction shared upon enquiry',
        'Material, finish, weight & dimensions verified individually before ordering',
      ];

  // Cross-category "Style It With" pairing (clothing pairs with jewellery/accessories, and vice versa!)
  const pairedItems = CREATIONS.filter((item) =>
    isClothing
      ? item.department !== 'clothing' && item.featured
      : item.department === 'clothing' && item.featured,
  ).slice(0, 4);

  const whatsappMessage = buildWhatsAppProductMessage({
    name: creation.name,
    category: `${collectionTitle}${creation.division ? ` — ${creation.division === 'everyday' ? 'Regular Range' : 'Premium Range'}` : ''}`,
    referenceCode: creation.referenceCode,
    url: getAbsoluteProductUrl(creation.slug),
    size: isClothing ? selectedSize : undefined,
    colorSummary: creation.colorSummary,
  });

  const accordionItems = isClothing
    ? [
        {
          id: 'primary',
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
            'General guidance for embroidered Indian occasion wear: professional dry cleaning is recommended once final fabric is confirmed. Store folded in breathable cotton or muslin away from direct sunlight, moisture, and perfume sprays.',
        },
        {
          id: 'availability',
          title: 'Availability & Transparency',
          content: creation.availabilityStatus,
        },
      ]
    : [
        {
          id: 'primary',
          title: 'Material, Finish & Stone Details',
          content: `Material: ${creation.materialStatus || 'Confirmed upon enquiry.'} Finish: ${creation.finishStatus || 'Confirmed upon enquiry.'} Stones: ${creation.stoneDetailsStatus || 'Confirmed upon enquiry.'}`,
        },
        {
          id: 'dimensions',
          title: 'Dimensions, Weight & Components',
          content: `Included components: ${creation.components?.join(', ') || collectionTitle}. Dimensions: ${creation.dimensionsStatus || 'Confirmed upon enquiry.'} Weight: ${creation.weightStatus || 'Confirmed upon enquiry.'}`,
        },
        {
          id: 'care',
          title: 'Care Instructions',
          content:
            creation.careInstructions ||
            'Store dry inside a soft lined pouch away from perfume, hairspray, and moisture.',
        },
        {
          id: 'availability',
          title: 'Availability & Verification',
          content: creation.availabilityStatus,
        },
      ];

  return (
    <PageTransition>
      {/* Breadcrumb (single global Back button renders right above via Layout) */}
      <div className="surface-cream" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
        <div className="container" style={{ paddingBlock: '0.65rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <span className="caption-meta" style={{ fontSize: '0.66rem', color: 'var(--umber)' }}>
            {collectionTitle}
          </span>

          <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: 'var(--text-xs)', color: 'var(--umber)' }}>
            <Link to="/">Home</Link>
            <ChevronRight size={12} />
            <Link to={creation.department === 'jewellery' ? '/jewellery' : creation.department === 'accessories' ? '/accessories' : '/collections'}>
              {creation.department}
            </Link>
            <ChevronRight size={12} />
            <span style={{ color: 'var(--espresso)' }}>{creation.referenceCode}</span>
          </nav>
        </div>
      </div>

      {/* Main PDP */}
      <section className="section-compact surface-ivory">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', gap: 'clamp(2rem, 5vw, 4.25rem)', alignItems: 'start' }}>
            <ProductImageGallery
              images={creation.images}
              productName={creation.name}
              badgeLabel={creation.badgeLabel || 'Placeholder Preview'}
              controlledIndex={galleryIndex}
              onIndexChange={setGalleryIndex}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                    <span className="eyebrow eyebrow--dark">
                      {creation.department === 'jewellery' && creation.division === 'signature'
                        ? 'Premium Jewellery'
                        : creation.department === 'jewellery' && creation.division === 'everyday'
                          ? 'Regular Jewellery'
                          : creation.division === 'everyday'
                            ? 'Regular Range'
                            : creation.division === 'signature'
                              ? 'Premium Range'
                              : creation.department}
                    </span>
                    <span className="caption-meta" style={{ fontSize: '0.7rem' }}>
                      {creation.referenceCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSaved(creation.id)}
                    aria-pressed={saved}
                    className={`filter-chip ${saved ? 'filter-chip--active' : ''}`}
                  >
                    <Heart size={13} fill={saved ? 'currentColor' : 'none'} />
                    <span>{saved ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                <h1 className="heading-xl">{creation.name}</h1>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.25rem', alignItems: 'center' }}>
                  <p className="caption-meta" style={{ color: 'var(--wine)' }}>{creation.priceStatus}</p>
                  <span className="filter-chip" style={{ pointerEvents: 'none', minHeight: 24, paddingBlock: '0.15rem' }}>
                    {PRICE_TIER_LABELS[creation.priceTier]}
                  </span>
                </div>
              </div>

              {creation.components && creation.components.length > 0 && (
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--espresso-soft)', backgroundColor: 'var(--cream)', padding: '0.55rem 0.85rem', borderLeft: '2px solid var(--champagne)' }}>
                  <strong>Contains:</strong> {creation.components.join(' · ')}
                </p>
              )}

              <div className="preview-notice-bar" style={{ padding: '0.8rem 1rem' }}>
                <Info size={16} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 2, color: 'var(--champagne)' }} />
                <p style={{ fontSize: 'var(--text-xs)' }}>
                  {isClothing
                    ? 'Editorial placeholder preview — exact fabric, embroidery method, availability, and pricing are confirmed on enquiry.'
                    : 'Archive placeholder — material, plating/finish, stones, dimensions, and weight are verified upon enquiry (no unverified gold, silver, or diamond claims).'}
                </p>
              </div>

              <p className="prose-body">{creation.description}</p>

              {/* 3 Concise Product Highlights (strictly from verified / existing metadata) */}
              <ul
                aria-label="Key product highlights"
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                }}
              >
                {conciseHighlights.map((point) => (
                  <li
                    key={point}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.55rem',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--espresso-soft)',
                      lineHeight: 1.5,
                    }}
                  >
                    <Check
                      size={13}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      style={{ color: 'var(--champagne)', marginTop: '0.2rem', flexShrink: 0 }}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              {/* Occasion Tags */}
              {creation.occasions.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                  <span className="caption-meta" style={{ fontSize: '0.62rem', marginRight: '0.25rem' }}>
                    Occasions:
                  </span>
                  {creation.occasions.map((occ) => (
                    <Link
                      key={occ}
                      to={`/collections?occasion=${occ}`}
                      className="filter-chip"
                      style={{ minHeight: 26, fontSize: '0.6rem' }}
                    >
                      {occ.replace('-', ' ')}
                    </Link>
                  ))}
                </div>
              )}

              {/* Embroidery / Detail Close-Up Jump Strip */}
              {isClothing && detailImageIdx >= 0 && (
                <button
                  type="button"
                  onClick={() => setGalleryIndex(detailImageIdx)}
                  className="touch-zoom-trigger"
                  style={{ display: 'grid', gridTemplateColumns: '60px 1fr auto', alignItems: 'center', gap: '0.85rem', padding: '0.55rem 0.85rem 0.55rem 0.55rem', backgroundColor: 'var(--cream)', border: '1px solid var(--cream-deep)', textAlign: 'left' }}
                >
                  <div className="touch-zoom-frame" style={{ width: 60, aspectRatio: '1 / 1' }}>
                    <img src={creation.images[detailImageIdx].src} alt="" className="frame-cover-img frame-cover-img--center touch-zoom-img" />
                  </div>
                  <div>
                    <p style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.64rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--wine)', fontWeight: 500 }}>
                      <Sparkles size={12} /> <span>Embroidery &amp; Fabric Close-Up</span>
                    </p>
                    <p style={{ fontSize: '0.76rem', color: 'var(--espresso-soft)', marginTop: '0.1rem' }}>
                      {creation.images[detailImageIdx].caption}
                    </p>
                  </div>
                  <ChevronRight size={16} style={{ color: 'var(--umber)' }} />
                </button>
              )}

              {/* Clothing-only Size Selector + Size Guide */}
              {isClothing && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                    <span className="field-label">
                      Preferred Size: <strong style={{ color: 'var(--espresso)' }}>{selectedSize}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(true)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: 'var(--text-xs)', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--wine)', textDecoration: 'underline', textUnderlineOffset: '4px', minHeight: 36 }}
                    >
                      <Ruler size={14} strokeWidth={1.5} /> <span>Size Guide</span>
                    </button>
                  </div>

                  <div role="radiogroup" aria-label="Select preferred size" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.6rem' }}>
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
                          {isActive && <ConfirmationBloom><Check size={14} strokeWidth={2} /></ConfirmationBloom>}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Primary CTAs */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    addBagItem(creation.id, isClothing ? selectedSize : undefined);
                    setBagOpen(true);
                  }}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  <ShoppingBag size={15} strokeWidth={1.6} />
                  <span>
                    {isInBag(creation.id)
                      ? 'In Enquiry Bag — View Bag'
                      : isClothing
                        ? `Add to Enquiry Bag (${selectedSize})`
                        : 'Add to Enquiry Bag'}
                  </span>
                </button>
                <WhatsAppEnquiryButton
                  message={whatsappMessage}
                  label={isClothing ? `Enquire on WhatsApp (${selectedSize})` : 'Enquire on WhatsApp'}
                  variant="whatsapp"
                  fullWidth
                  subjectTitle={creation.name}
                />
                <a href="#product-enquiry-section" className="btn btn-outline" style={{ width: '100%' }}>
                  {isClothing ? `Send Enquiry Form (${selectedSize})` : 'Send Enquiry Form'}
                </a>
              </div>

              {/* Subtle Heritage & Service Trust Strip (no invented badges, ratings, or guarantees) */}
              <div
                aria-label="Boutique assurances"
                className="pdp-trust-strip"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                  gap: '0.75rem 1rem',
                  padding: '0.95rem 1.05rem',
                  backgroundColor: 'var(--cream)',
                  border: '1px solid var(--cream-deep)',
                }}
              >
                {[
                  { icon: Sparkles, title: 'A Legacy Since 1986', note: 'Heritage fashion house' },
                  { icon: ShieldCheck, title: 'Verified Specs First', note: 'Confirmed before ordering' },
                  { icon: MessageCircle, title: 'Personal Consultation', note: 'No upfront online payment' },
                  { icon: Globe, title: 'International Enquiries', note: 'IN · UK · US · CA · AU' },
                ].map(({ icon: Icon, title, note }) => (
                  <div
                    key={title}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', minWidth: 0 }}
                  >
                    <Icon
                      size={15}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      style={{ color: 'var(--champagne)', marginTop: '0.15rem', flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <p
                        style={{
                          fontSize: '0.66rem',
                          fontWeight: 500,
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase',
                          color: 'var(--espresso)',
                          lineHeight: 1.3,
                        }}
                      >
                        {title}
                      </p>
                      <p style={{ fontSize: '0.68rem', color: 'var(--umber)', lineHeight: 1.35 }}>
                        {note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Honest Shipping & Delivery Note (no fixed dates or invented fees) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.6rem',
                  fontSize: '0.74rem',
                  color: 'var(--espresso-soft)',
                  lineHeight: 1.55,
                  paddingInline: '0.15rem',
                }}
              >
                <Truck
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  style={{ color: 'var(--champagne)', marginTop: '0.18rem', flexShrink: 0 }}
                />
                <p style={{ margin: 0 }}>
                  Delivery timelines and shipping costs depend on tailoring requirements and
                  destination and are confirmed personally during your enquiry.{' '}
                  <Link
                    to="/shipping-and-returns"
                    style={{
                      color: 'var(--wine)',
                      textDecoration: 'underline',
                      textUnderlineOffset: '3px',
                    }}
                  >
                    Shipping &amp; Returns
                  </Link>
                </p>
              </div>

              {/* Specification & Care Accordion */}
              <div style={{ borderTop: '1px solid var(--cream-deep)' }}>
                {accordionItems.map((row) => {
                  const isOpen = openSection === row.id;
                  return (
                    <div key={row.id} className="accordion-row">
                      <button
                        type="button"
                        className="accordion-trigger"
                        aria-expanded={isOpen}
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

      {/* Enquiry Form Section */}
      <section id="product-enquiry-section" className="section surface-cream">
        <div className="container-narrow">
          <div style={{ marginBottom: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <p className="eyebrow eyebrow--dark">Personal Consultation</p>
            <h2 className="heading-lg">Enquire About {creation.name}</h2>
          </div>
          <EnquiryForm
            productName={creation.name}
            preferredSize={isClothing ? selectedSize : ''}
            department={creation.department}
            defaultInterest="Specific Creation Preview"
            compact
          />
        </div>
      </section>

      {/* Cross-Category Pairing ("Style It With") */}
      {pairedItems.length > 0 && (
        <section className="section surface-ivory" style={{ paddingBottom: 'clamp(4rem, 6vw, 5rem)' }}>
          <div className="container">
            <StageReveal>
              <div style={{ marginBottom: '1.5rem' }}>
                <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.45rem' }}>
                  Complete the Look
                </p>
                <h2 className="heading-lg">
                  {isClothing ? 'Pair With Jewellery & Accessories' : 'Style With Women’s Fashion'}
                </h2>
              </div>
            </StageReveal>
            <div className="grid-products">
              {pairedItems.map((item, idx) => (
                <ProductCard key={item.id} item={item} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      {isClothing && (
        <SizeGuideDrawer
          open={sizeGuideOpen}
          onClose={() => setSizeGuideOpen(false)}
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
          collection={collectionTitle}
        />
      )}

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
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '0.92rem', color: 'var(--espresso)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {creation.name}
              </p>
              <p style={{ fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--umber)' }}>
                {isClothing ? `Size: ${selectedSize}` : collectionTitle}
              </p>
            </div>
            <div style={{ display: 'inline-flex', gap: '0.45rem', flexShrink: 0 }}>
              <WhatsAppEnquiryButton message={whatsappMessage} label="WhatsApp" variant="card" subjectTitle={creation.name} />
              <a href="#product-enquiry-section" className="btn btn-primary" style={{ minHeight: 38, padding: '0.45rem 0.9rem', fontSize: '0.64rem' }}>
                Enquire
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
