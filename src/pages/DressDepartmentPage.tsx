import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CREATIONS, DRESS_LENGTH_OPTIONS, DressLengthSlug } from '../data/catalog';
import {
  buildWhatsAppCollectionMessage,
  getAbsoluteCurrentUrl,
} from '../config/whatsapp';
import { EditorialLineReveal, PageTransition, StageReveal } from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';
import { WhatsAppEnquiryButton } from '../components/WhatsAppEnquiryButton';

interface DressLengthCardMeta {
  slug: DressLengthSlug;
  label: string;
  description: string;
  image: string;
  imageAlt: string;
}

const PRINTED_DRESS_CARDS: DressLengthCardMeta[] = [
  {
    slug: 'short',
    label: 'Short Dresses',
    description: 'Above-the-knee flared printed dresses for effortless daytime wear.',
    image: '/images/dress-printed-short.jpg',
    imageAlt: 'Short above-the-knee monochrome botanical printed flared dress with waist belt',
  },
  {
    slug: 'knee-length',
    label: 'Knee-Length Dresses',
    description: 'Knee-grazing prints balanced for casual outings and refined daily wear.',
    image: '/images/dress-printed-knee.jpg',
    imageAlt: 'Knee-length monochrome botanical printed flared dress with waist belt',
  },
  {
    slug: 'midi',
    label: 'Midi Dresses',
    description: 'Mid-calf flared silhouettes with defined waists and comfortable ease.',
    image: '/images/dress-printed-midi.jpg',
    imageAlt: 'Mid-calf midi monochrome botanical printed flared dress with waist belt',
  },
  {
    slug: 'long',
    label: 'Long Dresses',
    description: 'Ankle-length flared printed dresses finished with matching waist belts.',
    image: '/images/cat-printed-maxi-dress.jpg',
    imageAlt: 'Long ankle-length monochrome botanical printed flared dress with waist belt',
  },
];

const PREMIUM_DRESS_CARDS: DressLengthCardMeta[] = [
  {
    slug: 'short',
    label: 'Short Dresses',
    description: 'Hand-embroidered cocktail and evening short dresses with refined shimmer.',
    image: '/images/dress-premium-short.jpg',
    imageAlt: 'Short luxury hand-embroidered champagne ivory cocktail dress',
  },
  {
    slug: 'knee-length',
    label: 'Knee-Length Dresses',
    description: 'Embellished party silhouettes combining intricate threadwork and structured ease.',
    image: '/images/dress-premium-knee.jpg',
    imageAlt: 'Knee-length embellished antique gold designer party dress',
  },
  {
    slug: 'midi',
    label: 'Midi Dresses',
    description: 'Exclusive embroidered mid-calf evening dresses for celebrations and receptions.',
    image: 'https://images.pexels.com/photos/35649464/pexels-photo-35649464.jpeg?auto=compress&cs=tinysrgb&w=720',
    imageAlt: 'Woman in ornate luxury evening gown seated indoors (sample demo reference)',
  },
  {
    slug: 'long',
    label: 'Long Dresses',
    description: 'Designer floor-length gowns and Indo-Western occasion silhouettes.',
    image: 'https://images.pexels.com/photos/36707016/pexels-photo-36707016.jpeg?auto=compress&cs=tinysrgb&w=720',
    imageAlt: 'Woman in glamorous long red evening gown outdoors at night (sample demo reference)',
  },
];

export function DressDepartmentPage({
  department,
}: {
  department: 'regular' | 'premium';
}) {
  const isPremium = department === 'premium';
  const division = isPremium ? 'signature' : 'everyday';
  const subcategory = isPremium ? 'premium-dresses' : 'printed-dresses';
  const title = isPremium ? 'Premium Dresses' : 'Printed Dresses';
  const eyebrow = isPremium
    ? 'Exclusive & Luxury Range · Hand-Embroidered & Occasion Wear'
    : 'Regular Range · Everyday Prints & Comfortable Silhouettes';
  const intro = isPremium
    ? 'Explore hand-embroidered party wear, embellished cocktail styles, and luxury Indo-Western occasion dresses organised by dress length. Every length collection is curated separately from our Regular Printed Dresses range.'
    : 'Browse floral, botanical, and contemporary printed silhouettes across four flattering lengths — designed for effortless, wearable everyday elegance and kept completely separate from our Premium Dresses range.';
  const lengthCards = isPremium ? PREMIUM_DRESS_CARDS : PRINTED_DRESS_CARDS;
  const allCollectionUrl = `/collections?department=clothing&division=${division}&sub=${subcategory}`;

  const departmentProducts = CREATIONS.filter(
    (item) =>
      item.department === 'clothing' &&
      item.division === division &&
      item.subcategory === subcategory,
  );

  useEffect(() => {
    document.title = `${title} — RUHA BOUTIQUE`;
  }, [title]);

  return (
    <PageTransition>
      {/* Editorial Department Header */}
      <section
        className={isPremium ? 'surface-espresso' : 'surface-cream'}
        style={{
          paddingBlock: 'clamp(2.25rem, 4.5vw, 3.75rem)',
          borderBottom: isPremium ? 'none' : '1px solid var(--cream-deep)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1.25rem 2.5rem',
          }}
        >
          <div style={{ maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            <StageReveal immediate>
              <p
                className={isPremium ? 'eyebrow' : 'eyebrow eyebrow--dark'}
                style={isPremium ? { color: 'var(--champagne-light)' } : undefined}
              >
                {eyebrow}
              </p>
            </StageReveal>
            <EditorialLineReveal immediate>
              <h1
                className="heading-xl"
                style={isPremium ? { color: 'var(--ivory)' } : undefined}
              >
                {title}
              </h1>
            </EditorialLineReveal>
            <p
              className={isPremium ? 'prose-body prose-body--light' : 'prose-body'}
              style={{ fontSize: 'var(--text-sm)', maxWidth: '56ch' }}
            >
              {intro}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            <Link
              to={allCollectionUrl}
              className={isPremium ? 'btn btn-ivory' : 'btn btn-outline'}
            >
              <span>Browse All {title}</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
            <WhatsAppEnquiryButton
              message={buildWhatsAppCollectionMessage(title, getAbsoluteCurrentUrl())}
              label="Ask on WhatsApp"
              subjectTitle={title}
            />
          </div>
        </div>
      </section>

      {/* Four Length-Based Subcategory Collections */}
      <section className="section surface-ivory" aria-labelledby="dress-lengths-heading">
        <div className="container">
          <div className="split-heading split-heading--row" style={{ marginBottom: '1.5rem' }}>
            <div>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.35rem' }}>
                Choose Your Length
              </p>
              <h2 id="dress-lengths-heading" className="heading-lg">
                Shop {title} by Length
              </h2>
            </div>
            <Link to={allCollectionUrl} className="btn-text">
              <span>View All 4 Lengths</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="grid-4" style={{ gap: 'clamp(0.9rem, 1.8vw, 1.45rem)' }}>
            {lengthCards.map((card, idx) => {
              const count = departmentProducts.filter((p) => p.dressLength === card.slug).length;
              const targetUrl = `${allCollectionUrl}&length=${card.slug}`;
              return (
                <StageReveal key={card.slug} delay={idx * 0.05} arc>
                  <Link
                    to={targetUrl}
                    className="dress-length-card touch-zoom-trigger"
                    style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', height: '100%' }}
                  >
                    <div
                      className="frame-3-4 touch-zoom-frame"
                      style={{ borderRadius: '12px', position: 'relative' }}
                    >
                      <img
                        src={card.image}
                        alt={card.imageAlt}
                        loading={idx < 4 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="frame-cover-img touch-zoom-img"
                        style={{ objectPosition: '50% 20%' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <h3 className="heading-sm" style={{ fontSize: '1.18rem' }}>
                          {card.label}
                        </h3>
                        <ArrowRight size={15} strokeWidth={1.5} style={{ color: 'var(--champagne)', flexShrink: 0 }} />
                      </div>
                      <p className="prose-body" style={{ fontSize: 'var(--text-xs)' }}>
                        {card.description}
                      </p>
                      <span
                        className="caption-meta"
                        style={{ fontSize: '0.6rem', color: 'var(--umber-light)', marginTop: 'auto', paddingTop: '0.2rem' }}
                      >
                        {count > 0
                          ? `Explore Collection · ${count} ${count === 1 ? 'sample design' : 'sample designs'}`
                          : 'Coming Soon — New Designs'}
                      </span>
                    </div>
                  </Link>
                </StageReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Current Preview Collection Grid (strictly isolated to this department) */}
      <section
        className="section-compact surface-cream"
        aria-labelledby="department-preview-heading"
        style={{ borderTop: '1px solid var(--cream-deep)' }}
      >
        <div className="container">
          <div className="split-heading split-heading--row" style={{ marginBottom: '1.25rem' }}>
            <div>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.3rem' }}>
                {isPremium ? 'Signature Department' : 'Regular Department'}
              </p>
              <h2 id="department-preview-heading" className="heading-md">
                Available {title} Previews
              </h2>
            </div>
            <Link to={allCollectionUrl} className="btn-text">
              <span>Filter All {title}</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          {departmentProducts.length === 0 ? (
            <div
              style={{
                padding: '3rem 1.5rem',
                textAlign: 'center',
                border: '1px solid var(--cream-deep)',
                backgroundColor: 'var(--ivory)',
              }}
            >
              <p className="heading-sm" style={{ marginBottom: '0.5rem' }}>
                New {title} Are Being Prepared
              </p>
              <p className="prose-body" style={{ fontSize: 'var(--text-sm)', maxWidth: '46ch', marginInline: 'auto' }}>
                Our team is curating verified designs and photography across all four lengths (
                {DRESS_LENGTH_OPTIONS.map((o) => o.label).join(', ')}). Reach out on WhatsApp for
                current availability.
              </p>
            </div>
          ) : (
            <>
              <div className="grid-products">
                {departmentProducts.slice(0, 8).map((item, idx) => (
                  <ProductCard key={item.id} item={item} index={idx} animateOnMount />
                ))}
              </div>
              {departmentProducts.length > 8 && (
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                  <Link to={allCollectionUrl} className="btn btn-outline">
                    <span>Browse All {departmentProducts.length} {title}</span>
                    <ArrowRight size={14} strokeWidth={1.5} />
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
