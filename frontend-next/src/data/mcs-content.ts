export const COMPANY_INFO = {
  name: 'Mangal Consultancy Services Pvt. Ltd.',
  shortName: 'MCS',
  tagline: 'Serving people since 1995',
  establishedYear: 1995,
  customersServed: 12000,
  serviceAreasCount: 10,
  email: 'mangal.cspl@gmail.com',
  phoneDisplay: '+91 99203 10129',
  phoneHref: 'tel:+919920310129',
  whatsappHref:
    'https://wa.me/919920310129?text=Hello%20Mangal%20Consultancy%20Services%2C%20I%20would%20like%20to%20schedule%20a%20consultation.',
  address:
    '38, Sonam Shopping Centre, Ground Floor, Old Golden Nest Circle, Mira Bhayandar Road, Bhayandar East, Mumbai, Maharashtra – 401105',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=38%2C%20Sonam%20Shopping%20Centre%2C%20Old%20Golden%20Nest%20Circle%2C%20Bhayandar%20East%2C%20Mumbai',
  mapsEmbedUrl:
    'https://www.google.com/maps?q=38%20Sonam%20Shopping%20Centre%2C%20Old%20Golden%20Nest%20Circle%2C%20Bhayandar%20East%2C%20Mumbai%20401105&output=embed',
} as const;

export interface ServiceItem {
  id: string;
  code: string;
  title: string;
  category: string;
  enquiryCategory: string;
  summary: string;
  details: string;
  tags: string[];
  image: string;
  imageAlt: string;
  visualIdea: string;
  featured?: boolean;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'gst-income-tax',
    code: '01',
    title: 'GST & Income Tax',
    category: 'Taxation & Filings',
    enquiryCategory: 'Accounting & Taxation',
    summary:
      'GST and income-tax related assistance, return support, registration, and compliance coordination.',
    details:
      'Assistance with GST and Income Tax processes, return documentation, reconciliation, registration requirements, and compliance coordination.',
    tags: ['GST Returns', 'Income Tax', 'Registrations'],
    image: '/images/editorial/services_tax_audit_1795861574365.jpg',
    imageAlt: 'Structured GST, audit, and taxation binders and ledgers on consultant desk',
    visualIdea: 'GST filings, ITC match & ITR prep',
    featured: true,
  },
  {
    id: 'accounting-audit',
    code: '02',
    title: 'Accounting, Book-Keeping & Audit',
    category: 'Accounts & Assurance',
    enquiryCategory: 'Accounting & Taxation',
    summary:
      'Day-to-day accounting, book-keeping, ledger maintenance, bank reconciliation, and financial statement preparation.',
    details:
      'Book-keeping and accounting support, audit-related coordination, accounting software assistance, and organising financial records.',
    tags: ['Book-Keeping', 'Reconciliation', 'Audit Prep'],
    image: '/images/services/service_accounting_ledger_1795862271025.jpg',
    imageAlt: 'General ledger book, financial charts on laptop, and cobalt blue audit binder',
    visualIdea: 'Clean books, reconciliations & audit prep',
    featured: true,
  },
  {
    id: 'dsc-roc',
    code: '03',
    title: 'DSC & ROC Compliance',
    category: 'Corporate Compliance',
    enquiryCategory: 'Documentation Services',
    summary:
      'Digital Signature Certificate assistance and ROC-related corporate compliance support.',
    details:
      'DSC application and renewal coordination, ROC filing support, compliance documentation, and process guidance for corporate requirements.',
    tags: ['DSC', 'ROC Filings', 'MCA Records'],
    image: '/images/services/service_dsc_roc_token_1795862271504.jpg',
    imageAlt: 'Digital signature USB token resting on corporate statutory compliance folders',
    visualIdea: 'USB DSC tokens & annual MCA filings',
  },
  {
    id: 'society-accounting',
    code: '04',
    title: 'Society Accounting & Audit',
    category: 'Co-operative Societies',
    enquiryCategory: 'Accounting & Taxation',
    summary:
      'Accounting, audit, and compliance support for housing and co-operative societies.',
    details:
      'Support for society books, member billing records, audit coordination, bank reconciliations, and managing committee documentation.',
    tags: ['Housing Societies', 'Society Audit', 'Committee Support'],
    image: '/images/target-societies.jpg',
    imageAlt: 'Modern Mumbai co-operative housing society residential building',
    visualIdea: 'Member billing & housing society audits',
  },
  {
    id: 'trademark-logo',
    code: '05',
    title: 'Trademark & Logo Registration',
    category: 'Brand & IP',
    enquiryCategory: 'Documentation Services',
    summary:
      'Guidance and documentation support for trademark and logo registration processes.',
    details:
      'Documentation coordination for trademark and logo applications, supporting you cleanly through each filing milestone.',
    tags: ['Trademark', 'Logo Filing', 'IP Support'],
    image: '/images/services/service_trademark_ip_1795862272578.jpg',
    imageAlt: 'Brand mark grid blueprints and embossed certificate portfolio on wooden desk',
    visualIdea: 'Logo class search & IP brand protection',
  },
  {
    id: 'banking-npa',
    code: '06',
    title: 'Banking & NPA Solutions',
    category: 'Banking & Credit',
    enquiryCategory: 'Banking & Loan Assistance',
    summary:
      'NPA-related assistance and bank-loan settlement guidance and coordination.',
    details:
      'Guidance and documentation coordination for NPA-related matters and bank-loan settlement discussions, subject to lender policies.',
    tags: ['NPA Matters', 'Loan Settlement', 'Banking Docs'],
    image: '/images/editorial/wealth_banking_growth_1795861576113.jpg',
    imageAlt: 'Modern banking and financial district towers illuminated at twilight',
    visualIdea: 'NPA restructuring & bank OTS support',
  },
  {
    id: 'govt-subsidy',
    code: '07',
    title: 'Government Registration & Subsidy',
    category: 'Schemes & Registrations',
    enquiryCategory: 'Business Consultancy',
    summary:
      'Support with applicable government registrations and subsidy-related processes.',
    details:
      'Information and documentation assistance for relevant government registrations, MSME/scheme filings, and subsidy applications.',
    tags: ['Registrations', 'Subsidy Support', 'Documentation'],
    image: '/images/services/service_govt_subsidy_1795862272427.jpg',
    imageAlt: 'MSME project dossiers, cobalt binders, and industrial blueprint on desk',
    visualIdea: 'MSME registrations & capital subsidies',
  },
  {
    id: 'insurance-mf',
    code: '08',
    title: 'Insurance & Mutual Funds',
    category: 'Wealth Coordination',
    enquiryCategory: 'Financial Consultancy',
    summary:
      'Insurance and mutual-fund related assistance and service coordination.',
    details:
      'Service coordination and assistance with insurance and mutual-fund enquiries through appropriately authorised providers.',
    tags: ['Insurance', 'Mutual Funds', 'Authorised Providers'],
    image: '/images/services/service_insurance_wealth_1795862273074.jpg',
    imageAlt: 'Wealth growth bar folio, brass compass, and cobalt leather portfolio',
    visualIdea: 'Risk cover & goal-based mutual funds',
  },
  {
    id: 'legal-consultancy',
    code: '09',
    title: 'Legal-Related Consultancy',
    category: 'Legal Coordination',
    enquiryCategory: 'Legal-Related Consultancy',
    summary:
      'Legal documentation support and coordination with qualified advocates for notices and agreements.',
    details:
      'Organised matter timelines, documentation support, and coordination with qualified advocates wherever required.',
    tags: ['Notices', 'Agreements', 'Advocate Coordination'],
    image: '/images/services/service_legal_advisory_1795862273775.jpg',
    imageAlt: 'Bound legal agreements, fountain pen, and brass balance scales on walnut desk',
    visualIdea: 'Agreements, notices & advocate prep',
  },
  {
    id: 'general-consultancy',
    code: '10',
    title: 'General Consultancy',
    category: 'Advisory',
    enquiryCategory: 'Other Enquiry',
    summary:
      'Practical guidance and coordination for business, financial, and documentation needs.',
    details:
      'One point of contact for individuals, societies, and businesses navigating complex statutory or operational workflows.',
    tags: ['Business Advisory', 'Process Clarity', 'Custom Support'],
    image: '/images/editorial/about_consultancy_office_1795861574204.jpg',
    imageAlt: 'Senior MCS advisors collaborating with business clients across compliance desk',
    visualIdea: 'End-to-end compliance & workflow clarity',
  },
];

export interface ClientSegment {
  label: string;
  detail: string;
  image: string;
  alt: string;
}

export const CLIENT_SEGMENTS: ClientSegment[] = [
  {
    label: 'Individuals & Salaried Professionals',
    detail: 'Income tax returns, loan EMI planning & personal documentation',
    image: '/images/target-individuals.jpg',
    alt: 'Personal finance and tax planning desk for individuals and salaried professionals',
  },
  {
    label: 'Co-operative Housing Societies',
    detail: 'Society accounting, reconciliations & statutory audit coordination',
    image: '/images/target-societies.jpg',
    alt: 'Modern Mumbai co-operative housing society residential building',
  },
  {
    label: 'MSMEs, Traders & Proprietors',
    detail: 'GST filings, day-to-day book-keeping, registrations & subsidies',
    image: '/images/target-msme.jpg',
    alt: 'Clean boutique office workspace for MSMEs and business owners',
  },
  {
    label: 'Private Limited Companies & LLPs',
    detail: 'ROC compliance, DSC coordination & corporate governance support',
    image: '/images/target-corporates.jpg',
    alt: 'Executive conference room representing Private Limited companies and LLPs',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    tag: 'UNDERSTAND',
    title: 'Share your requirement',
    description:
      'Tell us what you need and share relevant background, notices, or available documents—without sending passwords or OTPs.',
  },
  {
    step: '02',
    tag: 'PLAN',
    title: 'Review the next steps',
    description:
      'We clarify applicable processes, identify missing documentation, and map a practical timeline before any work begins.',
  },
  {
    step: '03',
    tag: 'SUPPORT',
    title: 'Move forward confidently',
    description:
      'We provide agreed consultancy assistance and coordinate with authorised professionals where statutory sign-off is required.',
  },
];

export const WHY_MCS_PILLARS = [
  {
    title: 'Serving since 1995',
    description:
      'Nearly three decades of continuous local presence in Mumbai supporting families, societies, and businesses.',
  },
  {
    title: '12,000+ Customers Served',
    description:
      'Proven across diverse consultancy, compliance, taxation, banking, and documentation engagements.',
  },
  {
    title: 'One Point of Contact',
    description:
      'Ten coordinated consultancy areas under one roof so you do not have to chase multiple disconnected vendors.',
  },
  {
    title: 'Transparent & Authorised',
    description:
      'Clear document checklists upfront; statutory services requiring licences are coordinated through qualified professionals.',
  },
];

export const KNOWLEDGE_GUIDES = [
  {
    id: 'gst-records',
    tag: 'GST & Business',
    title: 'Getting your records ready for GST return work',
    summary:
      'A simple preparation checklist for organising sales, purchase, and tax records before a return is prepared.',
    steps: [
      'Keep sales invoices, credit notes, and debit notes organised for the relevant tax period.',
      'Separate purchase invoices, expense records, and available input-tax-credit documentation.',
      'Reconcile books of account with the information available on the GST portal.',
      'Identify missing invoices, amendments, unusual differences, and transactions needing review.',
      'Have registration details and prior-period references available when seeking assistance.',
    ],
    note: 'Eligibility, reporting requirements, and due dates depend on the taxpayer and current rules. Verify applicable requirements for your filing period.',
  },
  {
    id: 'society-audit',
    tag: 'Housing Society',
    title: 'Preparing society accounts and audit records',
    summary:
      'Organise common accounting records to make review, reconciliation, and audit coordination more efficient.',
    steps: [
      'Maintain updated member, flat, and maintenance-billing records.',
      'Keep bank statements, cash book, ledger, receipts, and payment vouchers in order.',
      'Prepare reconciliations for bank balances, member dues, deposits, and major expense heads.',
      'Arrange committee minutes, agreements, invoices, and supporting documents by period.',
      'List unresolved differences and pending confirmations for discussion with the appointed professional.',
    ],
    note: 'Statutory audit requirements and timelines depend on applicable law and society circumstances.',
  },
  {
    id: 'roc-dsc',
    tag: 'Corporate Compliance',
    title: 'Documents to organise before ROC or DSC assistance',
    summary:
      'Prepare basic entity and authorised-person information before beginning a corporate filing or digital-signature request.',
    steps: [
      "Keep the entity's legal name, identification numbers, and registered-office details handy.",
      'Identify the directors, designated partners, or authorised signatories involved in the request.',
      'Arrange the latest relevant company or LLP records and prior filing references.',
      'Check whether identity, address, authorisation, or board/partner documentation is required.',
      'Confirm current forms, requirements, fees, and filing deadlines before submission.',
    ],
    note: 'Do not share OTPs, passwords, or private-key files through a general enquiry form.',
  },
  {
    id: 'legal-prep',
    tag: 'Legal Consultancy',
    title: 'What to prepare before seeking legal consultancy',
    summary:
      'A practical checklist to help organise your matter before discussing it with an advocate or legal professional.',
    steps: [
      'Write a short, factual timeline of events, including important dates and organisations involved.',
      'Collect relevant agreements, notices, letters, receipts, property papers, and supporting records.',
      'Keep copies of emails, messages, and earlier communications arranged in date order.',
      'Note any court, tribunal, authority, or notice deadlines mentioned in the documents.',
      'Prepare a clear list of questions and the outcome or clarification you are seeking.',
    ],
    note: 'Do not sign documents, ignore a notice, or miss a stated deadline based solely on an online checklist.',
  },
];

export const COMPLIANCE_CALENDAR = [
  { obligation: 'GSTR-1 (monthly)', schedule: '11th of following month' },
  { obligation: 'GSTR-3B (monthly)', schedule: '20th of following month' },
  { obligation: 'GSTR-1 (quarterly, QRMP)', schedule: '13th after quarter' },
  { obligation: 'GSTR-3B (quarterly, QRMP)', schedule: '22nd / 24th after quarter, as applicable' },
  { obligation: 'TDS deposit (non-govt deductors)', schedule: 'Generally 7th of following month' },
];

export const DOCUMENT_CHECKLISTS: Record<string, { label: string; items: string[] }> = {
  gst: {
    label: 'GST Registration',
    items: [
      'PAN of proprietor / business',
      'Aadhaar and authorised signatory details',
      'Business address proof',
      'Bank account proof / cancelled cheque',
      'Photograph and contact details',
      'Business constitution documents, if applicable',
    ],
  },
  itr: {
    label: 'Income Tax Return',
    items: [
      'PAN and Aadhaar',
      'Form 16 / income details',
      'Bank statements and interest certificates',
      'Investment / deduction proofs, if applicable',
      'Capital gains or other income details, if applicable',
      'Previous year return / tax records',
    ],
  },
  roc: {
    label: 'ROC / Company Compliance',
    items: [
      'Company / LLP master details',
      'Certificate of Incorporation and constitutional documents',
      'Director / partner details and DIN / DPIN, as applicable',
      'Financial statements and audit report, if applicable',
      'Registers, minutes, and statutory records',
      'Previous ROC filings and challans',
    ],
  },
  society: {
    label: 'Housing Society Audit',
    items: [
      'Registration certificate and bye-laws',
      'Previous year audited financial statements',
      'Cash book, ledger, and bank statements',
      'Member / maintenance collection records',
      'Invoices, vouchers, and expense supporting',
      'Fixed asset register and investment details',
    ],
  },
  accounts: {
    label: 'Accounting & Audit Support',
    items: [
      'Bank statements and bank reconciliation',
      'Sales and purchase invoices',
      'Expense vouchers and bills',
      'Cash book and ledger / trial balance',
      'Payroll and statutory payment records, if applicable',
      'Previous financial statements and audit records',
    ],
  },
};

export const FAQS = [
  {
    q: 'What services does Mangal Consultancy Services provide?',
    a: 'Our service areas include DSC and ROC compliance, society accounting and audit, GST, Income Tax, trademark and logo registration, accounts, accounting software, government registration and subsidy assistance, NPA and bank-loan settlement support, legal-related documentation assistance, and insurance and mutual-fund related assistance.',
  },
  {
    q: 'Who can approach MCS?',
    a: 'Individuals, housing societies, professionals, proprietors, and businesses can contact us with their consultancy and documentation requirements.',
  },
  {
    q: 'What should I share for an initial enquiry?',
    a: 'Briefly describe your requirement and the relevant entity or service area. Please do not send sensitive identity, banking, or financial documents until a secure method and the need for those documents have been confirmed.',
  },
  {
    q: 'Can I visit the office?',
    a: 'Our office is at 38, Sonam Shopping Centre, Ground Floor, Old Golden Nest Circle, Mira Bhayandar Road, Bhayandar East, Mumbai, Maharashtra – 401105. Please contact us before visiting to confirm availability.',
  },
  {
    q: 'Are all services provided directly by MCS?',
    a: 'Some activities may require a licensed, registered, or otherwise authorised professional or provider. Such services are subject to applicable laws, eligibility, and provider requirements.',
  },
  {
    q: 'How long does it take to complete a service or compliance work?',
    a: 'Timelines depend on the type of service, completeness of documents, applicable due dates, and the processing time of the relevant government department, bank, or authority. We discuss an indicative timeline after understanding your requirement.',
  },
  {
    q: 'How are consultancy charges decided?',
    a: 'Charges vary according to the nature and complexity of the work, documentation involved, and applicable professional or statutory fees. Please share your requirement so that scope and applicable charges can be discussed before proceeding.',
  },
  {
    q: 'Can I get assistance if some documents are missing?',
    a: 'Yes. You can first share which documents are available and what is pending. We help identify the documents generally required for your service and explain the next steps.',
  },
];

export const ENQUIRY_SERVICES = [
  'Business Consultancy',
  'Financial Consultancy',
  'Banking & Loan Assistance',
  'Accounting & Taxation',
  'Documentation Services',
  'Legal-Related Consultancy',
  'Other Enquiry',
] as const;

export interface EngagementPackage {
  id: string;
  tier: string;
  name: string;
  summary: string;
  enquiryCategory: string;
  highlighted?: boolean;
  deliverables: string[];
  ctaLabel: string;
}

export const ENGAGEMENT_PACKAGES: EngagementPackage[] = [
  {
    id: 'individual-tax',
    tier: 'Individuals & Professionals',
    name: 'Personal Tax & Loan Desk',
    summary:
      'Structured support for annual tax filings, income documentation, and loan-eligibility preparation.',
    enquiryCategory: 'Financial Consultancy',
    deliverables: [
      'Income Tax Return documentation & filing prep',
      'Form 16, bank interest & deduction organisation',
      'Home & personal loan EMI / FOIR planning',
      'Insurance & mutual-fund service coordination',
    ],
    ctaLabel: 'Request Personal Scope',
  },
  {
    id: 'msme-society',
    tier: 'Most Requested · MSMEs & Societies',
    name: 'Ongoing Compliance & Accounts',
    summary:
      'Continuous monthly and quarterly bookkeeping, GST filings, reconciliation, and audit readiness under one roof.',
    enquiryCategory: 'Accounting & Taxation',
    highlighted: true,
    deliverables: [
      'Monthly / quarterly GSTR-1 & GSTR-3B coordination',
      'Ledger maintenance & bank reconciliation',
      'Co-operative housing society billing & audit prep',
      'Government registration & subsidy documentation',
      'Dedicated single point of contact in Mumbai',
    ],
    ctaLabel: 'Select Compliance Scope',
  },
  {
    id: 'corporate-legal',
    tier: 'Companies, LLPs & Banking',
    name: 'Corporate, ROC & Credit Advisory',
    summary:
      'Focused filings, digital signatures, trademark documentation, and bank-loan or legal coordination.',
    enquiryCategory: 'Documentation Services',
    deliverables: [
      'DSC issuance & MCA / ROC compliance support',
      'Trademark & logo filing documentation',
      'NPA & bank-loan settlement coordination',
      'Matter timelines & advocate coordination',
    ],
    ctaLabel: 'Request Corporate Scope',
  },
];

