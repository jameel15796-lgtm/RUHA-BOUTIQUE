import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import {
  CRAFT_ATELIER_IMAGE,
  CRAFT_MACRO_IMAGE,
  DETAIL_CUFF_IMAGE,
} from '../data/catalog';
import {
  CraftLinkWrapper,
  EditorialLineReveal,
  EditorialPhotoFrame,
  PageTransition,
  StageReveal,
  ThreadDivider,
} from '../components/MotionPrimitives';

export function CraftsmanshipPage() {
  useEffect(() => {
    document.title = 'Craftsmanship — RUHA BOUTIQUE';
  }, []);

  return (
    <PageTransition>
      <section className="section-compact surface-cream" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
        <div className="container">
          <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <StageReveal immediate>
              <p className="eyebrow eyebrow--dark">Hand Embroidery &amp; Detail</p>
            </StageReveal>
            <EditorialLineReveal immediate>
              <h1 className="heading-display" style={{ fontSize: 'var(--text-3xl)' }}>
                The Quiet Value of <em>Handmade Work</em>
              </h1>
            </EditorialLineReveal>
            <StageReveal immediate delay={0.1}>
              <p className="prose-lead">
                Our family&rsquo;s hand-embroidery experience connects us with skilled artisans
                primarily from Lucknow and Chandigarh — where patience, proportion, and steady
                handwork shape each floral motif and finished border.
              </p>
            </StageReveal>
          </div>
        </div>
      </section>

      <section className="section surface-ivory">
        <div className="container">
          <div className="preview-notice-bar" style={{ marginBottom: '3.5rem' }}>
            <Info size={18} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 2, color: 'var(--champagne)' }} />
            <p>
              <strong>Transparency on Construction:</strong> We do not claim that every piece in a
              catalogue is entirely handmade unless confirmed. For any creation of interest, exact
              embroidery method, materials, and handwork details are verified directly during
              enquiry.
            </p>
          </div>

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

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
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
                  With around ten years of family experience in hand embroidery, we look closely at
                  balance — leaving quiet space between motifs so silhouettes remain graceful and
                  comfortable to wear across long celebrations.
                </p>
              </StageReveal>
            </div>
          </div>
        </div>
      </section>

      <section className="section surface-cream">
        <div className="container">
          <div className="grid-2">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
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
                  as statement bridal work.
                </p>
              </StageReveal>
              <ThreadDivider delay={0.12} />
              <StageReveal delay={0.22}>
                <div className="grid-2" style={{ gap: '1.5rem' }}>
                  <div>
                    <h3 className="heading-sm">Traditional Inspiration</h3>
                    <p className="prose-body" style={{ fontSize: 'var(--text-sm)', marginTop: '0.35rem' }}>
                      Botanical vines, delicate borders, and balanced symmetry interpreted with
                      modern restraint.
                    </p>
                  </div>
                  <div>
                    <h3 className="heading-sm">Time &amp; Care</h3>
                    <p className="prose-body" style={{ fontSize: 'var(--text-sm)', marginTop: '0.35rem' }}>
                      Thoughtful pacing allows embroidery and finishing to be inspected closely
                      before reaching you.
                    </p>
                  </div>
                </div>
              </StageReveal>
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

      <section className="section surface-ivory">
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

          <div style={{ marginTop: '3rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem' }}>
            <div style={{ maxWidth: '560px' }}>
              <h2 className="heading-lg">Ask About a Specific Piece</h2>
              <p className="prose-body" style={{ marginTop: '0.5rem' }}>
                If you would like to understand the embroidery method, fabric weight, or custom
                finishing options for an upcoming occasion, please write to us directly.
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
