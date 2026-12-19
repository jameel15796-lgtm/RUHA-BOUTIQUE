import { useEffect } from 'react';
import { Info, Mail, MessageCircle } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import {
  buildWhatsAppCollectionMessage,
  buildWhatsAppUrl,
  getAbsoluteCurrentUrl,
  isMobileWhatsAppClient,
  resolveWhatsAppNumber,
} from '../config/whatsapp';
import { EnquiryForm } from '../components/EnquiryForm';
import { EditorialLineReveal, PageTransition, StageReveal } from '../components/MotionPrimitives';
import { WhatsAppEnquiryButton } from '../components/WhatsAppEnquiryButton';

export function ContactPage() {
  const siteConfig = useSiteConfig();

  useEffect(() => {
    document.title = 'Contact & Enquiries — RUHA BOUTIQUE';
  }, []);

  const activeWhatsApp = resolveWhatsAppNumber(siteConfig.whatsapp);

  return (
    <PageTransition>
      <section className="section-compact surface-cream" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
        <div className="container">
          <div style={{ maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <StageReveal immediate>
              <p className="eyebrow eyebrow--dark">Personal Enquiries</p>
            </StageReveal>
            <EditorialLineReveal immediate>
              <h1 className="heading-display" style={{ fontSize: 'var(--text-3xl)' }}>
                Contact the Boutique
              </h1>
            </EditorialLineReveal>
            <StageReveal immediate delay={0.1}>
              <p className="prose-lead">
                Whether you are enquiring about a suit, lehenga, or saree, confirming exact fabric
                and hand-embroidery details, or planning occasion wear internationally, we welcome
                your message.
              </p>
            </StageReveal>
          </div>
        </div>
      </section>

      <section className="section surface-ivory">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
              gap: 'clamp(2.5rem, 5vw, 5rem)',
              alignItems: 'start',
            }}
          >
            {/* Left Info Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <StageReveal>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <h2 className="heading-md">Enquiry Process</h2>
                  <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
                    Every message submitted here is validated and saved securely by the site backend
                    API (<code>/api/enquiries</code>) with a unique reference number so nothing is
                    lost or simulated.
                  </p>
                </div>
              </StageReveal>

              <div style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <Mail size={18} strokeWidth={1.5} style={{ color: 'var(--champagne)', marginTop: 3, flexShrink: 0 }} />
                  <div>
                    <p className="field-label" style={{ marginBottom: '0.2rem' }}>Direct Email</p>
                    {siteConfig.email ? (
                      <a href={`mailto:${siteConfig.email}`} className="prose-body" style={{ color: 'var(--espresso)', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
                        {siteConfig.email}
                      </a>
                    ) : (
                      <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
                        Awaiting verified boutique email address (<code>BOUTIQUE_EMAIL</code>).
                      </p>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <MessageCircle size={18} strokeWidth={1.5} style={{ color: 'var(--champagne)', marginTop: 3, flexShrink: 0 }} />
                  <div>
                    <p className="field-label" style={{ marginBottom: '0.2rem' }}>WhatsApp Consultation</p>
                    {activeWhatsApp ? (
                      <a
                        href={
                          buildWhatsAppUrl(
                            activeWhatsApp,
                            buildWhatsAppCollectionMessage('occasion wear', getAbsoluteCurrentUrl()),
                          ) || undefined
                        }
                        target={isMobileWhatsAppClient() ? undefined : '_blank'}
                        rel={isMobileWhatsAppClient() ? undefined : 'noopener noreferrer'}
                        className="prose-body"
                        style={{ color: 'var(--espresso)', textDecoration: 'underline', textUnderlineOffset: '3px' }}
                      >
                        +{activeWhatsApp}
                      </a>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-start' }}>
                        <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
                          Configure in <code>src/config/whatsapp.ts</code> or <code>BOUTIQUE_WHATSAPP</code> in <code>.env</code>.
                        </p>
                        <WhatsAppEnquiryButton
                          message={buildWhatsAppCollectionMessage('occasion wear', getAbsoluteCurrentUrl())}
                          label="Preview WhatsApp Message"
                          variant="outline"
                          subjectTitle="General Enquiry"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {!siteConfig.emailDeliveryConfigured && (
                <div className="preview-notice-bar">
                  <Info size={18} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 2, color: 'var(--champagne)' }} />
                  <div style={{ fontSize: 'var(--text-xs)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <strong>Live Delivery Setup Requirement</strong>
                    <p>
                      The enquiry form saves submissions reliably to the local server store
                      (<code>server/data/enquiries.json</code>). To forward emails automatically to
                      your inbox in production, supply <code>RESEND_API_KEY</code>,{' '}
                      <code>NOTIFICATION_EMAIL</code>, and <code>FROM_EMAIL</code> in your server
                      environment variables (see <code>.env.example</code>).
                    </p>
                  </div>
                </div>
              )}

              <div style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '1.5rem' }}>
                <p className="field-label" style={{ marginBottom: '0.45rem' }}>Primary Regions Served</p>
                <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
                  United Kingdom · United States · Canada · Australia · India · International
                  Diaspora Enquiries
                </p>
              </div>
            </div>

            {/* Right Form Panel */}
            <div style={{ backgroundColor: 'var(--cream)', padding: 'clamp(1.75rem, 4vw, 3rem)', border: '1px solid var(--cream-deep)' }}>
              <h2 className="heading-md" style={{ marginBottom: '1.5rem' }}>
                Send an Enquiry
              </h2>
              <EnquiryForm />
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
