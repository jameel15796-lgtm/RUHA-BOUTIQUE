import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  CRAFT_ATELIER_IMAGE,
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

export function OurStoryPage() {
  useEffect(() => {
    document.title = 'Our Story — RUHA BOUTIQUE';
  }, []);

  return (
    <PageTransition>
      {/* Opening Header */}
      <section className="section-compact surface-cream" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
        <div className="container">
          <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <StageReveal immediate>
              <p className="eyebrow eyebrow--dark">Heritage &amp; Revival</p>
            </StageReveal>
            <EditorialLineReveal immediate>
              <h1 className="heading-display" style={{ fontSize: 'var(--text-3xl)' }}>
                A Family Tradition, <em>Thoughtfully Reopened</em>
              </h1>
            </EditorialLineReveal>
            <StageReveal immediate delay={0.1}>
              <p className="prose-lead">
                RUHA BOUTIQUE is the continuation of a family bond with Indian clothing and fine
                hand embroidery spanning approximately twenty-five years — revived after
                approximately ten years with renewed clarity and an international outlook.
              </p>
            </StageReveal>
          </div>
        </div>
      </section>

      {/* Chapter 1 */}
      <section className="section surface-ivory">
        <div className="container">
          <div className="grid-2">
            <StageReveal arc>
              <EditorialPhotoFrame
                src={HERITAGE_TABLE_IMAGE}
                alt="Editorial still life of folded warm ivory, taupe, and burgundy embroidered fabrics beside antique brass scissors"
                aspectClass="frame-3-4"
                position="center"
                badge="Editorial Reference"
              />
            </StageReveal>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <StageReveal>
                <p className="eyebrow eyebrow--dark">Chapter One</p>
              </StageReveal>
              <EditorialLineReveal>
                <h2 className="heading-lg">Where the Connection Began</h2>
              </EditorialLineReveal>
              <StageReveal delay={0.1}>
                <p className="prose-body">
                  Long before this website existed, the previous generation in our family was
                  closely connected with the clothing business and the care required to bring
                  traditional Indian occasion wear into people&rsquo;s lives.
                </p>
              </StageReveal>
              <StageReveal delay={0.18}>
                <p className="prose-body">
                  That inherited familiarity with fabrics, proportion, finishing, and personal
                  service shaped how we think about clothing today. Rather than treating garments as
                  disposable seasonal trends, our foundation has always been built around quiet
                  longevity and emotional meaning.
                </p>
              </StageReveal>
              <ThreadDivider delay={0.12} />
              <StageReveal delay={0.22}>
                <p className="prose-body" style={{ fontStyle: 'italic', color: 'var(--espresso)' }}>
                  We share our heritage honestly — without invented founding years, fictional
                  histories, or exaggerated claims.
                </p>
              </StageReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 2 */}
      <section className="section surface-espresso" style={{ color: 'var(--ivory)' }}>
        <div className="container">
          <div className="container-narrow" style={{ paddingInline: 0, display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            <StageReveal>
              <p className="eyebrow" style={{ color: 'var(--champagne-light)' }}>
                Chapter Two
              </p>
            </StageReveal>
            <EditorialLineReveal>
              <h2 className="heading-xl" style={{ color: 'var(--ivory)' }}>
                Revived After Approximately Ten Years
              </h2>
            </EditorialLineReveal>
            <StageReveal delay={0.12}>
              <p className="prose-lead prose-lead--light">
                Carrying forward approximately twenty-five years of family heritage, the business
                is being revived after approximately ten years — bringing forward the passion,
                experience, craftsmanship, and traditional knowledge of the previous generation
                while shaping a boutique experience that feels clear, refined, and welcoming for
                modern customers.
              </p>
            </StageReveal>
            <StageReveal delay={0.2}>
              <p className="prose-body prose-body--light">
                Today, RUHA BOUTIQUE bridges traditional craft familiarity with calm, contemporary
                presentation — offering suits, lehengas, and sarees designed for weddings, family
                milestones, and festive celebrations.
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
                figure: '~25 Years',
                label: 'Family heritage in the clothing business, passion, and inherited craftsmanship.',
              },
              {
                id: 'embroidery',
                figure: '~10 Years',
                label: 'Hands-on family hand-embroidery experience and revival of the craft.',
              },
              {
                id: 'location',
                figure: 'Lucknow & Chandigarh',
                label: 'Working alongside skilled artisans primarily connected with Lucknow and Chandigarh.',
              },
            ].map((stat, idx) => (
              <StageReveal key={stat.id} delay={idx * 0.1}>
                <p className="heading-lg" style={{ color: 'var(--champagne-light)' }}>
                  {stat.figure}
                </p>
                <p className="prose-body prose-body--light" style={{ marginTop: '0.5rem', fontSize: 'var(--text-sm)' }}>
                  {stat.label}
                </p>
              </StageReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter 3 */}
      <section className="section surface-ivory">
        <div className="container">
          <div className="grid-2">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <StageReveal>
                <p className="eyebrow eyebrow--dark">Chapter Three</p>
              </StageReveal>
              <EditorialLineReveal>
                <h2 className="heading-lg">Artisan Roots, International Reach</h2>
              </EditorialLineReveal>
              <StageReveal delay={0.1}>
                <p className="prose-body">
                  With roughly ten years of family experience in hand embroidery and relationships
                  with skilled artisans primarily from Lucknow and Chandigarh, our aim is to
                  bring enduring Indian craft to customers who value restraint, authenticity, and
                  personal care.
                </p>
              </StageReveal>
              <StageReveal delay={0.18}>
                <p className="prose-body">
                  Whether a family is preparing for a wedding in London, a reception in Toronto, a
                  celebration in New York, a gathering in Sydney, or an occasion in India, RUHA
                  BOUTIQUE seeks to make every creation feel thoughtfully chosen and personally
                  supported.
                </p>
              </StageReveal>
              <StageReveal delay={0.24}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                  <CraftLinkWrapper>
                    <Link to="/craftsmanship" className="btn btn-primary">
                      <span>Explore Craftsmanship</span>
                      <ArrowRight size={15} strokeWidth={1.5} />
                    </Link>
                  </CraftLinkWrapper>
                  <Link to="/collections" className="btn btn-outline">
                    Browse Collections
                  </Link>
                </div>
              </StageReveal>
            </div>

            <StageReveal delay={0.12} arc>
              <EditorialPhotoFrame
                src={SOCIAL_FLATLAY_IMAGE}
                alt="Minimalist flat-lay of folded cream embroidered borders and champagne silk threads on travertine stone"
                aspectClass="frame-1-1"
                position="center"
                badge="Editorial Reference"
              />
            </StageReveal>
          </div>
        </div>
      </section>

      {/* Wide Atelier Visual */}
      <section className="section-compact surface-cream">
        <div className="container">
          <StageReveal>
            <EditorialPhotoFrame
              src={CRAFT_ATELIER_IMAGE}
              alt="Wide editorial photograph of a wooden embroidery frame with stretched ivory fabric and natural silk threads in sunlit wooden shutters"
              aspectClass="frame-16-9"
              position="center"
              badge="Atelier Atmosphere Reference"
            />
          </StageReveal>
        </div>
      </section>
    </PageTransition>
  );
}
