import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { HERITAGE_TABLE_IMAGE, JOURNAL_THEMES } from '../data/catalog';
import {
  CraftLinkWrapper,
  EditorialLineReveal,
  EditorialPhotoFrame,
  PageTransition,
  StageReveal,
} from '../components/MotionPrimitives';

export function JournalPage() {
  useEffect(() => {
    document.title = 'Journal — RUHA BOUTIQUE';
  }, []);

  return (
    <PageTransition>
      <section className="section-compact surface-cream" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <StageReveal immediate>
              <p className="eyebrow eyebrow--dark">Editorial Space</p>
            </StageReveal>
            <EditorialLineReveal immediate>
              <h1 className="heading-display" style={{ fontSize: 'var(--text-3xl)' }}>
                The Journal
              </h1>
            </EditorialLineReveal>
            <StageReveal immediate delay={0.1}>
              <p className="prose-lead">
                A quiet publication reserved for verified stories on Indian occasion dressing, hand
                embroidery studies, heritage reflections, and seasonal styling notes.
              </p>
            </StageReveal>
          </div>
        </div>
      </section>

      <section className="section surface-ivory">
        <div className="container">
          <div className="preview-notice-bar" style={{ marginBottom: '3rem' }}>
            <Info size={18} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 2, color: 'var(--champagne)' }} />
            <p>
              <strong>Editorial Integrity:</strong> We do not publish fictional essays or invented
              author profiles. Original journal pieces will appear here as authentic atelier
              photography and family notes are finalised.
            </p>
          </div>

          <div className="grid-2" style={{ alignItems: 'start', gap: 'clamp(2.5rem, 5vw, 4rem)' }}>
            <StageReveal arc>
              <EditorialPhotoFrame
                src={HERITAGE_TABLE_IMAGE}
                alt="Editorial still life of folded neutral and burgundy embroidered fabrics beside antique brass scissors"
                aspectClass="frame-3-4"
                position="center"
                badge="Editorial Placeholder"
              />
            </StageReveal>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <p className="eyebrow eyebrow--dark" style={{ marginBottom: '1.25rem' }}>
                Planned Editorial Themes
              </p>
              {JOURNAL_THEMES.map((theme, idx) => (
                <StageReveal key={theme.id} delay={idx * 0.08}>
                  <article
                    style={{
                      paddingBlock: '1.75rem',
                      borderTop: '1px solid var(--cream-deep)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.55rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                      <span className="caption-meta" style={{ color: 'var(--champagne)' }}>
                        {theme.category}
                      </span>
                      <span
                        className="preview-tag"
                        style={{ backgroundColor: 'var(--cream)', borderColor: 'var(--stone)' }}
                      >
                        {theme.status}
                      </span>
                    </div>
                    <h2 className="heading-md">{theme.title}</h2>
                    <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
                      {theme.description}
                    </p>
                  </article>
                </StageReveal>
              ))}
              <div style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
                <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
                  Looking for styling guidance or garment advice ahead of an upcoming celebration?
                </p>
                <CraftLinkWrapper>
                  <Link to="/contact" className="btn btn-outline">
                    <span>Write to the Boutique</span>
                    <ArrowRight size={14} strokeWidth={1.5} />
                  </Link>
                </CraftLinkWrapper>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
