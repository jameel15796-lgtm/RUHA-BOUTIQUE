import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Globe,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';
import { type GarmentSize } from '../data/catalog';
import { useCatalog } from '../context/CatalogContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/EnquiryBagContext';
import {
  formatPriceMinor,
  getDisplaySizeLabel,
  getEffectiveSaleMode,
  getProductVariants,
  isProductOnlinePurchasable,
  resolveProductPrice,
  resolveProductStock,
} from '../lib/commerce';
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
  const navigate = useNavigate();
  const { items: catalogItems, findBySlug } = useCatalog();
  const creation = findBySlug(slug);
  const { isSaved, toggleSaved } = useWishlist();
  const { addBagItem, setDrawerOpen: setBagOpen } = useCart();

  const variants = useMemo(
    () => (creation ? getProductVariants(creation) : []),
    [creation],
  );
  const firstAvailableSize = useMemo(() => {
    const avail = variants.find((v) => v.stockQuantity === null || v.stockQuantity > 0);
    return (avail?.size || variants[0]?.size || 'M') as GarmentSize;
  }, [variants]);

  const [selectedSize, setSelectedSize] = useState<GarmentSize>(firstAvailableSize);
  const [quantity, setQuantity] = useState<number>(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState<number>(0);
  const [openSection, setOpenSection] = useState<string>('');
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    setSelectedSize(firstAvailableSize);
    setQuantity(1);
    setGalleryIndex(0);
    setOpenSection('');
    if (creation) {
      document.title = `${creation.name} — RUHA BOUTIQUE`;
    } else {
      document.title = 'Creation Not Found — RUHA BOUTIQUE';
    }
  }, [creation, firstAvailableSize]);

  useEffect(() => {
    const onScroll = () => setShowStickyBar(window.scrollY > 560);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!creation) {
    return (
      <PageTransition>
        <section className="section surface-ivory">
          <div
            className="container-narrow"
            style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}
          >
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
  const showSizeSelector = variants.length > 0;
  const saved = isSaved(creation.id);
  const collectionTitle =
    creation.collection.charAt(0).toUpperCase() + creation.collection.slice(1);
  const activeSize = showSizeSelector ? selectedSize : undefined;
  const price = resolveProductPrice(creation, activeSize);
  const stock = resolveProductStock(creation, activeSize);
  const saleMode = getEffectiveSaleMode(creation);
  const onlinePurchasable = isProductOnlinePurchasable(creation, activeSize);
  const isCustomOrWholesale = saleMode === 'custom_made' || saleMode === 'wholesale';
  const maxQty = stock.quantity !== null && stock.quantity > 0 ? Math.min(stock.quantity, 99) : 20;
  const clampedQty = Math.min(Math.max(1, quantity), maxQty);
  const lineTotalFormatted =
    price.priceMinor !== null ? formatPriceMinor(price.priceMinor * clampedQty, price.currencyCode) : null;

  const disabledSizes = variants
    .filter((v) => typeof v.stockQuantity === 'number' && v.stockQuantity <= 0)
    .map((v) => v.size);

  const lengthLabelMap: Record<string, string> = {
    short: 'Short length',
    'knee-length': 'Knee-length',
    midi: 'Midi length',
    long: 'Long length',
  };

  const highlights: string[] = isClothing
    ? [
        [
          creation.dressLength ? lengthLabelMap[creation.dressLength] : collectionTitle,
          creation.colorSummary,
        ]
          .filter(Boolean)
          .join(' · '),
        variants.length > 0
          ? `Available sizes: ${variants.map((v) => getDisplaySizeLabel(v.size)).join(', ')}`
          : 'Sizing guidance confirmed individually upon enquiry',
        'Fabric, embroidery details & tailoring confirmed before dispatch',
      ]
    : [
        creation.components && creation.components.length > 0
          ? `Includes: ${creation.components.join(' · ')}`
          : `${collectionTitle} · ${creation.referenceCode}`,
        creation.colorSummary
          ? `Tone / finish: ${creation.colorSummary}`
          : 'Finish direction confirmed upon enquiry',
        'Material, finish, weight & dimensions verified before dispatch',
      ];

  const pairedItems = catalogItems
    .filter((item) =>
      isClothing
        ? item.department !== 'clothing' && item.featured
        : item.department === 'clothing' && item.featured,
    )
    .slice(0, 4);

  const whatsappMessage = buildWhatsAppProductMessage({
    name: `${creation.name}${clampedQty > 1 ? ` (Qty: ${clampedQty})` : ''}`,
    category: `${collectionTitle}${
      creation.division
        ? ` — ${creation.division === 'everyday' ? 'Regular Range' : 'Premium Range'}`
        : ''
    }${saleMode === 'wholesale' ? ' · Wholesale' : saleMode === 'custom_made' ? ' · Custom Made' : ''}`,
    referenceCode: creation.referenceCode,
    url: getAbsoluteProductUrl(creation.slug),
    size: activeSize ? getDisplaySizeLabel(activeSize) : undefined,
    colorSummary: creation.colorSummary,
  });

  const accordionItems = [
    {
      id: 'description',
      title: 'Description & Highlights',
      body: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <p className="accordion-content" style={{ paddingBottom: 0 }}>
            {creation.description}
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {highlights.map((point) => (
              <li
                key={point}
                style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: 'var(--text-xs)', color: 'var(--espresso-soft)' }}
              >
                <Check size={13} strokeWidth={1.8} style={{ color: 'var(--champagne)', marginTop: 2, flexShrink: 0 }} />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          {creation.occasions.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', paddingTop: '0.2rem' }}>
              {creation.occasions.map((occ) => (
                <Link
                  key={occ}
                  to={`/collections?occasion=${occ}`}
                  className="filter-chip"
                  style={{ minHeight: 24, fontSize: '0.58rem' }}
                >
                  {occ.replace('-', ' ')}
                </Link>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'details',
      title: isClothing ? 'Craftsmanship & Fabric' : 'Material, Finish & Dimensions',
      body: (
        <p className="accordion-content">
          {isClothing
            ? `${creation.craftsmanshipNote} ${creation.embroideryStatus} Fabric: ${creation.fabricStatus}`
            : `Material: ${creation.materialStatus || 'Confirmed upon enquiry.'} Finish: ${creation.finishStatus || 'Confirmed upon enquiry.'} Stones: ${creation.stoneDetailsStatus || 'Confirmed upon enquiry.'} Dimensions: ${creation.dimensionsStatus || 'Confirmed upon enquiry.'} Weight: ${creation.weightStatus || 'Confirmed upon enquiry.'}`}
        </p>
      ),
    },
    {
      id: 'care',
      title: 'Care & Preservation',
      body: (
        <p className="accordion-content">
          {creation.careInstructions ||
            'Professional dry cleaning is recommended for embroidered occasion wear once final fabric is confirmed. Store folded in breathable cotton or muslin away from direct sunlight, moisture, and perfume sprays.'}
        </p>
      ),
    },
    {
      id: 'shipping',
      title: 'Shipping, Stock & Transparency',
      body: (
        <p className="accordion-content">
          {creation.availabilityStatus} Delivery timelines and shipping costs depend on tailoring
          requirements and destination and are confirmed personally before dispatch.{' '}
          <Link to="/shipping-and-returns" style={{ color: 'var(--wine)', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
            Shipping &amp; Returns
          </Link>
        </p>
      ),
    },
    {
      id: 'custom',
      title: 'Custom Orders & Wholesale',
      body: (
        <p className="accordion-content">
          Need custom sizing, bespoke colour/embroidery adjustments, or wholesale quantities?
          Reach our atelier directly on WhatsApp or use the{' '}
          <a href="#product-enquiry-section" style={{ color: 'var(--wine)', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
            Enquiry Form
          </a>{' '}
          below for dedicated consultation.
        </p>
      ),
    },
  ];

  const handleSizeSelect = (nextSize: GarmentSize) => {
    setSelectedSize(nextSize);
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (stock.kind === 'out_of_stock') return;
    addBagItem(
      creation.id,
      activeSize,
      clampedQty,
      stock.quantity !== null ? stock.quantity : undefined,
    );
    setBagOpen(true);
  };

  const handleBuyNow = () => {
    if (stock.kind === 'out_of_stock') return;
    addBagItem(
      creation.id,
      activeSize,
      clampedQty,
      stock.quantity !== null ? stock.quantity : undefined,
    );
    setBagOpen(false);
    navigate('/checkout');
  };

  const stockDotColor =
    stock.kind === 'in_stock'
      ? 'var(--success)'
      : stock.kind === 'low_stock'
        ? 'var(--wine)'
        : stock.kind === 'out_of_stock'
          ? 'var(--error)'
          : 'var(--champagne)';

  return (
    <PageTransition>
      {/* Minimal Breadcrumb */}
      <div className="surface-cream" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
        <div
          className="container"
          style={{
            paddingBlock: '0.6rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <nav
            aria-label="Breadcrumb"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: 'var(--text-xs)', color: 'var(--umber)' }}
          >
            <Link to="/">Home</Link>
            <ChevronRight size={12} />
            <Link
              to={
                creation.department === 'jewellery'
                  ? '/jewellery'
                  : creation.department === 'accessories'
                    ? '/accessories'
                    : '/collections'
              }
            >
              {collectionTitle}
            </Link>
            <ChevronRight size={12} />
            <span style={{ color: 'var(--espresso)' }}>{creation.referenceCode}</span>
          </nav>
          <span className="caption-meta" style={{ fontSize: '0.6rem', color: 'var(--umber)' }}>
            {creation.division === 'everyday'
              ? 'Regular Range'
              : creation.division === 'signature'
                ? 'Premium Range'
                : creation.department}
          </span>
        </div>
      </div>

      {/* Main Minimal Luxury PDP */}
      <section className="section-compact surface-ivory">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))',
              gap: 'clamp(1.75rem, 5vw, 4rem)',
              alignItems: 'start',
            }}
          >
            {/* Left: Gallery */}
            <ProductImageGallery
              images={creation.images}
              productName={creation.name}
              badgeLabel={creation.badgeLabel}
              controlledIndex={galleryIndex}
              onIndexChange={setGalleryIndex}
            />

            {/* Right: Focused Purchase Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', maxWidth: '520px' }}>
              {/* Title + Save */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                  <span className="caption-meta" style={{ fontSize: '0.66rem', color: 'var(--champagne)', letterSpacing: '0.12em' }}>
                    {creation.referenceCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleSaved(creation.id)}
                    aria-pressed={saved}
                    className={`filter-chip ${saved ? 'filter-chip--active' : ''}`}
                    style={{ minHeight: 30 }}
                  >
                    <Heart size={13} fill={saved ? 'currentColor' : 'none'} />
                    <span>{saved ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                <h1 className="heading-xl" style={{ lineHeight: 1.12 }}>
                  {creation.name}
                </h1>
              </div>

              {/* Prominent Price + Stock Status */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem',
                  paddingBottom: '0.9rem',
                  borderBottom: '1px solid var(--cream-deep)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontFamily: price.formatted ? 'var(--font-sans)' : 'var(--font-serif)',
                      fontSize: price.formatted ? 'clamp(1.35rem, 2.5vw, 1.65rem)' : '1.25rem',
                      fontWeight: 600,
                      color: price.formatted ? 'var(--espresso)' : 'var(--wine)',
                      letterSpacing: price.formatted ? '0.01em' : '0.02em',
                    }}
                  >
                    {price.label}
                  </span>
                  {price.formatted && (
                    <span className="caption-meta" style={{ fontSize: '0.62rem', color: 'var(--umber)' }}>
                      {price.isDemoPrice
                        ? 'Temporary demo price · Editable in Admin · Online payment only'
                        : 'Online payment only · No Cash on Delivery'}
                    </span>
                  )}
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span
                    aria-hidden="true"
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '999px',
                      backgroundColor: stockDotColor,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 500,
                      color:
                        stock.kind === 'out_of_stock'
                          ? 'var(--error)'
                          : stock.kind === 'in_stock'
                            ? 'var(--success)'
                            : 'var(--umber)',
                    }}
                  >
                    {stock.label}
                  </span>
                </div>
              </div>

              {/* Concise 1-sentence note */}
              <p className="prose-body" style={{ fontSize: 'var(--text-sm)', lineHeight: 1.6, margin: 0 }}>
                {creation.shortNote}
              </p>

              {/* Size Selector (XS–5XL, Saree Free Size / Blouse, Jewellery / Accessories) */}
              {showSizeSelector && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                    <span className="field-label" style={{ fontSize: '0.7rem' }}>
                      {creation.collection === 'sarees' ? 'Drape / Blouse Option:' : 'Size:'}{' '}
                      <strong style={{ color: 'var(--espresso)' }}>
                        {getDisplaySizeLabel(selectedSize)}
                      </strong>
                    </span>
                    {isClothing && (
                      <button
                        type="button"
                        onClick={() => setSizeGuideOpen(true)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontSize: '0.68rem',
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase',
                          color: 'var(--wine)',
                          textDecoration: 'underline',
                          textUnderlineOffset: '3px',
                          minHeight: 32,
                        }}
                      >
                        <Ruler size={13} strokeWidth={1.5} /> <span>Size Guide</span>
                      </button>
                    )}
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Select size"
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        creation.collection === 'sarees'
                          ? 'repeat(auto-fill, minmax(105px, 1fr))'
                          : 'repeat(auto-fill, minmax(56px, 1fr))',
                      gap: '0.45rem',
                    }}
                  >
                    {variants.map((variant) => {
                      const isActive = selectedSize === variant.size;
                      const outOfStock =
                        typeof variant.stockQuantity === 'number' && variant.stockQuantity <= 0;
                      const label = getDisplaySizeLabel(variant.size);
                      return (
                        <motion.button
                          key={variant.size}
                          type="button"
                          role="radio"
                          aria-checked={isActive}
                          aria-disabled={outOfStock}
                          disabled={outOfStock}
                          onClick={() => handleSizeSelect(variant.size)}
                          whileTap={outOfStock ? undefined : SQUASH_STRETCH_TAP}
                          transition={SPRING_SNAPPY}
                          style={{
                            minHeight: 44,
                            paddingInline: '0.4rem',
                            border: isActive
                              ? '1.5px solid var(--espresso)'
                              : '1px solid var(--stone)',
                            backgroundColor: isActive ? 'var(--espresso)' : 'transparent',
                            color: isActive
                              ? 'var(--ivory)'
                              : outOfStock
                                ? 'var(--stone)'
                                : 'var(--espresso)',
                            textDecoration: outOfStock ? 'line-through' : 'none',
                            opacity: outOfStock ? 0.55 : 1,
                            cursor: outOfStock ? 'not-allowed' : 'pointer',
                            fontSize: '0.72rem',
                            fontWeight: isActive ? 600 : 500,
                            letterSpacing: '0.08em',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.2rem',
                          }}
                        >
                          <span>{label}</span>
                          {isActive && !outOfStock && (
                            <ConfirmationBloom>
                              <Check size={11} strokeWidth={2.2} />
                            </ConfirmationBloom>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity Selector + Live Subtotal */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className="field-label" style={{ fontSize: '0.7rem' }}>Qty</span>
                  <div
                    role="group"
                    aria-label="Quantity"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      border: '1px solid var(--stone)',
                      backgroundColor: 'var(--ivory-elevated)',
                    }}
                  >
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={clampedQty <= 1 || stock.kind === 'out_of_stock'}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      style={{
                        width: 40,
                        height: 40,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--espresso)',
                        opacity: clampedQty <= 1 || stock.kind === 'out_of_stock' ? 0.4 : 1,
                      }}
                    >
                      <Minus size={14} strokeWidth={1.6} />
                    </button>
                    <span
                      aria-live="polite"
                      style={{
                        minWidth: 34,
                        textAlign: 'center',
                        fontSize: '0.86rem',
                        fontWeight: 500,
                        color: 'var(--espresso)',
                      }}
                    >
                      {clampedQty}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={clampedQty >= maxQty || stock.kind === 'out_of_stock'}
                      onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                      style={{
                        width: 40,
                        height: 40,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--espresso)',
                        opacity: clampedQty >= maxQty || stock.kind === 'out_of_stock' ? 0.4 : 1,
                      }}
                    >
                      <Plus size={14} strokeWidth={1.6} />
                    </button>
                  </div>
                </div>

                {lineTotalFormatted && (
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--espresso)', fontWeight: 500, margin: 0 }}>
                    Total: <strong>{lineTotalFormatted}</strong>
                  </p>
                )}
              </div>

              {/* Primary Purchase & WhatsApp Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {!isCustomOrWholesale && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: '0.55rem' }}>
                    <button
                      type="button"
                      disabled={stock.kind === 'out_of_stock'}
                      onClick={handleAddToCart}
                      className="btn btn-primary"
                      style={{
                        width: '100%',
                        opacity: stock.kind === 'out_of_stock' ? 0.5 : 1,
                        cursor: stock.kind === 'out_of_stock' ? 'not-allowed' : 'pointer',
                      }}
                    >
                      <ShoppingBag size={15} strokeWidth={1.6} />
                      <span>
                        {stock.kind === 'out_of_stock'
                          ? 'Out of Stock'
                          : price.formatted
                            ? 'Add to Cart'
                            : 'Add to Bag'}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={stock.kind === 'out_of_stock'}
                      onClick={handleBuyNow}
                      className="btn btn-outline"
                      style={{
                        width: '100%',
                        borderColor: 'var(--espresso)',
                        opacity: stock.kind === 'out_of_stock' ? 0.5 : 1,
                        cursor: stock.kind === 'out_of_stock' ? 'not-allowed' : 'pointer',
                      }}
                    >
                      <Zap size={14} strokeWidth={1.6} />
                      <span>{onlinePurchasable ? 'Buy Now' : 'Buy Now'}</span>
                    </button>
                  </div>
                )}

                <WhatsAppEnquiryButton
                  message={whatsappMessage}
                  label={
                    saleMode === 'wholesale'
                      ? 'Wholesale Enquiry on WhatsApp'
                      : saleMode === 'custom_made'
                        ? 'Custom Order Enquiry on WhatsApp'
                        : isClothing
                          ? `WhatsApp Enquiry (${getDisplaySizeLabel(selectedSize)})`
                          : 'WhatsApp Enquiry'
                  }
                  variant={isCustomOrWholesale ? 'whatsapp' : 'outline'}
                  fullWidth
                  subjectTitle={creation.name}
                />
              </div>

              {/* Compact Trust Line */}
              <div
                aria-label="Boutique assurances"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.5rem 1.15rem',
                  fontSize: '0.68rem',
                  color: 'var(--umber)',
                  paddingTop: '0.2rem',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Sparkles size={12} style={{ color: 'var(--champagne)' }} /> Legacy Since 1986
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <ShieldCheck size={12} style={{ color: 'var(--champagne)' }} /> Specs Verified First
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Truck size={12} style={{ color: 'var(--champagne)' }} />{' '}
                  <Link to="/shipping-and-returns" style={{ textDecoration: 'underline', textUnderlineOffset: '2px' }}>
                    Returns &amp; Exchanges
                  </Link>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Globe size={12} style={{ color: 'var(--champagne)' }} /> IN · UK · US · CA · AU
                </span>
              </div>

              {/* Expandable Secondary Details (keeps hero clean while preserving all info) */}
              <div style={{ borderTop: '1px solid var(--cream-deep)', marginTop: '0.35rem' }}>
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
                          transition={{ duration: 0.24, ease: EASE_SILK }}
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
                            transition={{ duration: 0.26, ease: EASE_SILK }}
                            style={{ overflow: 'hidden' }}
                          >
                            <div style={{ paddingBottom: '1rem' }}>{row.body}</div>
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

      {/* Enquiry Form (Custom / Wholesale / General Consultation) */}
      <section id="product-enquiry-section" className="section surface-cream">
        <div className="container-narrow">
          <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <p className="eyebrow eyebrow--dark">Custom, Wholesale &amp; Consultation</p>
            <h2 className="heading-lg">Enquire About {creation.name}</h2>
          </div>
          <EnquiryForm
            productName={creation.name}
            preferredSize={activeSize ? getDisplaySizeLabel(activeSize) : ''}
            department={creation.department}
            defaultInterest={saleMode === 'wholesale' ? 'Wholesale Enquiry' : 'Specific Creation Preview'}
            compact
          />
        </div>
      </section>

      {/* Cross-Category Pairing */}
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
          availableSizes={variants.map((v) => v.size)}
          disabledSizes={disabledSizes}
          onSelectSize={handleSizeSelect}
          collection={collectionTitle}
        />
      )}

      {/* Sticky Mobile Bottom Bar */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: EASE_SILK }}
            className="mobile-sticky-enquiry"
            aria-label="Quick purchase actions"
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
              <p style={{ fontSize: '0.66rem', color: price.formatted ? 'var(--espresso)' : 'var(--wine)', fontWeight: 500 }}>
                {price.label}
                {activeSize ? ` · ${getDisplaySizeLabel(activeSize)}` : ''}
              </p>
            </div>
            <div style={{ display: 'inline-flex', gap: '0.45rem', flexShrink: 0 }}>
              {isCustomOrWholesale ? (
                <WhatsAppEnquiryButton
                  message={whatsappMessage}
                  label="WhatsApp"
                  variant="card"
                  subjectTitle={creation.name}
                />
              ) : (
                <>
                  <button
                    type="button"
                    disabled={stock.kind === 'out_of_stock'}
                    onClick={handleAddToCart}
                    className="btn btn-primary"
                    style={{ minHeight: 38, padding: '0.45rem 0.9rem', fontSize: '0.64rem' }}
                  >
                    {price.formatted ? 'Add to Cart' : 'Add to Bag'}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
