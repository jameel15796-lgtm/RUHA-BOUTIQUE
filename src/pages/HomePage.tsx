import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import {
  ACCESSORIES_SUBCATEGORIES,
  CRAFT_MACRO_IMAGE,
  CREATIONS,
  HERO_IMAGE,
  JEWELLERY_SUBCATEGORIES,
  JOURNAL_THEMES,
  OCCASIONS,
} from '../data/catalog';
import {
  buildWhatsAppCollectionMessage,
  getAbsoluteCurrentUrl,
} from '../config/whatsapp';
import {
  EditorialPhotoFrame,
  PageTransition,
  StageReveal,
} from '../components/MotionPrimitives';
import { HeroCarousel, HeroSlide } from '../components/HeroCarousel';
import { HorizontalCarousel } from '../components/HorizontalCarousel';
import { ProductCard } from '../components/ProductCard';
import { WhatsAppEnquiryButton } from '../components/WhatsAppEnquiryButton';

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'heirloom-revival',
    eyebrow: 'Women’s Fashion · Jewellery · Accessories',
    headline: 'Quiet Heirloom',
    headlineItalic: 'Elegance, Revived',
    description:
      'Accessible daily grace and exclusive hand-embroidered occasion wear — carrying forward a 25-year family legacy revived after ~10 years.',
    image: HERO_IMAGE,
    imageAlt: 'Warm ivory and champagne-gold embroidered Indian suit inside a sunlit sandstone courtyard',
    imagePosition: '76% 22%',
    ctaLabel: 'Explore Women’s Fashion',
    ctaTo: '/collections?department=clothing',
    secondaryLabel: 'Shop Jewellery',
    secondaryTo: '/jewellery',
  },
  {
    id: 'everyday-edit',
    eyebrow: 'The Everyday Edit',
    headline: 'Refined Ease,',
    headlineItalic: 'Every Single Day',
    description:
      'Breathable cotton outfits, kurta sets, casual sarees, and softly detailed suits designed with the same calm luxury as our occasion wear.',
    image: '/images/product-suit-01.jpg',
    imageAlt: 'Ivory and sand embroidered everyday suit framed in soft daylight',
    imagePosition: '50% 18%',
    ctaLabel: 'Shop Everyday Edit',
    ctaTo: '/everyday-edit',
    secondaryLabel: 'Browse Suits',
    secondaryTo: '/collections?department=clothing&category=suits',
  },
  {
    id: 'signature-lehengas',
    eyebrow: 'The Signature Collection',
    headline: 'Handcrafted for',
    headlineItalic: 'Milestone Moments',
    description:
      'Statement lehengas, luxury sarees, and embroidered suits shaped alongside skilled artisans connected with Lucknow and Chandigarh.',
    image: '/images/collection-lehengas.jpg',
    imageAlt: 'Deep wine bridal lehenga ensemble presented in warm gallery lighting',
    imagePosition: '55% 18%',
    ctaLabel: 'View Signature Collection',
    ctaTo: '/signature-collection',
    secondaryLabel: 'Shop by Occasion',
    secondaryTo: '/occasions',
  },
];

const CIRCLE_CATEGORIES = [
  { label: 'Suits', image: '/images/collection-suits.jpg', to: '/collections?department=clothing&category=suits' },
  { label: 'Kurta Sets', image: '/images/product-suit-01.jpg', to: '/collections?department=clothing&division=everyday&sub=kurta-sets' },
  { label: 'Lehengas', image: '/images/collection-lehengas.jpg', to: '/collections?department=clothing&category=lehengas' },
  { label: 'Sarees', image: '/images/collection-sarees.jpg', to: '/collections?department=clothing&category=sarees' },
  { label: 'Bridal', image: '/images/ref-lehenga-ivory-couture.jpg', to: '/collections?occasion=bridal' },
  { label: 'Jewellery', image: '/images/placeholder-necklace.svg', to: '/jewellery' },
  { label: 'Earrings & Jhumkas', image: '/images/placeholder-earrings.svg', to: '/collections?department=jewellery&sub=jhumkas' },
  { label: 'Accessories', image: '/images/placeholder-accessories.svg', to: '/accessories' },
];

const EVERYDAY_CARDS = [
  {
    title: 'Everyday Suits',
    subtitle: 'Effortless daily poise',
    image: '/images/product-suit-01.jpg',
    to: '/collections?department=clothing&division=everyday&sub=everyday-suits',
  },
  {
    title: 'Kurta Sets',
    subtitle: 'Tailored paired silhouettes',
    image: '/images/collection-suits.jpg',
    to: '/collections?department=clothing&division=everyday&sub=kurta-sets',
  },
  {
    title: 'Cotton Outfits',
    subtitle: 'Breathable natural weaves',
    image: '/images/product-suit-02.jpg',
    to: '/collections?department=clothing&division=everyday&sub=cotton-outfits',
  },
  {
    title: 'Casual Sarees',
    subtitle: 'Lightweight fluid drapes',
    image: '/images/collection-sarees.jpg',
    to: '/collections?department=clothing&division=everyday&sub=casual-sarees',
  },
  {
    title: 'Lightly Embroidered',
    subtitle: 'Subtle festive accents',
    image: '/images/product-suit-01-detail.jpg',
    to: '/collections?department=clothing&division=everyday&sub=lightly-embroidered',
  },
];

const BEST_SELLER_CODES = [
  'RB-ST-03',
  'RB-SR-02',
  'RB-LH-04',
  'RB-JW-01',
  'RB-ST-04',
  'RB-JW-03',
];

const GALLERY_TILES = [
  { src: '/images/social-detail-01.jpg', alt: 'Embroidered sheer drape folded beside antique textile tools', to: '/craftsmanship' },
  { src: '/images/product-suit-01-detail.jpg', alt: 'Ivory tonal embroidery macro study on cuffed sleeve', to: '/collections?department=clothing&category=suits' },
  { src: '/images/craft-atelier-table.jpg', alt: 'Atelier worktable laid with embroidery threads and muslin swatches', to: '/our-story' },
  { src: '/images/collection-sarees.jpg', alt: 'Fluid cream and gold bordered saree editorial portrait', to: '/collections?department=clothing&category=sarees' },
  { src: '/images/collection-suits.jpg', alt: 'Minimalist Indian occasion suit study in warm neutral light', to: '/everyday-edit' },
  { src: '/images/product-lehenga-02.jpg', alt: 'Embroidered lehenga skirt texture study in natural daylight', to: '/signature-collection' },
];

export function HomePage() {
  useEffect(() => {
    document.title = 'RUHA BOUTIQUE — Women’s Fashion, Jewellery & Accessories';
  }, []);

  const signatureItems = CREATIONS.filter(
    (c) => c.department === 'clothing' && c.division === 'signature' && c.featured,
  ).concat(
    CREATIONS.filter(
      (c) => c.department === 'clothing' && c.division === 'signature' && !c.featured,
    ).slice(0, 2),
  ).slice(0, 6);

  const bestSellerItems = BEST_SELLER_CODES.map((code) =>
    CREATIONS.find((c) => c.referenceCode === code),
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

  const newArrivals = CREATIONS.filter((c) => c.newEdition).slice(0, 8);

  const jewelleryTallCards = [
    {
      title: 'Earrings & Jhumkas',
      cta: 'Explore Earrings',
      image: '/images/placeholder-earrings.svg',
      to: '/collections?department=jewellery&sub=jhumkas',
    },
    {
      title: 'Necklaces & Sets',
      cta: 'Explore Necklaces',
      image: '/images/placeholder-necklace.svg',
      to: '/collections?department=jewellery&sub=necklaces-sets',
    },
    {
      title: 'Bridal & Bangles',
      cta: 'Explore Bridal Sets',
      image: '/images/placeholder-bridal-jewellery.svg',
      to: '/collections?department=jewellery&sub=bridal-jewellery',
    },
  ];

  const primaryOccasions = ['everyday', 'festive', 'wedding-guest', 'mehendi', 'sangeet', 'reception', 'bridal'];

  return (
    <PageTransition>
      {/* 2. Hero Banner Carousel */}
      <HeroCarousel slides={HERO_SLIDES} />

      {/* 3. Shop By Category — Circular Portrait Strip */}
      <section className="section-compact surface-ivory" aria-labelledby="circle-category-heading">
        <div className="container">
          <div className="section-heading-center">
            <h2 id="circle-category-heading" className="heading-lg">
              Shop By Category
            </h2>
          </div>

          <HorizontalCarousel ariaLabel="Shop by category" trackClassName="category-circle-row">
            {CIRCLE_CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                to={cat.to}
                className="category-circle"
              >
                <div className="category-circle__frame">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    loading="eager"
                    decoding="async"
                    className="frame-cover-img category-circle__img"
                    style={{ objectPosition: '50% 18%' }}
                  />
                </div>
                <span className="category-circle__label">{cat.label}</span>
              </Link>
            ))}
          </HorizontalCarousel>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.35rem' }}>
            <Link to="/collections" className="btn btn-outline" style={{ minHeight: 40, padding: '0.45rem 2.1rem' }}>
              View All
            </Link>
          </div>
        </div>
      </section>

      {/* 4. The Everyday Edit — Horizontal Editorial Carousel */}
      <section className="section-compact surface-ivory" aria-labelledby="everyday-edit-heading">
        <div className="container">
          <div className="split-heading split-heading--row" style={{ marginBottom: '1.1rem' }}>
            <div>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.35rem' }}>
                Accessible &amp; Refined
              </p>
              <h2 id="everyday-edit-heading" className="heading-lg">
                The Everyday Edit
              </h2>
            </div>
            <Link to="/everyday-edit" className="btn-text">
              <span>Explore All</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <HorizontalCarousel ariaLabel="The Everyday Edit" trackClassName="editorial-card-row">
            {EVERYDAY_CARDS.map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className="editorial-overlay-card touch-zoom-trigger"
              >
                <div className="editorial-overlay-card__frame touch-zoom-frame">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    decoding="async"
                    className="frame-cover-img touch-zoom-img"
                    style={{ objectPosition: '50% 18%' }}
                  />
                  <div className="editorial-overlay-card__scrim" aria-hidden="true" />
                  <div className="editorial-overlay-card__copy">
                    <h3>{card.title}</h3>
                    <p>{card.subtitle}</p>
                    <span className="editorial-overlay-card__cta">Explore</span>
                  </div>
                </div>
              </Link>
            ))}
          </HorizontalCarousel>
        </div>
      </section>

      {/* 5. The Signature Collection — Warm Cream Split Feature Panel */}
      <section className="section-compact surface-ivory" aria-labelledby="signature-panel-heading">
        <div className="container">
          <div className="cream-feature-panel">
            <div className="cream-feature-panel__intro">
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.35rem' }}>
                Exclusive Craft
              </p>
              <h2 id="signature-panel-heading" className="heading-lg">
                The Signature Collection
              </h2>
              <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
                Hand-embroidered suits, designer lehengas, luxury sarees, and occasion ensembles
                developed with artisans in Lucknow &amp; Chandigarh.
              </p>
              <Link to="/signature-collection" className="btn btn-outline" style={{ alignSelf: 'flex-start', marginTop: '0.4rem' }}>
                Explore More
              </Link>
            </div>

            <div className="cream-feature-panel__carousel">
              <HorizontalCarousel ariaLabel="The Signature Collection" trackClassName="signature-white-row">
                {signatureItems.map((item) => (
                  <Link
                    key={item.id}
                    to={`/product/${item.slug}`}
                    className="signature-white-card touch-zoom-trigger"
                  >
                    <div className="signature-white-card__frame touch-zoom-frame">
                      <img
                        src={item.images[0].src}
                        alt={item.images[0].alt}
                        loading="lazy"
                        decoding="async"
                        className="frame-cover-img touch-zoom-img"
                        style={{ objectPosition: '50% 18%' }}
                      />
                    </div>
                    <div className="signature-white-card__meta">
                      <h3>{item.name}</h3>
                      <span>{item.collection.charAt(0).toUpperCase() + item.collection.slice(1)} · View</span>
                    </div>
                  </Link>
                ))}
              </HorizontalCarousel>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Editorial Campaign Storytelling Banner */}
      <section className="section-compact surface-ivory" aria-labelledby="campaign-banner-heading">
        <div className="container">
          <Link to="/our-story" className="editorial-banner touch-zoom-trigger">
            <div className="editorial-banner__frame touch-zoom-frame">
              <img
                src="/images/heritage-story.jpg"
                alt="Heirloom Indian embroidery atelier scene representing the RUHA BOUTIQUE family revival"
                loading="lazy"
                decoding="async"
                className="frame-cover-img touch-zoom-img"
                style={{ objectPosition: '50% 35%' }}
              />
              <div className="editorial-banner__scrim" aria-hidden="true" />
              <span className="editorial-banner__badge">RUHA · Atelier Stories</span>
              <div className="editorial-banner__copy">
                <p className="eyebrow" style={{ color: 'var(--champagne-light)', marginBottom: '0.35rem' }}>
                  Family Heritage
                </p>
                <h2 id="campaign-banner-heading" className="heading-lg" style={{ color: 'var(--ivory)' }}>
                  Twenty-Five Years of Legacy, <em>Quietly Revived</em>
                </h2>
                <span className="btn-text btn-text--light" style={{ marginTop: '0.35rem' }}>
                  <span>Read Our Story</span>
                  <ArrowRight size={14} strokeWidth={1.5} />
                </span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* 7. Best Seller Collection — Curated Product Showcase */}
      <section className="section-compact surface-ivory" aria-labelledby="best-seller-heading">
        <div className="container">
          <div className="split-heading split-heading--row" style={{ marginBottom: '1.15rem' }}>
            <div>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.35rem' }}>
                Curated Selection
              </p>
              <h2 id="best-seller-heading" className="heading-lg">
                Best Seller Collection
              </h2>
              <p
                className="prose-body"
                style={{ fontSize: 'var(--text-sm)', marginTop: '0.3rem', maxWidth: '48ch' }}
              >
                Discover our most popular styles.
              </p>
            </div>
            <Link to="/collections" className="btn-text">
              <span>Explore All</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <HorizontalCarousel ariaLabel="Best Seller Collection" trackClassName="product-carousel-row">
            {bestSellerItems.map((item, idx) => (
              <div key={item.id} className="product-carousel-slot">
                <ProductCard item={item} index={idx} variant="carousel" animateOnMount />
              </div>
            ))}
          </HorizontalCarousel>
        </div>
      </section>

      {/* 8. Shop By Occasion — Asymmetric Bento Mosaic */}
      <section className="section-compact surface-ivory" aria-labelledby="occasions-bento-heading">
        <div className="container">
          <div className="split-heading split-heading--row" style={{ marginBottom: '1.1rem' }}>
            <div>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.35rem' }}>
                Clothing &amp; Jewellery Together
              </p>
              <h2 id="occasions-bento-heading" className="heading-lg">
                Shop By Occasion
              </h2>
            </div>
            <Link to="/occasions" className="btn-text">
              <span>All Occasions</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="occasion-bento">
            <Link to="/collections?occasion=festive" className="occasion-bento__tile occasion-bento__tile--tall touch-zoom-trigger">
              <div className="occasion-bento__frame touch-zoom-frame">
                <img src="/images/collection-suits.jpg" alt="Festive Celebration Suits" loading="lazy" className="frame-cover-img touch-zoom-img" style={{ objectPosition: '50% 18%' }} />
                <div className="occasion-tile__scrim" aria-hidden="true" />
                <span className="occasion-bento__label">Festive &amp; Celebration</span>
              </div>
            </Link>

            <Link to="/collections?occasion=bridal" className="occasion-bento__tile occasion-bento__tile--wide-a touch-zoom-trigger">
              <div className="occasion-bento__frame touch-zoom-frame">
                <img src="/images/ref-lehenga-ivory-couture.jpg" alt="Bridal and Trousseau" loading="lazy" className="frame-cover-img touch-zoom-img" style={{ objectPosition: '50% 18%' }} />
                <div className="occasion-tile__scrim" aria-hidden="true" />
                <span className="occasion-bento__label">Bridal</span>
              </div>
            </Link>

            <Link to="/collections?occasion=wedding-guest" className="occasion-bento__tile occasion-bento__tile--wide-b touch-zoom-trigger">
              <div className="occasion-bento__frame touch-zoom-frame">
                <img src="/images/ref-saree-arch.jpg" alt="Wedding Guest Sarees and Suits" loading="lazy" className="frame-cover-img touch-zoom-img" style={{ objectPosition: '50% 20%' }} />
                <div className="occasion-tile__scrim" aria-hidden="true" />
                <span className="occasion-bento__label">Wedding Guest</span>
              </div>
            </Link>

            <Link to="/collections?occasion=everyday" className="occasion-bento__tile occasion-bento__tile--mid touch-zoom-trigger">
              <div className="occasion-bento__frame touch-zoom-frame">
                <img src="/images/product-suit-01.jpg" alt="Everyday and Daytime Wear" loading="lazy" className="frame-cover-img touch-zoom-img" style={{ objectPosition: '50% 18%' }} />
                <div className="occasion-tile__scrim" aria-hidden="true" />
                <span className="occasion-bento__label">Everyday</span>
              </div>
            </Link>

            <Link to="/collections?occasion=mehendi" className="occasion-bento__tile occasion-bento__tile--sm-a touch-zoom-trigger">
              <div className="occasion-bento__frame touch-zoom-frame">
                <img src="/images/product-suit-02.jpg" alt="Mehendi Daytime Styles" loading="lazy" className="frame-cover-img touch-zoom-img" style={{ objectPosition: '50% 18%' }} />
                <div className="occasion-tile__scrim" aria-hidden="true" />
                <span className="occasion-bento__label">Mehendi</span>
              </div>
            </Link>

            <Link to="/collections?occasion=sangeet" className="occasion-bento__tile occasion-bento__tile--sm-b touch-zoom-trigger">
              <div className="occasion-bento__frame touch-zoom-frame">
                <img src="/images/product-lehenga-01.jpg" alt="Sangeet and Reception Ensembles" loading="lazy" className="frame-cover-img touch-zoom-img" style={{ objectPosition: '50% 18%' }} />
                <div className="occasion-tile__scrim" aria-hidden="true" />
                <span className="occasion-bento__label">Sangeet &amp; Reception</span>
              </div>
            </Link>
          </div>

          <div className="chip-scroll-row" style={{ marginTop: '1rem' }}>
            {OCCASIONS.filter((o) => primaryOccasions.includes(o.slug)).map((occ) => (
              <Link
                key={occ.slug}
                to={`/collections?occasion=${occ.slug}`}
                className="filter-chip"
                style={{ whiteSpace: 'nowrap' }}
              >
                {occ.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. New Arrivals — Soft Cream Rounded Product Carousel */}
      <section className="section-compact surface-ivory" aria-labelledby="new-arrivals-heading">
        <div className="container">
          <div className="cream-carousel-panel">
            <div className="section-heading-center" style={{ marginBottom: '1.35rem' }}>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.3rem' }}>
                Latest Additions
              </p>
              <h2 id="new-arrivals-heading" className="heading-lg">
                New Arrivals
              </h2>
            </div>

            <HorizontalCarousel ariaLabel="New Arrivals" trackClassName="product-carousel-row">
              {newArrivals.map((item, idx) => (
                <div key={item.id} className="product-carousel-slot">
                  <ProductCard item={item} index={idx} variant="carousel" animateOnMount />
                </div>
              ))}
            </HorizontalCarousel>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.35rem' }}>
              <Link to="/collections?view=preview" className="btn btn-outline">
                View All New Arrivals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Jewellery Edit — 3 Tall Editorial Feature Cards + Subcategory Chips */}
      <section className="section-compact surface-ivory" aria-labelledby="jewellery-edit-heading">
        <div className="container">
          <div className="split-heading split-heading--row" style={{ marginBottom: '1.1rem' }}>
            <div>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.35rem' }}>
                Dedicated Department
              </p>
              <h2 id="jewellery-edit-heading" className="heading-lg">
                The Jewellery Edit
              </h2>
            </div>
            <Link to="/jewellery" className="btn-text">
              <span>Explore All Jewellery</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="tall-edit-grid">
            {jewelleryTallCards.map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className="tall-edit-card touch-zoom-trigger"
              >
                <div className="tall-edit-card__frame touch-zoom-frame">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    decoding="async"
                    className="frame-cover-img touch-zoom-img"
                  />
                  <div className="tall-edit-card__scrim" aria-hidden="true" />
                  <div className="tall-edit-card__copy">
                    <h3>{card.title}</h3>
                    <span>{card.cta}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="chip-scroll-row" style={{ marginTop: '1.1rem' }}>
            {JEWELLERY_SUBCATEGORIES.map((sub) => (
              <Link
                key={sub.slug}
                to={`/collections?department=jewellery&sub=${sub.slug}`}
                className="filter-chip"
                style={{ whiteSpace: 'nowrap' }}
              >
                {sub.label}
              </Link>
            ))}
            {ACCESSORIES_SUBCATEGORIES.slice(0, 2).map((sub) => (
              <Link
                key={sub.slug}
                to={`/collections?department=accessories&sub=${sub.slug}`}
                className="filter-chip"
                style={{ whiteSpace: 'nowrap' }}
              >
                {sub.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Our Heritage & Craftsmanship — Deep Espresso Split */}
      <section className="section surface-espresso" aria-labelledby="heritage-heading">
        <div className="container">
          <div className="grid-2">
            <StageReveal arc>
              <EditorialPhotoFrame
                src={CRAFT_MACRO_IMAGE}
                alt="Artisan hand stitching delicate champagne-gold and ivory floral embroidery on a wooden frame"
                aspectClass="frame-4-3"
                position="center"
              />
            </StageReveal>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <p className="eyebrow" style={{ color: 'var(--champagne-light)' }}>
                <Sparkles size={12} style={{ marginRight: 2 }} /> 25-Year Legacy
              </p>
              <h2 id="heritage-heading" className="heading-lg" style={{ color: 'var(--ivory)' }}>
                Reviving Our Heritage <em>After Ten Years</em>
              </h2>
              <p className="prose-body prose-body--light">
                RUHA BOUTIQUE carries forward ~25 years of family connection with traditional Indian
                clothing and ~10 years of hand-embroidery experience, working with skilled artisans
                connected with Lucknow and Chandigarh.
              </p>
              <div className="heritage-stats-row">
                <div>
                  <span className="heritage-stat-num">~25</span>
                  <span className="heritage-stat-lbl">Years Family Legacy</span>
                </div>
                <div>
                  <span className="heritage-stat-num">~10</span>
                  <span className="heritage-stat-lbl">Years Revived After</span>
                </div>
                <div>
                  <span className="heritage-stat-num">2</span>
                  <span className="heritage-stat-lbl">Lucknow &amp; Chandigarh</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem 1.5rem', alignItems: 'center', marginTop: '0.25rem' }}>
                <Link to="/our-story" className="btn btn-ivory">
                  <span>Our Story</span>
                  <ArrowRight size={14} strokeWidth={1.5} />
                </Link>
                <Link to="/craftsmanship" className="btn-text btn-text--light">
                  <span>Craftsmanship</span>
                  <ArrowRight size={13} strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12. Instagram / Editorial Inspiration Gallery */}
      <section className="section surface-ivory" aria-labelledby="gallery-heading">
        <div className="container">
          <div className="split-heading split-heading--row" style={{ marginBottom: '1.25rem' }}>
            <div>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.35rem' }}>
                Editorial Lookbook &amp; Journal
              </p>
              <h2 id="gallery-heading" className="heading-lg">
                Atelier Inspiration Gallery
              </h2>
            </div>
            <Link to="/journal" className="btn-text">
              <span>Explore Journal</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="gallery-mosaic">
            {GALLERY_TILES.map((tile) => (
              <Link
                key={tile.src}
                to={tile.to}
                className="gallery-mosaic__tile touch-zoom-trigger"
              >
                <div className="frame-3-4 touch-zoom-frame" style={{ borderRadius: '10px' }}>
                  <img
                    src={tile.src}
                    alt={tile.alt}
                    loading="lazy"
                    decoding="async"
                    className="frame-cover-img touch-zoom-img"
                    style={{ objectPosition: '50% 22%' }}
                  />
                </div>
              </Link>
            ))}
          </div>

          <div className="grid-3" style={{ marginTop: '2rem' }}>
            {JOURNAL_THEMES.map((theme) => (
              <article
                key={theme.id}
                style={{
                  borderTop: '1px solid var(--stone)',
                  paddingTop: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
                  <span className="caption-meta" style={{ color: 'var(--champagne)', fontSize: '0.62rem' }}>
                    {theme.category}
                  </span>
                  <span className="caption-meta" style={{ fontSize: '0.6rem' }}>{theme.status}</span>
                </div>
                <h3 className="heading-sm" style={{ fontSize: '1.12rem' }}>{theme.title}</h3>
                <p className="prose-body" style={{ fontSize: 'var(--text-xs)' }}>{theme.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Personal Styling & WhatsApp Concierge Strip */}
      <section className="section-compact surface-cream" aria-labelledby="concierge-heading" style={{ borderTop: '1px solid var(--cream-deep)' }}>
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.25rem' }}>
          <div style={{ maxWidth: '540px' }}>
            <h2 id="concierge-heading" className="heading-md">
              Personal Styling &amp; International Enquiries
            </h2>
            <p className="prose-body" style={{ fontSize: 'var(--text-xs)', marginTop: '0.25rem' }}>
              Serving clients across India, UK, USA, Canada &amp; Australia via WhatsApp or private
              enquiry form.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <WhatsAppEnquiryButton
              message={buildWhatsAppCollectionMessage('RUHA BOUTIQUE', getAbsoluteCurrentUrl())}
              label="Chat on WhatsApp"
              subjectTitle="Personal Styling"
            />
            <Link to="/contact" className="btn btn-outline">
              Enquiry Form
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
