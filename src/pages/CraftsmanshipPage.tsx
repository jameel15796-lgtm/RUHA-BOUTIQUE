import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import {
  CRAFT_ATELIER_IMAGE,
  CRAFT_MACRO_IMAGE,
  DETAIL_CUFF_IMAGE,
  HERITAGE_TABLE_IMAGE,
} from '../data/catalog';
import {
  CraftLinkWrapper,
  EditorialLineReveal,
  EditorialPhotoFrame,
  PageTransition,
  StageReveal,
  ThreadDivider,
} from '../components/MotionPrimitives';

const CRAFT_STAGES = [
  {
    step: '01',
    title: 'Design & Proportion',
    body: 'Each motif placement begins with restraint — studying neckline balance, sleeve border width, and open ground so embroidery frames the silhouette gracefully.',
  },
  {
    step: '02',
    title: 'Frame Embroidery & Stitch Rhythm',
    body: 'Fabric is stretched smoothly on wooden frames so skilled artisans in Lucknow and Chandigarh can work steady floral and border stitches with natural tension.',
  },
  {
    step: '03',
    title: 'Finishing & Personal Inspection',
    body: 'Edges, cuffs, and drape borders are inspected closely before dispatch details, exact specifications, and garment care notes are confirmed with you.',
  },
];

export function CraftsmanshipPage() {
  useEffect(() => {
    document.title = 'Craftsmanship — RUHA BOUTIQUE';
  }, []);

  return (
    <PageTransition>
      {/* Opening Header */}
      <section className="section-compact surface-cream" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
        <div className="container">
          <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <StageReveal immediate>
              <p className="eyebrow eyebrow--dark">25-Year Legacy · Hand Embroidery</p>
            </StageReveal>
            <EditorialLineReveal immediate>
              <h1 className="heading-display" style={{ fontSize: 'var(--text-3xl)' }}>
                The Quiet Value of <em>Handmade Work</em>
              </h1>
            </EditorialLineReveal>
            <StageReveal immediate delay={0.1}>
              <p className="prose-lead">
                Rooted in a family legacy spanning approximately twenty-five years and revived after
                approximately ten years, our hand-embroidery work connects us with skilled artisans
                primarily from Lucknow and Chandigarh.
              </p>
            </StageReveal>
          </div>
        </div>
      </section>

      {/* Process 3-Stage Strip */}
      <section className="section-compact surface-ivory" aria-label="Craftsmanship process">
        <div className="container">
          <div className="preview-notice-bar" style={{ marginBottom: '2.25rem' }}>
            <Info size={18} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 2, color: 'var(--champagne)' }} />
            <p>
              <strong>Transparency on Construction:</strong> We do not claim that every piece in a
              catalogue is entirely handmade unless confirmed. Exact embroidery method, materials,
              and handwork details for any garment are verified directly during enquiry.
            </p>
          </div>

          <div className="grid-3">
            {CRAFT_STAGES.map((stage, idx) => (
              <StageReveal
                key={stage.step}
                delay={idx * 0.08}
                style={{
                  borderTop: '1px solid var(--stone)',
                  paddingTop: '1.15rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                }}
              >
                <span className="caption-meta" style={{ color: 'var(--champagne)' }}>
                  Stage {stage.step}
                </span>
                <h2 className="heading-sm" style={{ color: 'var(--espresso)' }}>
                  {stage.title}
                </h2>
                <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
                  {stage.body}
                </p>
              </StageReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Feature 1: Frame Embroidery */}
      <section className="section surface-cream">
        <div className="container">
          <div className="grid-2">
            <StageReveal arc>
              <EditorialPhotoFrame
                src={CRAFT_MACRO_IMAGE}
                alt="Close-up photograph of artisan hands stitching fine champagne-gold and ivory floral embroidery on fabric held in a wooden frame"
                aspectClass="frame-4-3"
                position="center"
                badge="Editorial Reference"
              />
            </StageReveal>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <StageReveal>
                <p className="eyebrow eyebrow--dark">01 — Hand Embroidery</p>
              </StageReveal>
              <EditorialLineReveal>
                <h2 className="heading-lg">Guided by Tension, Rhythm &amp; Light</h2>
              </EditorialLineReveal>
              <StageReveal delay={0.1}>
                <p className="prose-body">
                  Authentic hand embroidery begins by stretching fabric evenly across a wooden
                  frame so every stitch rests flat and clean. Subtle shifts in thread direction allow
                  ivory, sand, champagne, and muted metallic tones to catch daylight softly without
                  harsh glare.
                </p>
              </StageReveal>
              <StageReveal delay={0.18}>
                <p className="prose-body">
                  With roughly ten years of family experience in hand embroidery alongside a wider
                  twenty-five-year connection with traditional clothing, we focus on lasting balance
                  and wearable comfort across long celebrations.
                </p>
              </StageReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Feature 2: Edge Finishing & Detail */}
      <section className="section surface-ivory">
        <div className="container">
          <div className="grid-2">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <StageReveal>
                <p className="eyebrow eyebrow--dark">02 — Attention to Detail</p>
              </StageReveal>
              <EditorialLineReveal>
                <h2 className="heading-lg">Refinement at the Edges</h2>
              </EditorialLineReveal>
              <StageReveal delay={0.1}>
                <p className="prose-body">
                  A garment reveals its character at close range: the curve of a scalloped border,
                  the spacing along a cuff, the restraint of a neckline, and how cleanly a sheer
                  drape frames the shoulder.
                </p>
              </StageReveal>
              <StageReveal delay={0.18}>
                <p className="prose-body">
                  Our collaboration with skilled artisans primarily from Lucknow and Chandigarh
                  centres on these finishing details — treating modest accents with the same respect
                  as ceremonial wedding ensembles.
                </p>
              </StageReveal>
              <ThreadDivider delay={0.12} />
              <div className="grid-2" style={{ gap: '1.25rem' }}>
                <div>
                  <h3 className="heading-sm">Traditional Inspiration</h3>
                  <p className="prose-body" style={{ fontSize: 'var(--text-sm)', marginTop: '0.3rem' }}>
                    Botanical vines, delicate borders, and calm symmetry interpreted for modern
                    wardrobes.
                  </p>
                </div>
                <div>
                  <h3 className="heading-sm">Care &amp; Longevity</h3>
                  <p className="prose-body" style={{ fontSize: 'var(--text-sm)', marginTop: '0.3rem' }}>
                    Dry clean gently once confirmed; store folded in breathable muslin away from
                    direct sunlight and perfume.
                  </p>
                </div>
              </div>
            </div>

            <StageReveal delay={0.12} arc>
              <EditorialPhotoFrame
                src={DETAIL_CUFF_IMAGE}
                alt="Macro detail photograph showing fine ivory and muted champagne floral embroidery along a sleeve cuff and scalloped scarf border"
                aspectClass="frame-3-4"
                position="center"
                badge="Needlework Study"
              />
            </StageReveal>
          </div>
        </div>
      </section>

      {/* Dark Espresso Heritage Pairing */}
      <section className="section surface-espresso" style={{ color: 'var(--ivory)' }}>
        <div className="container">
          <div className="grid-2">
            <StageReveal arc>
              <EditorialPhotoFrame
                src={HERITAGE_TABLE_IMAGE}
                alt="Editorial still life of folded neutral and burgundy embroidered fabrics beside antique brass scissors on dark wood"
                aspectClass="frame-3-4"
                position="center"
                badge="Atelier Palette"
              />
            </StageReveal>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <p className="eyebrow" style={{ color: 'var(--champagne-light)' }}>
                03 — Inherited Knowledge
              </p>
              <h2 className="heading-xl" style={{ color: 'var(--ivory)' }}>
                From One Generation to Another
              </h2>
              <p className="prose-lead prose-lead--light">
                RUHA BOUTIQUE carries forward the passion, experience, craftsmanship, and
                traditional knowledge of the previous generation — sharing timeless Indian occasion
                wear with families across the United Kingdom, United States, Canada, Australia, and
                India.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem 1.5rem', alignItems: 'center', marginTop: '0.5rem' }}>
                <CraftLinkWrapper>
                  <Link to="/collections" className="btn btn-ivory">
                    <span>Explore Collections</span>
                    <ArrowRight size={15} strokeWidth={1.5} />
                  </Link>
                </CraftLinkWrapper>
                <Link to="/our-story" className="btn-text btn-text--light">
                  <span>Read Our Story</span>
                  <ArrowRight size={14} strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Atelier Finale */}
      <section className="section-compact surface-ivory">
        <div className="container">
          <StageReveal>
            <EditorialPhotoFrame
              src={CRAFT_ATELIER_IMAGE}
              alt="Wide editorial photograph of a wooden embroidery frame with stretched ivory fabric and natural silk skeins"
              aspectClass="frame-16-9"
              position="center"
              badge="Atelier Reference"
            />
          </StageReveal>

          <div style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.25rem' }}>
            <div style={{ maxWidth: '560px' }}>
              <h2 className="heading-lg">Ask About a Specific Piece</h2>
              <p className="prose-body" style={{ marginTop: '0.35rem', fontSize: 'var(--text-sm)' }}>
                Write to us directly for embroidery details, fabric guidance, sizing advice, or
                care instructions for any preview creation.
              </p>
            </div>
            <CraftLinkWrapper>
              <Link to="/contact" className="btn btn-primary">
                <span>Start an Enquiry</span>
                <ArrowRight size={15} strokeWidth={1.5} />
              </Link>
            </CraftLinkWrapper>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
