import { SITE_CONFIG } from '../config/siteConfig';
import type {
  ArticleItem,
  CaseStudy,
  Developer,
  FAQItem,
  GalleryItem,
  GroupOpportunity,
  TestimonialItem,
  VideoTourItem,
} from '../types';

const { hero, towerFacade, penthouseInterior, skylineResidences, corporateArchitecture, masterPlanAerial } =
  SITE_CONFIG.images;

export const DEVELOPER_PARTNERS: Developer[] = [
  {
    id: 'dev-yeida',
    name: 'YEIDA',
    shortCode: 'YEIDA',
    headquarters: 'Greater Noida & Yamuna Expressway',
    focusAreas: ['Yamuna Expressway', 'Sector 18', 'Sector 19'],
    verifiedProjectCountNote: 'Project count shown upon active developer confirmation',
    description:
      'Reference regional planning corridor featured in our showcase directory. Active group mandates are confirmed per project.',
    isReferenceSample: true,
  },
  {
    id: 'dev-ace',
    name: 'ACE Group',
    shortCode: 'ACE',
    headquarters: 'Noida & NCR',
    focusAreas: ['Sector 150', 'Sector 107', 'Greater Noida West'],
    verifiedProjectCountNote: 'Project count shown upon active developer confirmation',
    description:
      'Residential developer highlighted in our sample catalog (Ace Mahagun Medalleo, Ace Arte). Individual units purchased directly with developer.',
    isReferenceSample: true,
  },
  {
    id: 'dev-noida',
    name: 'NOIDA Sector Developments',
    shortCode: 'NOIDA',
    headquarters: 'Noida, Uttar Pradesh',
    focusAreas: ['Sector 72', 'Sector 94', 'Sector 150'],
    verifiedProjectCountNote: 'Project count shown upon active developer confirmation',
    description:
      'Represents planned Noida Authority residential corridors where collective buyer circles evaluate sanctioned master plans.',
    isReferenceSample: true,
  },
  {
    id: 'dev-m3m',
    name: 'M3M',
    shortCode: 'M3M',
    headquarters: 'Gurugram & Noida',
    focusAreas: ['Sector 94', 'Sector 97', 'Golf Course Ext.'],
    verifiedProjectCountNote: 'Project count shown upon active developer confirmation',
    description:
      'Luxury high-rise developer represented across our featured sample residences including M3M The Cullinan and Sector 94/97 corridors.',
    isReferenceSample: true,
  },
  {
    id: 'dev-gaurs',
    name: 'GAURS',
    shortCode: 'GAURS',
    headquarters: 'NCR & Yamuna Expressway',
    focusAreas: ['Yamuna Expressway', 'Noida Extension', 'Ghaziabad'],
    verifiedProjectCountNote: 'Project count shown upon active developer confirmation',
    description:
      'Established NCR township developer included in our reference partner showcase.',
    isReferenceSample: true,
  },
  {
    id: 'dev-eldeco',
    name: 'ELDECO',
    shortCode: 'ELDECO',
    headquarters: 'Delhi NCR & North India',
    focusAreas: ['Noida Sector 150', 'Gurugram', 'Sohna'],
    verifiedProjectCountNote: 'Project count shown upon active developer confirmation',
    description:
      'Long-standing residential builder included in our reference directory for collective family home purchases.',
    isReferenceSample: true,
  },
  {
    id: 'dev-godrej',
    name: 'Godrej Properties (Reference)',
    shortCode: 'GODREJ',
    headquarters: 'Mumbai & Pan-India NCR',
    focusAreas: ['Sector 150', 'Gurugram', 'Delhi'],
    verifiedProjectCountNote: 'Project count shown upon active developer confirmation',
    description:
      'National residential developer shown in the reference layout. Group buying availability depends on specific project release.',
    isReferenceSample: true,
  },
];

export const GROUP_OPPORTUNITIES: GroupOpportunity[] = [
  {
    id: 'grp-daonax-72',
    propertyId: 'daonax-arc',
    projectName: 'Daonax Arc',
    developerName: 'Daonax Group (Sample)',
    location: 'Sector 72, Noida',
    city: 'Noida',
    interestedBuyers: 4,
    requiredGroupSize: 5,
    maxGroupSize: 7,
    targetConfiguration: '3 & 4 BHK Residences',
    potentialBenefits: [
      'Illustrative 5–10% group negotiation target',
      '3–5% brokerage pass-back (subject to terms)',
      'Individual allotment & independent home loan',
    ],
    nextSiteVisitDate: 'Saturday · Guided RM Inspection',
    isDemoData: true,
  },
  {
    id: 'grp-canary-150',
    propertyId: 'prateek-canary',
    projectName: 'Prateek Canary',
    developerName: 'Prateek Group (Sample)',
    location: 'Sector 150, Noida',
    city: 'Noida',
    interestedBuyers: 5,
    requiredGroupSize: 6,
    maxGroupSize: 7,
    targetConfiguration: '3 & 4 BHK Duplexes',
    potentialBenefits: [
      'Collective preferred-floor inventory discussion',
      'Sanctioned master plan & setback walkthrough',
      'Transparent developer direct payment schedule',
    ],
    nextSiteVisitDate: 'Sunday · Master Plan + Site Visit',
    isDemoData: true,
  },
  {
    id: 'grp-cullinan-94',
    propertyId: 'm3m-the-cullinan',
    projectName: 'M3M The Cullinan',
    developerName: 'M3M',
    location: 'Sector 94, Noida',
    city: 'Noida',
    interestedBuyers: 5,
    requiredGroupSize: 6,
    maxGroupSize: 6,
    targetConfiguration: '3, 4 & 5 BHK Sky Residences',
    potentialBenefits: [
      'High-ticket institutional volume leverage',
      'Brokerage cashback structure (subject to eligibility)',
      'Dedicated legal & RERA checklist review',
    ],
    nextSiteVisitDate: 'Wednesday · Private Briefing',
    isDemoData: true,
  },
  {
    id: 'grp-arte-150',
    propertyId: 'ace-arte',
    projectName: 'Ace Arte',
    developerName: 'ACE Group',
    location: 'Sector 150, Noida',
    city: 'Noida',
    interestedBuyers: 6,
    requiredGroupSize: 7,
    maxGroupSize: 7,
    targetConfiguration: '3 & 4 BHK Pre-Launch',
    potentialBenefits: [
      'Early pre-launch allotment priority discussion',
      'Collective waiver requests on PLC / club charges',
      'Direct developer booking receipt for each buyer',
    ],
    nextSiteVisitDate: 'Saturday · Pre-Launch Presentation',
    isDemoData: true,
  },
  {
    id: 'grp-medalleo-107',
    propertyId: 'ace-mahagun-medalleo',
    projectName: 'Ace Mahagun Medalleo',
    developerName: 'ACE Group',
    location: 'Sector 107, Noida',
    city: 'Noida',
    interestedBuyers: 3,
    requiredGroupSize: 5,
    maxGroupSize: 7,
    targetConfiguration: '3 & 4 BHK Luxury',
    potentialBenefits: [
      'Illustrative 5–10% extra group discount target',
      'Floor-plate & sunlight orientation comparison',
      'Relationship manager coordination end-to-end',
    ],
    nextSiteVisitDate: 'Sunday · Site Inspection',
    isDemoData: true,
  },
];

export const VIDEO_TOURS: VideoTourItem[] = [
  {
    id: 'vid-1',
    title: 'Architectural Walkthrough: Daonax Arc',
    projectName: 'Daonax Arc (Illustration)',
    location: 'Sector 72, Noida',
    duration: '01:45',
    thumbnail: towerFacade,
    highlights: [
      'Podium garden connectivity and vehicle-free central spine',
      'Master plan setback distances along Sector 72 avenue',
      '3 BHK living room & corner balcony daylight simulation',
    ],
    disclaimer: 'These are not actual footage. Impressions intended for illustration.',
  },
  {
    id: 'vid-2',
    title: 'Skyline & Clubhouse Preview: Prateek Canary',
    projectName: 'Prateek Canary (Illustration)',
    location: 'Sector 150, Noida',
    duration: '02:10',
    thumbnail: skylineResidences,
    highlights: [
      'Low-density sector greenery surrounding the residential enclave',
      'Double-height duplex living volume and terrace views',
      'Clubhouse arrival court and water body design concept',
    ],
    disclaimer: 'These are not actual footage. Impressions intended for illustration.',
  },
  {
    id: 'vid-3',
    title: 'Expressway Luxury Tour: M3M The Cullinan',
    projectName: 'M3M The Cullinan (Illustration)',
    location: 'Sector 94, Noida',
    duration: '02:25',
    thumbnail: hero,
    highlights: [
      'Acoustic separation between retail plaza and residential towers',
      'Private elevator foyer and wrap-around viewing decks',
      'Expressway connectivity toward South & East Delhi',
    ],
    disclaimer: 'These are not actual footage. Impressions intended for illustration.',
  },
  {
    id: 'vid-4',
    title: 'Interior Residence Study: M3M Jacob & Co',
    projectName: 'M3M Jacob And Co Residence (Illustration)',
    location: 'Sector 97, Noida',
    duration: '01:55',
    thumbnail: penthouseInterior,
    highlights: [
      'Limestone flooring, floor-to-ceiling glazing, and oak millwork',
      'Cross-ventilation axis across formal dining and family lounge',
      'Service utility and staff access separated from primary hall',
    ],
    disclaimer: 'These are not actual footage. Impressions intended for illustration.',
  },
  {
    id: 'vid-5',
    title: 'Township Master Plan Study: Ace Arte',
    projectName: 'Ace Arte (Illustration)',
    location: 'Sector 150, Noida',
    duration: '02:05',
    thumbnail: masterPlanAerial,
    highlights: [
      'Aerial view of green buffers, internal loops, and tower orientation',
      'Utility block placement (STP & substation) away from residences',
      'Collective group inspection checklist walkthrough',
    ],
    disclaimer: 'These are not actual footage. Impressions intended for illustration.',
  },
];

export const REAL_PEOPLE_GALLERY: GalleryItem[] = Array.from({ length: 14 }, (_, idx) => {
  const images = [
    hero,
    towerFacade,
    penthouseInterior,
    skylineResidences,
    corporateArchitecture,
    masterPlanAerial,
  ];
  const sampleProjects = [
    'Daonax Arc · Noida',
    'Prateek Canary · Sector 150',
    'Ace Mahagun Medalleo · Noida',
    'M3M The Cullinan · Sector 94',
    'Ace Arte · Pre-Launch',
    'Eldeco Green Reserve · Gurugram',
    'Gaurs Yamuna Crest · YEIDA',
  ];
  return {
    id: `gallery-slot-${idx + 1}`,
    slotLabel: `Slot ${String(idx + 1).padStart(2, '0')}`,
    title: `Buyer Circle Story Slot ${idx + 1}`,
    city: idx % 3 === 0 ? 'Noida' : idx % 3 === 1 ? 'Delhi NCR' : 'Gurugram',
    projectReference: sampleProjects[idx % sampleProjects.length],
    illustrativeSaving: 'Illustrative Brokerage Pass-Back & Group Terms',
    consentNote: 'Use photos with written consent only — architectural placeholder shown until client media is authorized.',
    image: images[idx % images.length],
  };
});

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'cs-revolution',
    slug: 'the-group-buying-revolution',
    title: 'The Group Buying Revolution',
    subtitle: 'How 5 independent homebuyers pool demand to unlock institutional negotiation terms',
    project: 'Illustrative Multi-Buyer Cohort (Sector 150, Noida)',
    location: 'Noida, Delhi NCR',
    investmentRange: 'Illustrative ₹2.8 Cr – ₹3.5 Cr per apartment',
    illustrativeSavings: 'Illustrative 5–10% group discount + 3–5% brokerage pass-back (subject to developer confirmation)',
    groupSize: '5 Independent Families',
    summary:
      'Instead of negotiating alone at retail list prices, five families shortlisted the same residential tower, verified sanctioned master plan setbacks together, and presented unified demand to the developer.',
    challenge:
      'Individual buyers typically face rigid retail pricing sheets and opaque channel broker commissions, with limited insight into tower setbacks or utility block placement.',
    collectiveApproach:
      'Property Group Buying organized a 5-buyer cohort, audited the sanctioned layout for open spaces and high-tension buffer zones, and negotiated directly with the developer sales leadership.',
    outcome:
      'Each buyer executed a completely separate, legally independent apartment allotment in their own name while benefiting from collective terms and transparent brokerage savings pass-back.',
    image: hero,
    isIllustrative: true,
  },
  {
    id: 'cs-noida-cluster',
    slug: 'noida-sector-72-collective',
    title: 'How Collective Buying Protects Both Price & Master Plan Quality',
    subtitle: 'Case framework: Auditing sanctioned drawings before committing booking cheques',
    project: 'Sample Case Study — Noida Expressway Cluster',
    location: 'Sector 72 & 107, Noida',
    investmentRange: 'Illustrative ₹1.84 Cr – ₹4.88 Cr',
    illustrativeSavings: 'Illustrative savings calculated on verified base price + brokerage pass-back',
    groupSize: '4–7 Families',
    summary:
      'A structured look at how buyers compare model-flat marketing promises against sanctioned municipal drawings to avoid undesirable balcony orientations near service blocks.',
    challenge:
      'Model flats showcase curated interiors but rarely reveal proximity to water treatment plants, transformer yards, or future phase high-rises.',
    collectiveApproach:
      'Our relationship manager walked the buyer group through tower-by-tower sanctioned setbacks, sunlight paths, and road widths prior to price negotiation.',
    outcome:
      'Buyers selected higher-value stacks with clear green-park exposure and avoided hidden post-possession surprises.',
    image: masterPlanAerial,
    isIllustrative: true,
  },
  {
    id: 'cs-luxury-cohort',
    slug: 'expressway-luxury-group-framework',
    title: 'Transparent Brokerage Pass-Back on High-Value Residences',
    subtitle: 'Why passing channel margins back to buyers reshapes urban home affordability',
    project: 'Sample Case Study — Sector 94 Luxury Corridor',
    location: 'Sector 94, Noida',
    investmentRange: 'Illustrative ₹6.9 Cr+',
    illustrativeSavings: 'Subject to developer-specific commercial terms & written eligibility',
    groupSize: '3–5 Families',
    summary:
      'On high-value residences, traditional brokerage percentages represent substantial capital. Our model focuses on institutional volume alignment and transparent pass-back rules.',
    challenge:
      'High-ticket buyers rarely receive structured discounts because retail enquiries arrive fragmented across multiple competing brokers.',
    collectiveApproach:
      'Consolidating 3 to 5 serious, pre-qualified buyers into a single scheduled developer meeting streamlines developer closure timelines.',
    outcome:
      'Developers gain predictable velocity without fragmented marketing spend, while buyers retain documented savings.',
    image: skylineResidences,
    isIllustrative: true,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-template-1',
    customerName: 'Verified Client Slot 01',
    initials: 'C1',
    projectName: 'Sample Project Reference (Noida)',
    city: 'Noida',
    reviewText:
      'Placeholder review slot — verified buyer testimonials will be published here once written client consent and project allotment verification are completed.',
    rating: null,
    isPlaceholderTemplate: true,
  },
  {
    id: 'test-template-2',
    customerName: 'Verified Client Slot 02',
    initials: 'C2',
    projectName: 'Sample Project Reference (Delhi NCR)',
    city: 'Delhi NCR',
    reviewText:
      'Placeholder review slot — we do not fabricate customer reviews. Real homeowner feedback on master plan audits and group savings appears here upon authorization.',
    rating: null,
    isPlaceholderTemplate: true,
  },
  {
    id: 'test-template-3',
    customerName: 'Verified Client Slot 03',
    initials: 'C3',
    projectName: 'Sample Project Reference (Gurugram)',
    city: 'Gurugram',
    reviewText:
      'Placeholder review slot — buyers who participate in a 3–7 member circle can share their verified experience using the Submit Feedback option.',
    rating: null,
    isPlaceholderTemplate: true,
  },
];

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq-1',
    category: 'About Property Group Buying',
    question: 'What is Property Group Buying?',
    answer:
      'Property Group Buying is a real estate technology and collective negotiation platform. We bring together 3 to 7 like-minded homebuyers interested in the same residential project so they can negotiate directly with the developer for bulk-style pricing and transparent brokerage pass-back, while every member buys their own individual apartment.',
  },
  {
    id: 'faq-2',
    category: 'About Property Group Buying',
    question: 'How does group buying work?',
    answer:
      'You shortlist your preferred project, express interest and attend a fact-based site visit with our relationship manager, join an active buyer group (typically 3–7 families) for that project, negotiate collectively with the developer, and finalize your individual unit purchase directly through the developer’s standard legal allotment process.',
  },
  {
    id: 'faq-3',
    category: 'About Property Group Buying',
    question: 'Why should I choose Property Group Buying over brokers or traditional channels?',
    answer:
      'Traditional brokers represent individual transactions and retain full brokerage commissions. Property Group Buying aggregates serious buyers to create institutional negotiation leverage, reads sanctioned master plans (setbacks, open spaces, utility blocks) before you commit, and passes brokerage savings back to buyers subject to agreed terms.',
  },
  {
    id: 'faq-4',
    category: 'About Property Group Buying',
    question: 'Is group buying available in every city?',
    answer:
      'Our primary operations and active showcase focus on Delhi NCR corridors (Noida, Greater Noida, Yamuna Expressway, East Delhi, and Gurugram). Additional metro corridors are evaluated based on buyer group demand and direct developer engagement.',
  },
  {
    id: 'faq-5',
    category: 'Joining a Group and Key Benefits',
    question: 'How many buyers are required to form a group?',
    answer:
      'A typical buyer circle requires 3 to 7 independent homebuyers interested in the same project. Smaller luxury cohorts may activate with 3–5 buyers, while mid-to-upper residential towers generally form groups of 4–7 buyers.',
  },
  {
    id: 'faq-6',
    category: 'Joining a Group and Key Benefits',
    question: 'Do buyers purchase their apartments individually?',
    answer:
      'Yes—always. There is no co-ownership or shared title. Each member selects their own unit, completes independent KYC, arranges their own home loan if needed, and receives an individual Builder-Buyer Agreement and sale deed directly from the developer.',
  },
  {
    id: 'faq-7',
    category: 'Joining a Group and Key Benefits',
    question: 'Are the 5–10% discount and 3–5% cashback guaranteed on every project?',
    answer:
      'No. All discount and cashback percentages shown on the platform are illustrative benchmarks and remain subject to project inventory, active group size, developer commercial policies, and written eligibility terms confirmed prior to booking.',
  },
  {
    id: 'faq-8',
    category: 'Membership and Subscription Fees',
    question: 'What does the Membership include and how do fees work?',
    answer:
      'The reference membership tier (shown illustratively at ₹1,450 one-time in our platform overview) is designed to cover master plan verification support, priority active group matching, and relationship manager coordination. Exact live billing terms are confirmed prior to any payment.',
  },
  {
    id: 'faq-9',
    category: 'Membership and Subscription Fees',
    question: 'Are there hidden brokerage charges later in the transaction?',
    answer:
      'Transparency is central to our model. Any developer commercial structure, applicable taxes, or brokerage pass-back terms are disclosed upfront in writing before you submit a booking cheque to the developer.',
  },
  {
    id: 'faq-10',
    category: 'Our Clients and Success Stories',
    question: 'How can I verify real buyer savings and contact customer support?',
    answer:
      'You can reach our team directly at info@propertygroupbuying.com or visit our office at First floor, D-1/177, New Kondli Rd, Block D, Mayur Vihar Phase III, Kondli, New Delhi, Delhi, 110096. Verified client stories and photos are published only after obtaining explicit written consent.',
  },
];

export const ARTICLES: ArticleItem[] = [
  {
    id: 'art-master-plan',
    slug: 'reading-sanctioned-master-plans-before-booking',
    category: 'Master Plan Due Diligence',
    title: 'You See the Model Flat. Why Reading the Sanctioned Master Plan Matters More.',
    excerpt:
      'Model flats showcase finishes, while sanctioned drawings reveal tower setbacks, high-tension easements, and STP placement next to your future balcony.',
    readTime: '5 min read',
    publishedLabel: 'Buyer Guide',
    author: 'Property Group Buying Advisory',
    image: masterPlanAerial,
    sections: [
      {
        heading: '1. Model Flats vs. Sanctioned Drawings',
        body: 'Marketing experience centres highlight ceiling heights and sample furnishings, but long-term livability depends on what surrounds your tower: sunlight corridors, fire-tender driveways, and tower-to-tower spacing.',
      },
      {
        heading: '2. Checking Service Blocks & Easements',
        body: 'Water treatment plants, DG exhaust stacks, and electrical substations must sit at safe buffer distances. Reviewing the sanctioned layout before locking inventory helps avoid acoustic or odour issues after possession.',
      },
      {
        heading: '3. How Collective Buyers Audit Together',
        body: 'When 3 to 7 families evaluate a project simultaneously, our relationship managers walk the entire group through sanctioned drawings so everyone makes an informed stack selection.',
      },
    ],
  },
  {
    id: 'art-collective-power',
    slug: 'economics-of-collective-homebuying-3-to-7-buyers',
    category: 'Group Buying Economics',
    title: 'The Economics of 3–7 Buyer Circles: Why Developers Listen to Unified Demand',
    excerpt:
      'Understanding how pooling individual homebuyers lowers developer acquisition costs and creates room for transparent price and brokerage benefits.',
    readTime: '4 min read',
    publishedLabel: 'Market Strategy',
    author: 'Property Group Buying Research',
    image: corporateArchitecture,
    sections: [
      {
        heading: '1. Why Individual Buyers Lose Leverage',
        body: 'A single walk-in buyer negotiates against a fixed retail price sheet. Developers rarely adjust payment plans or base rates for one unit because marketing and channel costs remain high.',
      },
      {
        heading: '2. Institutional Velocity Without Co-Ownership',
        body: 'Bringing 3 to 7 ready buyers together compresses the developer’s sales cycle. Crucially, every member still signs an independent allotment agreement for their own apartment.',
      },
      {
        heading: '3. Passing Back Channel Brokerage',
        body: 'In traditional sales, channel brokerage is retained entirely by intermediaries. Under group buying, agreed brokerage savings can be passed back to participating buyers subject to eligibility.',
      },
    ],
  },
  {
    id: 'art-noida-expressway',
    slug: 'noida-sector-150-and-expressway-corridor-checklist',
    category: 'Market Insights',
    title: 'Noida Sector 150 & Expressway Corridor: Buyer Checklist for 2026',
    excerpt:
      'Key RERA verification steps, density ratios, and connectivity milestones to examine before joining a buyer group along Noida Expressway.',
    readTime: '6 min read',
    publishedLabel: 'Corridor Brief',
    author: 'NCR Advisory Desk',
    image: skylineResidences,
    sections: [
      {
        heading: '1. Green Cover & Sector Density',
        body: 'Sector 150 is planned as a low-density sports and green residential hub. Always verify ground coverage and sanctioned FAR rather than relying solely on brochure claims.',
      },
      {
        heading: '2. RERA & Escrow Verification',
        body: 'Confirm active UP-RERA registration numbers, quarterly construction updates, and designated escrow account details directly on the official portal before transferring booking funds.',
      },
      {
        heading: '3. Comparing Pre-Launch vs. Ready-to-Move',
        body: 'Ready-to-move apartments eliminate delivery timeline risk, while pre-launch entries offer early stack choice. Group buying supports both categories with tailored checklists.',
      },
    ],
  },
];
