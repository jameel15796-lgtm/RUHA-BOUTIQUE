import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Info } from 'lucide-react';
import {
  COLLECTIONS,
  CRAFT_MACRO_IMAGE,
  CREATIONS,
  HERO_IMAGE,
} from '../data/catalog';
import {
  buildWhatsAppCollectionMessage,
  getAbsoluteCurrentUrl,
} from '../config/whatsapp';
import { EASE_SILK } from '../motion/principles';
import {
  CraftLinkWrapper,
  EditorialLineReveal,
  EditorialPhotoFrame,
  PageTransition,
  StageReveal,
} from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';
import { WhatsAppEnquiryButton } from '../components/WhatsAppEnquiryButton';

export function HomePage() {
  useEffect(() => {
    document.title = 'RUHA BOUTIQUE — Handcrafted Indian Occasion Wear';
  }, []);

  // 4 distinct featured creations — clean 2x2 on mobile/tablet and single 4-col row on desktop
  const featuredCreations = [
    CREATIONS.find((c) => c.id === 'suit-study-01')!,
    CREATIONS.find((c) => c.id === 'lehenga-study-01')!,
    CREATIONS.find((c) => c.id === 'saree-study-01')!,
    CREATIONS.find((c) => c.id === 'lehenga-study-03')!,
  ].filter(Boolean);

  return (
    <PageTransition>
      {/* 1. Compact Cinematic Hero Campaign */}
      <section className="hero" aria-label="RUHA BOUTIQUE campaign hero">
        <div className="hero__media">
          <motion.img
            src={HERO_IMAGE}
            alt="Editorial campaign preview of a warm ivory and champagne-gold hand-embroidered Indian suit in a sunlit sandstone courtyard"
            className="hero__img"
            loading="eager"
            decoding="sync"
            initial={{ scale: 1.06, opacity: 0.78 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.25, ease: EASE_SILK }}
          />
          <div className="hero__scrim" aria-hidden="true" />
        </div>

        <div className="container hero__content">
          <div className="hero__copy">
            <motion.p
              className="eyebrow"
              style={{ color: 'var(--champagne-light)', marginBottom: '0.85rem' }}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: EASE_SILK }}
            >
              Lucknow &amp; Chandigarh
            </motion.p>

            <h1 className="heading-display" style={{ color: 'var(--ivory)' }}>
              <EditorialLineReveal immediate delay={0.2}>Quiet Heirloom</EditorialLineReveal>
              <EditorialLineReveal immediate delay={0.3}>
                <em>Elegance, Revived</em>
              </EditorialLineReveal>
            </h1>

            <motion.p
              className="prose-lead prose-lead--light"
              style={{ marginTop: '1rem', maxWidth: '42ch' }}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.42, ease: EASE_SILK }}
            >
              Handcrafted Indian suits, lehengas, and sarees shaped by ~25 years of family heritage
              — revived after ~10 years for modern international wardrobes.
            </motion.p>

            <motion.div
              className="hero__actions"
              style={{ marginTop: '1.5rem' }}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.54, ease: EASE_SILK }}
            >
              <CraftLinkWrapper>
                <Link to="/collections" className="btn btn-ivory">
                  <span>Explore Collections</span>
                  <ArrowRight size={15} strokeWidth={1.5} />
                </Link>
              </CraftLinkWrapper>

              <Link to="/our-story" className="btn-text btn-text--light">
                <span>Our Story</span>
                <ArrowRight size={14} strokeWidth={1.5} />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category — Compact 3-Column Strip on Mobile & Desktop */}
      <section className="section-compact surface-ivory" aria-labelledby="categories-heading">
        <div className="container">
          <div className="split-heading split-heading--row" style={{ marginBottom: '1.25rem' }}>
            <div>
              <h2 id="categories-heading" className="heading-lg">
                Shop by Category
              </h2>
            </div>
            <Link to="/collections" className="btn-text" style={{ minHeight: 36 }}>
              <span>View All 30 Previews</span>
              <ArrowRight size={13} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="grid-categories">
            {COLLECTIONS.map((col, idx) => (
              <StageReveal key={col.slug} delay={idx * 0.06} arc>
                <Link
                  to={`/collections?category=${col.slug}`}
                  className="touch-zoom-trigger"
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
                  aria-label={`Browse ${col.title} collection`}
                >
                  <EditorialPhotoFrame
                    src={col.heroImage}
                    alt={col.imageAlt}
                    aspectClass="frame-3-4"
                    position="top"
                    interactive
                  />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.25rem' }}>
                    <h3
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontWeight: 500,
                        fontSize: 'clamp(1rem, 0.85rem + 0.5vw, 1.35rem)',
                        lineHeight: 1.2,
                        color: 'var(--espresso)',
                      }}
                    >
                      {col.title}
                    </h3>
                    <ArrowUpRight size={14} strokeWidth={1.5} style={{ color: 'var(--champagne)', flexShrink: 0 }} />
                  </div>
                </Link>
              </StageReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Creations — 2-col Mobile / 3-col Tablet / 4-col Desktop */}
      <section className="section surface-cream" aria-labelledby="featured-heading">
        <div className="container">
          <div className="split-heading split-heading--row">
            <div>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.5rem' }}>
                Direct WhatsApp Enquiries
              </p>
              <h2 id="featured-heading" className="heading-lg">
                Featured Creations
              </h2>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: 'var(--text-xs)', color: 'var(--umber)' }}>
              <Info size={13} strokeWidth={1.5} style={{ color: 'var(--champagne)', flexShrink: 0 }} />
              <span>Preview &amp; reference imagery — replaced before launch.</span>
            </div>
          </div>

          <div className="grid-products">
            {featuredCreations.map((item, idx) => (
              <ProductCard key={item.id} item={item} index={idx} />
            ))}
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
            <CraftLinkWrapper>
              <Link to="/collections" className="btn btn-outline">
                <span>Browse All 30 Previews</span>
                <ArrowRight size={14} strokeWidth={1.5} />
              </Link>
            </CraftLinkWrapper>
          </div>
        </div>
      </section>

      {/* 4. Compact Craftsmanship & Heritage Summary (No Full Story Repetition) */}
      <section className="section surface-espresso" aria-labelledby="craft-heritage-heading">
        <div className="container">
          <div className="grid-2">
            <StageReveal arc>
              <EditorialPhotoFrame
                src={CRAFT_MACRO_IMAGE}
                alt="Close-up editorial photograph of an artisan hand stitching delicate champagne-gold and ivory floral embroidery on a wooden frame"
                aspectClass="frame-4-3"
                position="center"
              />
            </StageReveal>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <p className="eyebrow" style={{ color: 'var(--champagne-light)' }}>
                Heritage &amp; Craftsmanship
              </p>
              <h2 id="craft-heritage-heading" className="heading-lg" style={{ color: 'var(--ivory)' }}>
                Reviving Our Heritage <em>After Ten Years</em>
              </h2>
              <p className="prose-body prose-body--light">
                Built on ~25 years of family connection with traditional clothing and ~10 years of
                hand-embroidery experience, we collaborate with skilled artisans in Lucknow and
                Chandigarh to serve families across the UK, US, Canada, Australia, and India.
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '0.75rem',
                  paddingTop: '0.9rem',
                  borderTop: '1px solid rgba(250,246,240,0.16)',
                }}
              >
                <div>
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.2rem, 1rem + 0.8vw, 1.7rem)', color: 'var(--champagne-light)', lineHeight: 1.1 }}>
                    ~25 Yrs
                  </p>
                  <p style={{ fontSize: '0.68rem', color: 'rgba(250,246,240,0.72)', marginTop: '0.2rem' }}>
                    Family heritage
                  </p>
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.2rem, 1rem + 0.8vw, 1.7rem)', color: 'var(--champagne-light)', lineHeight: 1.1 }}>
                    ~10 Yrs
                  </p>
                  <p style={{ fontSize: '0.68rem', color: 'rgba(250,246,240,0.72)', marginTop: '0.2rem' }}>
                    Revival &amp; craft
                  </p>
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.05rem, 0.9rem + 0.6vw, 1.45rem)', color: 'var(--champagne-light)', lineHeight: 1.1 }}>
                    2 Cities
                  </p>
                  <p style={{ fontSize: '0.68rem', color: 'rgba(250,246,240,0.72)', marginTop: '0.2rem' }}>
                    Lucknow &amp; Chandigarh
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem 1.5rem', alignItems: 'center', marginTop: '0.25rem' }}>
                <Link to="/our-story" className="btn btn-ivory">
                  <span>Read Our Story</span>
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

      {/* 5. Compact Enquiry & WhatsApp CTA */}
      <section className="section-compact surface-ivory" aria-labelledby="enquiry-cta-heading">
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.5rem',
          }}
        >
          <div style={{ maxWidth: '540px', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <h2 id="enquiry-cta-heading" className="heading-lg">
              Ready to Enquire?
            </h2>
            <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
              Ask about fabric, exact embroidery, sizing (S · M · L), pricing, or availability
              directly on WhatsApp or via our enquiry form.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <WhatsAppEnquiryButton
              message={buildWhatsAppCollectionMessage('occasion wear', getAbsoluteCurrentUrl())}
              label="Enquire on WhatsApp"
              subjectTitle="General Collection Enquiry"
            />
            <Link to="/contact" className="btn btn-outline">
              <span>Contact Form</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
