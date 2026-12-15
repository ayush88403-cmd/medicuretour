import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info, ShieldCheck } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/layouts/MedicalLayout';

const LEGAL_CONTENT = {
  privacy: {
    eyebrow: 'DRAFT POLICY · REQUIRES CLIENT & LEGAL REVIEW',
    title: 'Privacy Policy',
    metaDescription:
      'MedicureTour draft Privacy Policy explaining basic website enquiry handling via Web3Forms and separate offline handling of medical records.',
    intro:
      'This draft describes how basic enquiries submitted on MedicureTour are handled. Final registered entity details, retention periods, and statutory disclosures require client confirmation and legal counsel review prior to production launch.',
    sections: [
      {
        heading: '1. Basic Enquiry Information Collected on This Website',
        body: 'Website enquiry forms collect basic contact and preference details (such as name, email address, phone/WhatsApp number, country/city, general area of medical or travel interest, and preferred dates) solely so our team can contact you.',
      },
      {
        heading: '2. Email Delivery via Web3Forms',
        body: 'Basic enquiries submitted on this website are transmitted through Web3Forms to the agency’s designated inbox for follow-up. No patient login accounts or website user databases are active on this public site.',
      },
      {
        heading: '3. Sensitive Medical Records Warning',
        body: 'Do not submit medical reports, prescriptions, diagnostic scans, identity documents, or detailed clinical records through website forms. Where medical assessment is requested, our team arranges a separate secure sharing channel after initial contact via WhatsApp, email, or phone.',
      },
      {
        heading: '4. Client Confirmation Required',
        body: '[Client & Legal Review Pending: Add verified legal entity name, registered business address, verified privacy contact email, cross-border transfer disclosures (e.g., GDPR/DPDP compliance), and retention/deletion request instructions.]',
      },
    ],
  },
  terms: {
    eyebrow: 'DRAFT TERMS · REQUIRES CLIENT & LEGAL REVIEW',
    title: 'Terms of Facilitation',
    metaDescription:
      'Draft Terms of Facilitation clarifying MedicureTour’s role as an independent medical tourism and travel logistics facilitator in India.',
    intro:
      'These draft terms outline the scope of MedicureTour’s facilitation role. Final governing law, payment/cancellation clauses, and corporate registration details require legal counsel review before commercial operations.',
    sections: [
      {
        heading: '1. Independent Facilitator Role',
        body: 'MedicureTour operates strictly as a medical tourism and travel logistics facilitation agency. MedicureTour is not a hospital, clinic, diagnostic laboratory, or licensed medical practitioner.',
      },
      {
        heading: '2. End of Website Responsibility & Direct Outreach',
        body: 'The website enables visitors to browse informational content and submit basic enquiries. Following submission, all consultations, hospital matching, medical-record review arrangements, quotations, and travel itineraries are coordinated directly outside the website by our team.',
      },
      {
        heading: '3. NABH-Accredited Facilitation & Quotation Targets',
        body: 'Where MedicureTour facilitates access to NABH-accredited Indian hospitals, arrangements remain subject to verified hospital accreditation, medical acceptance, and actual availability. Any stated 48-hour specialist quotation turnaround is a target timeframe only and depends on receipt of complete records and specialist availability.',
      },
      {
        heading: '4. No Online Automated Appointments or Live Payments',
        body: 'Submitting an enquiry does not book a hospital appointment or create a binding medical contract. Online payment gateways and refund schedules remain postponed/inactive on this website until separately activated.',
      },
      {
        heading: '5. Client Confirmation Required',
        body: '[Client & Legal Review Pending: Add verified corporate registration details, Indian jurisdiction/dispute resolution terms, and final service fee/refund terms upon payment activation.]',
      },
    ],
  },
  disclaimer: {
    eyebrow: 'MEDICAL & FACILITATION DISCLAIMER · REVIEW PENDING',
    title: 'Medical Disclaimer',
    metaDescription:
      'Important medical disclaimer: MedicureTour provides facilitation and travel support only—not medical diagnosis, clinical advice, or treatment guarantees.',
    intro:
      'Please read this disclaimer carefully before relying on any informational content or submitting an enquiry on MedicureTour.',
    sections: [
      {
        heading: '1. Informational Purpose Only — Not Medical Advice',
        body: 'Descriptions of medical specialities, evaluation pathways, indicative hospital stay durations, and travel logistics on MedicureTour are provided strictly for general informational and facilitation purposes. Content does not constitute medical advice, diagnosis, or a treatment recommendation.',
      },
      {
        heading: '2. No Physician-Patient Relationship or Outcome Guarantees',
        body: 'MedicureTour does not employ treating hospital physicians or practice medicine. Final clinical suitability, surgical clearance, diagnostic interpretation, treatment risks, and outcomes rest solely between the patient and the independent licensed treating doctors and hospitals.',
      },
      {
        heading: '3. No Unapproved Hospital or Doctor Affiliations',
        body: 'MedicureTour does not display unapproved hospital or doctor partnerships on this website. Any hospital facilitation is coordinated individually after enquiry review and verified institutional acceptance.',
      },
      {
        heading: '4. Medical Emergencies',
        body: 'This website and its enquiry forms are NOT designed for urgent or life-threatening medical emergencies. Seek immediate local emergency medical attention rather than waiting for an online facilitation response.',
      },
    ],
  },
};

export default function LegalPage({ docKey = 'privacy' }) {
  const { cms } = useCms();
  const doc = LEGAL_CONTENT[docKey] || LEGAL_CONTENT.privacy;

  return (
    <MedicalLayout>
      <Helmet>
        <title>
          {doc.title} | {cms.brand.name}
        </title>
        <meta name="description" content={doc.metaDescription} />
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container" style={{ maxWidth: 880 }}>
          <Link
            to="/services/medical-travel-logistics"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              marginBottom: 16,
              fontSize: '0.86rem',
              color: '#0e5a9e',
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={15} /> Back to Medical Facilitation Overview
          </Link>

          <span className="med-eyebrow">{doc.eyebrow}</span>
          <h1 className="med-title">{doc.title}</h1>
          <p className="med-subtitle" style={{ marginBottom: 24 }}>
            {doc.intro}
          </p>

          <div
            className="med-card"
            style={{
              padding: 16,
              marginBottom: 22,
              background: '#fffbeb',
              borderColor: '#fde68a',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              fontSize: '0.86rem',
              color: '#92400e',
            }}
          >
            <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Draft Notice:</strong> This page uses accurate draft language reflecting
              MedicureTour’s current workflow. Legal counsel review and verified company registration
              / contact details are required before commercial publication.
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {doc.sections.map((section) => (
              <article key={section.heading} className="med-card" style={{ padding: 22 }}>
                <h2
                  style={{
                    fontSize: '1.1rem',
                    marginBottom: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <ShieldCheck size={17} color="#1b8a82" />
                  <span>{section.heading}</span>
                </h2>
                <p style={{ fontSize: '0.92rem', color: '#43556b', lineHeight: 1.68 }}>
                  {section.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
