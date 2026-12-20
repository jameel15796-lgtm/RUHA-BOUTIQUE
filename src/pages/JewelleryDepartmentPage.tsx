import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  CREATIONS,
  PREMIUM_JEWELLERY_SUBCATEGORIES,
  REGULAR_JEWELLERY_SUBCATEGORIES,
} from '../data/catalog';
import {
  buildWhatsAppCollectionMessage,
  getAbsoluteCurrentUrl,
} from '../config/whatsapp';
import { EditorialLineReveal, PageTransition, StageReveal } from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';
import { WhatsAppEnquiryButton } from '../components/WhatsAppEnquiryButton';

export function JewelleryDepartmentPage({
  department,
}: {
  department: 'regular' | 'premium';
}) {
  const isPremium = department === 'premium';
  const division = isPremium ? 'signature' : 'everyday';
  const title = isPremium ? 'Premium Jewellery' : 'Jewellery';
  const eyebrow = isPremium
    ? 'Exclusive & Luxury Range · Bridal, Statement & Designer Finishes'
    : 'Regular Range · Everyday Elegance & Lightweight Styling';
  const intro = isPremium
    ? 'Discover curated premium necklaces, designer earrings, jhumkas, bridal suites, bangles, statement rings, maang tikka, and luxury bracelets — presented as an independent department from our Regular Jewellery range.'
    : 'Explore wearable necklaces, earrings, jhumkas, bangles, bracelets, rings, maang tikka, and everyday jewellery designed for daily grace, festive ease, and effortless pairing.';
  const subcategories = isPremium
    ? PREMIUM_JEWELLERY_SUBCATEGORIES
    : REGULAR_JEWELLERY_SUBCATEGORIES;
  const allCollectionUrl = `/collections?department=jewellery&division=${division}`;

  const departmentProducts = CREATIONS.filter(
    (item) => item.department === 'jewellery' && item.division === division,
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
              style={{ fontSize: 'var(--text-sm)', maxWidth: '58ch' }}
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

      {/* Eight Visual Subcategory Collections */}
      <section className="section surface-ivory" aria-labelledby="jewellery-subcategories-heading">
        <div className="container">
          <div className="split-heading split-heading--row" style={{ marginBottom: '1.5rem' }}>
            <div>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.35rem' }}>
                Explore by Style
              </p>
              <h2 id="jewellery-subcategories-heading" className="heading-lg">
                Shop {title} by Category
              </h2>
            </div>
            <Link to={allCollectionUrl} className="btn-text">
              <span>View All 8 Categories</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="grid-4" style={{ gap: 'clamp(0.9rem, 1.8vw, 1.45rem)' }}>
            {subcategories.map((sub, idx) => {
              const count = departmentProducts.filter((p) => p.subcategory === sub.slug).length;
              const targetUrl = `${allCollectionUrl}&sub=${sub.slug}`;
              return (
                <StageReveal key={sub.slug} delay={Math.min(idx, 7) * 0.04} arc>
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
                        src={sub.image}
                        alt={`${sub.label} — ${isPremium ? 'Premium Jewellery' : 'Regular Jewellery'} sample reference`}
                        loading={idx < 4 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="frame-cover-img touch-zoom-img"
                        style={{ objectPosition: '50% 35%' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <h3 className="heading-sm" style={{ fontSize: '1.12rem' }}>
                          {sub.label}
                        </h3>
                        <ArrowRight size={15} strokeWidth={1.5} style={{ color: 'var(--champagne)', flexShrink: 0 }} />
                      </div>
                      <p className="prose-body" style={{ fontSize: 'var(--text-xs)' }}>
                        {sub.shortDescription}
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

      {/* Preview Collection Grid (strictly isolated to this department) */}
      <section
        className="section-compact surface-cream"
        aria-labelledby="jewellery-preview-heading"
        style={{ borderTop: '1px solid var(--cream-deep)' }}
      >
        <div className="container">
          <div className="split-heading split-heading--row" style={{ marginBottom: '1.25rem' }}>
            <div>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.3rem' }}>
                {isPremium ? 'Premium Department' : 'Regular Department'}
              </p>
              <h2 id="jewellery-preview-heading" className="heading-md">
                {title} Sample Previews
              </h2>
            </div>
            <Link to={allCollectionUrl} className="btn-text">
              <span>Filter All {title}</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <p
            className="prose-body"
            style={{ fontSize: '0.72rem', color: 'var(--umber)', marginBottom: '1.1rem', maxWidth: '72ch' }}
          >
            Sample demo showcase only — licensed reference photography for layout preview. Not
            live purchasable stock, and no unverified gold, silver, diamond, plating, or pricing
            claims are made. Replace with verified RUHA BOUTIQUE inventory via Admin before launch.
          </p>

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
                Our team is preparing verified jewellery designs and photography across all eight
                categories. Reach out on WhatsApp for current availability.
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
