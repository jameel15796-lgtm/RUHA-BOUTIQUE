import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { EditorialLineReveal, PageTransition, StageReveal } from '../components/MotionPrimitives';

type PolicyType = 'privacy' | 'terms' | 'shipping';

const POLICY_CONTENT: Record<
  PolicyType,
  { title: string; eyebrow: string; notice?: string; sections: Array<{ heading: string; body: string }> }
> = {
  privacy: {
    title: 'Privacy Policy',
    eyebrow: 'Customer Trust',
    sections: [
      {
        heading: 'Information You Share',
        body: 'When you submit an enquiry or join our correspondence list, we collect only the details you actively provide — such as your name, required phone or WhatsApp number, optional email address, country, collection interest, and message — solely to respond to your request.',
      },
      {
        heading: 'How Information Is Handled',
        body: 'Submissions are processed through the RUHA BOUTIQUE backend API with strict server-side input validation and basic rate limiting. Customer enquiry details are never sold, rented, or displayed publicly on this website.',
      },
      {
        heading: 'Local Preview Storage & Production Email',
        body: 'In local preview deployments without an external email provider configured, enquiries are persisted securely in a server-side data file. Once live email credentials are configured, submissions may also be forwarded to the boutique inbox.',
      },
      {
        heading: 'Requests & Updates',
        body: 'You may request review or deletion of any enquiry information you have submitted by reaching out once the verified boutique email channel is active.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    eyebrow: 'Website Notice',
    sections: [
      {
        heading: 'Editorial Previews & Representation',
        body: 'All imagery currently marked as “Preview Study” or “Placeholder Preview” serves purely to communicate the aesthetic direction of RUHA BOUTIQUE. These visuals do not constitute confirmed live stock or binding product specifications.',
      },
      {
        heading: 'Enquiries & Availability',
        body: 'Submitting an enquiry does not place an order or process a payment. Exact fabric details, embroidery specifications, tailoring timelines, pricing, and availability are confirmed in writing during direct consultation.',
      },
      {
        heading: 'Intellectual Property',
        body: 'The RUHA BOUTIQUE brand identity, website layout, and original written content are protected. Please refrain from reproducing or misrepresenting brand materials without permission.',
      },
    ],
  },
  shipping: {
    title: 'Shipping & Returns',
    eyebrow: 'Policy Status',
    notice:
      'Detailed international courier partners, dispatch timelines, duties, and return policies are awaiting final business confirmation and are not claimed as active here.',
    sections: [
      {
        heading: 'International Enquiries',
        body: 'RUHA BOUTIQUE welcomes enquiries from the United Kingdom, United States, Canada, Australia, India, and international diaspora communities. Shipping feasibility, destination charges, and customs considerations are confirmed individually before any order proceeds.',
      },
      {
        heading: 'Delivery Timelines',
        body: 'Because handcrafted and made-to-order garments vary depending on embroidery complexity and tailoring adjustments, no fixed delivery timeframe is promised prior to personal confirmation.',
      },
      {
        heading: 'Returns & Alterations',
        body: 'Final return, exchange, and alteration terms will be published here once confirmed by the business and shared explicitly prior to confirming any purchase.',
      },
    ],
  },
};

export function PolicyPage({ type }: { type: PolicyType }) {
  const doc = POLICY_CONTENT[type];

  useEffect(() => {
    document.title = `${doc.title} — RUHA BOUTIQUE`;
  }, [doc.title]);

  return (
    <PageTransition>
      <section className="section-compact surface-cream" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
        <div className="container-narrow">
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontSize: 'var(--text-xs)',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--umber)',
              marginBottom: '1.5rem',
            }}
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            <span>Back to Home</span>
          </Link>
          <StageReveal immediate>
            <p className="eyebrow eyebrow--dark" style={{ marginBottom: '0.75rem' }}>
              {doc.eyebrow}
            </p>
          </StageReveal>
          <EditorialLineReveal immediate>
            <h1 className="heading-xl">{doc.title}</h1>
          </EditorialLineReveal>
        </div>
      </section>

      <section className="section surface-ivory">
        <div className="container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {doc.notice && (
            <div className="preview-notice-bar">
              <Info size={18} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 2, color: 'var(--champagne)' }} />
              <p>{doc.notice}</p>
            </div>
          )}

          {doc.sections.map((section) => (
            <StageReveal key={section.heading}>
              <article style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <h2 className="heading-md">{section.heading}</h2>
                <p className="prose-body">{section.body}</p>
              </article>
            </StageReveal>
          ))}
        </div>
      </section>
    </PageTransition>
  );
}
