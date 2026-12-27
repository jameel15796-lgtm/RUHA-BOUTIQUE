import { useEffect } from 'react';
import { Link, useNavigationType } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  CRAFT_ATELIER_IMAGE,
  CRAFT_MACRO_IMAGE,
  HERITAGE_TABLE_IMAGE,
  SOCIAL_FLATLAY_IMAGE,
} from '../data/catalog';
import {
  CraftLinkWrapper,
  EditorialLineReveal,
  EditorialPhotoFrame,
  PageTransition,
  StageReveal,
  ThreadDivider,
} from '../components/MotionPrimitives';
import { HeritageSignature } from '../components/HeritageSignature';

export function OurStoryPage() {
  const navType = useNavigationType();

  useEffect(() => {
    document.title = 'Our Story — RUHA BOUTIQUE';
    if (navType !== 'POP') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [navType]);

  return (
    <PageTransition>
      {/* Editorial Opening Header */}
      <section
        className="section surface-cream"
        style={{ borderBottom: '1px solid var(--cream-deep)' }}
      >
        <div className="container">
          <div
            style={{
              maxWidth: '820px',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
            }}
          >
            <StageReveal immediate>
              <HeritageSignature variant="editorial" />
            </StageReveal>
            <EditorialLineReveal immediate>
              <h1 className="heading-display" style={{ fontSize: 'var(--text-3xl)' }}>
                A Legacy of Timeless <em>Indian Artistry</em>
              </h1>
            </EditorialLineReveal>
            <StageReveal immediate delay={0.1}>
              <p className="prose-lead">
                Behind every garment that leaves RUHA BOUTIQUE sits four decades of family
                connection to Indian clothing, patient hand embroidery, and personal trust. This is
                not a fleeting trend or a newly invented label — it is the living continuation of an
                established family heritage carried forward with quiet clarity for a modern
                international audience.
              </p>
            </StageReveal>
            <StageReveal immediate delay={0.16}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.75rem 1.5rem',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid var(--cream-deep)',
                  fontSize: 'var(--text-xs)',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--umber)',
                }}
              >
                <span>Four Decades of Craftsmanship</span>
                <span aria-hidden="true" style={{ color: 'var(--champagne)' }}>·</span>
                <span>Lucknow &amp; Chandigarh</span>
                <span aria-hidden="true" style={{ color: 'var(--champagne)' }}>·</span>
                <span>Hand-Embroidered Occasion Wear</span>
              </div>
            </StageReveal>
          </div>
        </div>
      </section>

      {/* Chapter One — Family Origins */}
      <section className="section surface-ivory">
        <div className="container">
          <div className="grid-2">
            <StageReveal arc>
              <EditorialPhotoFrame
                src={HERITAGE_TABLE_IMAGE}
                alt="Editorial still life of folded warm ivory, taupe, and burgundy embroidered fabrics beside antique brass scissors"
                aspectClass="frame-3-4"
                position="center"
                badge="House Palette"
              />
            </StageReveal>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.45rem' }}>
              <StageReveal>
                <p className="eyebrow eyebrow--dark">Chapter One · The Foundation</p>
              </StageReveal>
              <EditorialLineReveal>
                <h2 className="heading-lg">Where the Family Tradition Began</h2>
              </EditorialLineReveal>
              <StageReveal delay={0.08}>
                <p className="prose-body">
                  Long before digital lookbooks and international shipping existed, our family built
                  its livelihood around traditional Indian clothing. Across forty years, garments
                  were never treated as hurried seasonal objects — they were chosen for how cloth
                  draped on the shoulder, how a border caught soft evening light, and how a finished
                  piece would be remembered years after a wedding or family gathering.
                </p>
              </StageReveal>
              <StageReveal delay={0.14}>
                <p className="prose-body">
                  Those years taught our household an instinctive respect for proportion, fabric
                  honesty, and unhurried finishing. Every conversation with a client was personal;
                  every celebration carried meaning. That sensibility remains the quiet spine of
                  RUHA BOUTIQUE today.
                </p>
              </StageReveal>
              <ThreadDivider delay={0.1} />
              <StageReveal delay={0.18}>
                <p className="prose-body" style={{ fontStyle: 'italic', color: 'var(--espresso)' }}>
                  We believe true luxury is built through honesty — we never invent historical
                  dates, awards, certifications, or fictional tales to embellish who we are.
                </p>
              </StageReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter Two — Deep Espresso Pull-Quote & The Quiet Pause */}
      <section className="section surface-espresso" style={{ color: 'var(--ivory)' }}>
        <div className="container">
          <div
            className="container-narrow"
            style={{
              paddingInline: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '1.65rem',
            }}
          >
            <StageReveal>
              <p className="eyebrow" style={{ color: 'var(--champagne-light)' }}>
                Chapter Two · The Journey
              </p>
            </StageReveal>
            <EditorialLineReveal>
              <h2 className="heading-xl" style={{ color: 'var(--ivory)' }}>
                A Quiet Pause, Never an Ending
              </h2>
            </EditorialLineReveal>
            <StageReveal delay={0.1}>
              <p className="prose-lead prose-lead--light">
                Like many longstanding family houses, our path included a quiet interval before the
                present chapter took shape. Years passed between generations of active trading —
                yet the knowledge, taste, relationships with craftspeople, and devotion to Indian
                clothing never left the family home.
              </p>
            </StageReveal>
            <StageReveal delay={0.16}>
              <p className="prose-body prose-body--light">
                When the time came to step forward again, we did not begin from scratch. We carried
                forward four decades of inherited understanding — uniting seasoned judgement about
                fabrics, embroidery balance, and garment longevity with the clarity, warmth, and
                thoughtful service expected by discerning clients worldwide today.
              </p>
            </StageReveal>
          </div>

          <div
            className="grid-3"
            style={{
              marginTop: '3.5rem',
              paddingTop: '2.5rem',
              borderTop: '1px solid rgba(250,246,240,0.14)',
            }}
          >
            {[
              {
                id: 'heritage',
                figure: '40 Years',
                label: 'Of family heritage rooted in traditional Indian clothing, taste, and personal care.',
              },
              {
                id: 'embroidery',
                figure: 'Four Decades',
                label: 'Guided by patient hand embroidery, honest materials, and enduring silhouettes.',
              },
              {
                id: 'location',
                figure: 'Lucknow & Chandigarh',
                label: 'Close working connections with skilled artisans across Lucknow and Chandigarh.',
              },
            ].map((stat, idx) => (
              <StageReveal key={stat.id} delay={idx * 0.08}>
                <p className="heading-lg" style={{ color: 'var(--champagne-light)' }}>
                  {stat.figure}
                </p>
                <p
                  className="prose-body prose-body--light"
                  style={{ marginTop: '0.5rem', fontSize: 'var(--text-sm)' }}
                >
                  {stat.label}
                </p>
              </StageReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter Three — The Hands Behind the Craft */}
      <section className="section surface-cream" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
        <div className="container">
          <div className="grid-2">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.45rem' }}>
              <StageReveal>
                <p className="eyebrow eyebrow--dark">Chapter Three · Artisans &amp; Craft</p>
              </StageReveal>
              <EditorialLineReveal>
                <h2 className="heading-lg">The Quiet Discipline of Hand Embroidery</h2>
              </EditorialLineReveal>
              <StageReveal delay={0.08}>
                <p className="prose-body">
                  Authentic embroidery cannot be hurried. It begins with fabric stretched evenly on
                  wooden frames, guided by steady eyes and practiced hands trained across years of
                  repetitive discipline. From delicate tonal floral work associated with Lucknow to
                  richly balanced festive borders shaped alongside craftspeople connected with
                  Chandigarh, every stitch carries human patience.
                </p>
              </StageReveal>
              <StageReveal delay={0.14}>
                <p className="prose-body">
                  We work closely with skilled male and female artisans who understand how thread
                  direction, spacing, and restraint elevate a silhouette. Rather than overwhelming a
                  garment with loud ornament, our house values measured detail — pieces that look
                  effortless from across a room and deeply refined up close.
                </p>
              </StageReveal>
              <StageReveal delay={0.2}>
                <blockquote
                  style={{
                    borderLeft: '2px solid var(--champagne)',
                    paddingLeft: '1.25rem',
                    marginBlock: '0.35rem',
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(1.25rem, 2.2vw, 1.55rem)',
                    lineHeight: 1.4,
                    fontStyle: 'italic',
                    color: 'var(--espresso)',
                  }}
                >
                  &ldquo;Beauty that endures is never loud. It lives in the tension of the thread,
                  the honesty of the cloth, and the calm hands that shaped it.&rdquo;
                </blockquote>
              </StageReveal>
            </div>

            <StageReveal delay={0.1} arc>
              <EditorialPhotoFrame
                src={CRAFT_MACRO_IMAGE}
                alt="Close-up of skilled artisan hands performing delicate champagne-gold and ivory floral embroidery on a wooden frame"
                aspectClass="frame-4-3"
                position="center"
                badge="Craftsmanship Study"
              />
            </StageReveal>
          </div>
        </div>
      </section>

      {/* Chapter Four — From Our House to International Wardrobes */}
      <section className="section surface-ivory">
        <div className="container">
          <div className="grid-2">
            <StageReveal delay={0.08} arc>
              <EditorialPhotoFrame
                src={SOCIAL_FLATLAY_IMAGE}
                alt="Minimalist flat-lay of folded cream embroidered borders and champagne silk threads on travertine stone"
                aspectClass="frame-1-1"
                position="center"
                badge="Editorial Detail"
              />
            </StageReveal>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.45rem' }}>
              <StageReveal>
                <p className="eyebrow eyebrow--dark">Chapter Four · Today &amp; Beyond</p>
              </StageReveal>
              <EditorialLineReveal>
                <h2 className="heading-lg">Rooted in India, Dressed Around the World</h2>
              </EditorialLineReveal>
              <StageReveal delay={0.08}>
                <p className="prose-body">
                  Today, RUHA BOUTIQUE brings together approachable everyday clothing, exclusive
                  hand-embroidered occasion wear, curated jewellery, and thoughtful finishing
                  accents under one cohesive house — allowing women to dress gracefully for quiet
                  afternoons as well as milestone weddings.
                </p>
              </StageReveal>
              <StageReveal delay={0.14}>
                <p className="prose-body">
                  Whether a family is preparing for a wedding in London, a reception in Toronto, a
                  celebration in New York, a gathering in Sydney, or a cherished occasion in India,
                  our promise stays unchanged: honest specifications, clear guidance, personal
                  conversation, and garments created with respect for the hands that made them.
                </p>
              </StageReveal>
              <StageReveal delay={0.2}>
                <p className="prose-body" style={{ color: 'var(--espresso)' }}>
                  Forty years in the making, every piece we share honours the generation that laid
                  the foundation — and the women who will wear it next.
                </p>
              </StageReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Wide Atelier Finale & Clear Navigation */}
      <section
        className="section-compact surface-cream"
        style={{ borderTop: '1px solid var(--cream-deep)' }}
      >
        <div className="container">
          <StageReveal>
            <EditorialPhotoFrame
              src={CRAFT_ATELIER_IMAGE}
              alt="Wide editorial photograph of a wooden embroidery frame with stretched ivory fabric and natural silk threads beside sunlit wooden shutters"
              aspectClass="frame-16-9"
              position="center"
              badge="Inside the Atelier"
            />
          </StageReveal>

          <div
            style={{
              marginTop: '2.5rem',
              paddingTop: '2rem',
              borderTop: '1px solid var(--cream-deep)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.25rem 2rem',
            }}
          >
            <div style={{ maxWidth: '520px' }}>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.35rem' }}>
                Continue Exploring
              </p>
              <h2 className="heading-md">Carry the Story Into Your Wardrobe</h2>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
              <Link to="/" className="btn btn-outline">
                <ArrowLeft size={14} strokeWidth={1.5} />
                <span>Back to Home</span>
              </Link>
              <CraftLinkWrapper>
                <Link to="/craftsmanship" className="btn btn-primary">
                  <span>Explore Craftsmanship</span>
                  <ArrowRight size={14} strokeWidth={1.5} />
                </Link>
              </CraftLinkWrapper>
              <Link to="/collections" className="btn btn-outline">
                Browse Collections
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
