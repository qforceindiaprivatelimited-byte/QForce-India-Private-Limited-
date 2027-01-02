export type PageRoute =
  | 'home'
  | 'about'
  | 'security'
  | 'facility'
  | 'lifecycle'
  | 'careers'
  | 'branches'
  | 'contact'
  | 'erp';

export interface HeroSlide {
  id: string;
  tabLabel: string;
  kicker: string;
  title: string;
  copy: string;
  image: string;
  objectPosition: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  highlights: string[];
  scope: {
    deployment: string;
    dailyDuties: string[];
    compliance: string[];
  };
  image: string;
  imagePosition?: string;
  category: 'security' | 'facility';
}

export interface PillarItem {
  number: string;
  title: string;
  description: string;
}

export interface AssuredItem {
  code: string;
  title: string;
  description: string;
}

export interface LifecycleStage {
  id: string;
  stageNumber: string;
  phase: 'Hiring & Vetting' | 'Training & Duty' | 'Exit & Settlement';
  phaseKey: 'hiring' | 'training' | 'exit';
  title: string;
  shortTitle: string;
  ownerDesk: string;
  timeline: string;
  summary: string;
  auditRecord: string;
  steps: string[];
  documents: string[];
}

export interface OpenPosition {
  id: string;
  title: string;
  roleValue: string;
  shiftInfo: string;
  locations: string;
  requirements: string[];
  documents: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  location: string;
  category: 'security' | 'housekeeping';
  image: string;
  imagePosition?: string;
}

export interface BranchItem {
  id: string;
  type: 'Head Office' | 'Corporate Office' | 'Regional Branch';
  state: string;
  city: string;
  region: 'South' | 'West' | 'North & East';
  address: string;
  phone: string;
  email: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface MilestoneStat {
  id: string;
  value: string;
  label: string;
}

export const COMPANY_INFO = {
  name: 'Q-Force India Private Limited',
  logo: '/assets/qforce-logo.webp',
  tagline: 'Your Security. Our Responsibility.',
  certificationLine: 'PSARA Licenced · ISO 9001-2015 Certified · ESTD 2017',
  established: '2017',
  primaryPhone: '+91 88611 42868',
  primaryPhoneHref: 'tel:+918861142868',
  secondaryPhone: '+91 77606 88868',
  secondaryPhoneHref: 'tel:+917760688868',
  whatsappNumber: '918861142868',
  email: 'info@q-force.in',
  emailHref: 'mailto:info@q-force.in',
  website: 'www.q-force.in',
  websiteHref: 'https://www.q-force.in',
  headOffice:
    'KH No 377, 1st Floor, Gandhi Circle, Near Chowdeshwari Temple, Varthur, Bengaluru, Karnataka, 560087',
  headOfficeShort: 'Varthur, Bengaluru 560087',
  headOfficeMapUrl:
    'https://www.google.com/maps/search/?api=1&query=KH%20No%20377%2C%201st%20Floor%2C%20Gandhi%20Circle%2C%20Varthur%2C%20Bengaluru%2C%20Karnataka%20560087',
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'guarding',
    tabLabel: '01. Uniformed Guarding',
    kicker: 'PSARA LICENCED · ISO 9001-2015 CERTIFIED · ESTD 2017',
    title: 'Disciplined Security & Integrated Protection.',
    copy: 'Alert, background-verified security guards for apartments, corporate offices, commercial hubs, and industrial belts backed by written post orders and 24/7 supervision.',
    image: '/assets/aistudio/unnamed__3__4ed67874.webp',
    objectPosition: 'center 20%',
  },
  {
    id: 'parade',
    tabLabel: '02. Parade & Drill Training',
    kicker: 'PSARA LICENCED · ISO 9001-2015 CERTIFIED · ESTD 2017',
    title: 'Parade Discipline & Turnout Standards.',
    copy: 'Every Q-Force India guard completes foot drills, visitor register SOPs, shift-handover etiquette, and uniform inspections before deployment to your premises.',
    image: '/assets/aistudio/unnamed__1__63327688.png',
    objectPosition: 'center 25%',
  },
  {
    id: 'fire',
    tabLabel: '03. Fire & Emergency Drills',
    kicker: 'PSARA LICENCED · ISO 9001-2015 CERTIFIED · ESTD 2017',
    title: 'Fire Safety & Emergency Response Readiness.',
    copy: 'Practical extinguisher demonstrations, evacuation briefings, and night patrol audits keep your site prepared for critical incidents around the clock.',
    image: '/assets/aistudio/unnamed_4905b5a1.png',
    objectPosition: 'center 30%',
  },
  {
    id: 'facility',
    tabLabel: '04. Facility & Lobby Care',
    kicker: 'PSARA LICENCED · ISO 9001-2015 CERTIFIED · ESTD 2017',
    title: 'Facility Manager, Housekeeping, STP/WTP & Technical Services.',
    copy: 'Trusted Integrated Facility Management combining Facility Managers, Housekeeping, Electricians, Plumbers, STP/WTP Plant Operators, Pool Care, Pest Control, and Gardening.',
    image: '/assets/aistudio/qforce_hero_facility_v2_1795700822361_5fdf490e.webp',
    objectPosition: 'center 22%',
  },
  {
    id: 'housekeeping',
    tabLabel: '05. Housekeeping Squads',
    kicker: 'PSARA LICENCED · ISO 9001-2015 CERTIFIED · ESTD 2017',
    title: 'Spotless Workplaces & Residential Communities.',
    copy: 'Uniformed, ID-badged housekeeping squads operating on structured daily checklists, safe chemical handling, and active site supervision across Bengaluru and Pan-India.',
    image: '/assets/aistudio/unnamed__4__ffcbdc47.webp',
    objectPosition: 'center 20%',
  },
];

export const HOME_STATS = [
  { value: 'ESTD 2017', label: 'Trusted Across India' },
  { value: '9 + 9', label: 'Security & Facility Services' },
  { value: '24/7', label: 'Operations Control Room' },
  { value: '100%', label: 'Verified & Compliant Manpower' },
];

export const WHY_CHOOSE_CONTENT = {
  eyebrow: 'Why Choose Q-Force India Private Limited?',
  title: 'Your Safety, Our Responsibility.',
  paragraphs: [
    'At Q-Force India Private Limited, we believe that security and facility management are not just services; they are responsibilities that require commitment, professionalism, discipline and trust.',
    'Established in 2017, Q-Force delivers integrated Security and Facility Management Solutions designed to create safer, cleaner and better-managed environments for residential communities, corporate offices, commercial establishments, industries and IT parks.',
  ],
  differentHeading: 'What Makes Q-Force Different?',
  promiseTitle: 'Our Promise',
  promiseBody:
    "At Q-Force, we don't just deploy manpower. We build dependable service partnerships through accountability, continuous supervision, operational discipline and a commitment to client satisfaction.",
  promiseTagline:
    'Q-Force India Private Limited – Protecting People. Securing Properties. Managing Facilities. Building Trust.',
};

export const WHY_CHOOSE_PILLARS: PillarItem[] = [
  {
    number: '01',
    title: 'Trained & Verified Professionals',
    description:
      'We deploy trained, verified and professionally groomed security personnel who understand their responsibilities and follow established security procedures.',
  },
  {
    number: '02',
    title: 'Strong Supervision & Monitoring',
    description:
      'Regular site inspections, supervisor visits, attendance monitoring and performance reviews help maintain service quality and discipline.',
  },
  {
    number: '03',
    title: 'Complete Facility Management',
    description:
      'From housekeeping and gardening to electrical, plumbing, STP/WTP operations and swimming pool maintenance, we provide comprehensive facility support.',
  },
  {
    number: '04',
    title: 'Standard Operating Procedures (SOPs)',
    description:
      'Clearly defined duties, reporting procedures, visitor management, emergency response protocols and site-specific operating standards.',
  },
  {
    number: '05',
    title: 'Client-Focused Approach',
    description:
      "We understand every client's requirements and develop customized service solutions to meet operational needs and expectations.",
  },
  {
    number: '06',
    title: 'Technology-Enabled Operations',
    description:
      'We emphasize digital attendance, workforce monitoring, reporting and technology-driven operational management.',
  },
];

export const ASSURED_CONTENT = {
  eyebrow: 'Assured Services',
  title:
    'Q-Force India Private Limited – Committed to Reliable, Professional & Consistent Service Delivery.',
  paragraphs: [
    'At Q-Force India Private Limited, we assure our clients of dependable security and facility management services through trained manpower, effective supervision, structured Standard Operating Procedures (SOPs) and continuous performance monitoring.',
    'Our commitment is to deliver services that meet agreed standards, maintain operational discipline and provide peace of mind to every client.',
  ],
  assurancesHeading: 'Our Service Assurances',
  commitmentHeading: 'Our Commitment to You',
  commitments: [
    'Consistent service quality.',
    'Professional and disciplined workforce.',
    'Transparent operational reporting.',
    'Timely issue resolution.',
    'Continuous improvement.',
    'Long-term client relationships.',
  ],
};

export const ASSURED_SERVICES: AssuredItem[] = [
  {
    code: '01',
    title: 'Security & Safety Assurance',
    description:
      'Trained security personnel, access control, visitor management and emergency response procedures.',
  },
  {
    code: '02',
    title: 'Verified Manpower Deployment',
    description:
      'Background verification, document checks, appropriate training and professional grooming.',
  },
  {
    code: '03',
    title: 'Regular Supervision',
    description:
      'Site inspections, attendance verification, duty monitoring and performance assessments.',
  },
  {
    code: '04',
    title: 'Operational Continuity',
    description:
      'Structured shift management and prompt coordination to minimize service disruptions.',
  },
  {
    code: '05',
    title: 'Statutory & Regulatory Compliance',
    description:
      'Commitment to applicable labour laws, statutory requirements, licensing and contractual obligations.',
  },
  {
    code: '06',
    title: 'Client Support & Accountability',
    description:
      'Responsive communication, complaint resolution and regular service reviews.',
  },
];

export const SECURITY_SERVICES: ServiceItem[] = [
  {
    id: 'apartment-security',
    number: '01',
    title: 'Apartment Security Guard',
    summary:
      'Residential gate security, visitor screening, delivery verification, and gated community access management.',
    highlights: [
      '24/7 main gate and perimeter access control',
      'Courteous visitor and vendor verification via Smart Gate',
      'Scheduled night patrolling and incident log reporting',
    ],
    scope: {
      deployment: '8-hour & 12-hour rotational shifts with weekly-off reliever pool',
      dailyDuties: [
        'Manage resident, guest, cab, and delivery entry with digital/register verification',
        'Enforce parking rules, move-in/move-out gate passes, and basement checks',
        'Conduct hourly night patrol rounds and report anomalies to the association',
      ],
      compliance: [
        'Written residential Post Orders approved by the Management Committee',
        '100% Aadhaar, PAN, address & PCC verification before site onboarding',
        'Monthly EPF, ESIC, and bank-transfer wage proof with invoice',
      ],
    },
    image: '/assets/aistudio/step_1055_media_14_76c90f75.jpg',
    imagePosition: 'center top',
    category: 'security',
  },
  {
    id: 'commercial-security',
    number: '02',
    title: 'Commercial Security Guard',
    summary:
      'Disciplined security coverage for commercial complexes, retail spaces, showrooms, and business premises.',
    highlights: [
      'Front-entrance screening and crowd guidance',
      'Parking bay regulation and storefront asset monitoring',
      'Structured shift handovers with supervisory audits',
    ],
    scope: {
      deployment: 'Uniformed guards matched to mall, showroom, and business hours',
      dailyDuties: [
        'Conduct bag screening, metal detector checks, and courteous patron guidance',
        'Prevent unauthorized access to service corridors, terraces, and stockrooms',
        'Maintain key-control registers and opening/closing security checklists',
      ],
      compliance: [
        'Regular field officer turnout and alertness checks',
        'Fire-extinguisher and emergency evacuation briefing compliance',
        'Digital attendance with live Operations Control Room backup',
      ],
    },
    image: '/assets/aistudio/step_1055_media_13_0f2111fc.jpg',
    imagePosition: 'center top',
    category: 'security',
  },
  {
    id: 'corporate-security',
    number: '03',
    title: 'Corporate Security Guard',
    summary:
      'Front-of-house security personnel for offices, IT parks, headquarters, and corporate workplaces.',
    highlights: [
      'Turnstile, badge, and reception access coordination',
      'Sharp corporate grooming and visitor hospitality etiquette',
      'Emergency evacuation and fire-response readiness',
    ],
    scope: {
      deployment: 'Multilingual, hospitality-trained corporate security teams',
      dailyDuties: [
        'Verify employee ID badges, contractor permits, and guest escort approvals',
        'Coordinate material inward/outward passes with admin & IT asset desks',
        'Support fire drills, emergency assembly counts, and VIP arrival protocol',
      ],
      compliance: [
        'ISO 9001-2015 documented SOPs and incident reporting format',
        'PSARA compliant training certificate on file per deployed guard',
        'Dedicated Client Relationship Manager for monthly SLA review',
      ],
    },
    image: '/assets/aistudio/step_1055_media_12_41b5a609.jpg',
    imagePosition: 'center top',
    category: 'security',
  },
  {
    id: 'industrial-security',
    number: '04',
    title: 'Industrial Security Guard',
    summary:
      'Dedicated site protection for factories, logistics parks, warehouses, and manufacturing facilities.',
    highlights: [
      'Material gate-pass and weighbridge verification',
      'Truck movement, dock, and loading-bay control',
      'Round-the-clock perimeter watch and PPE safety compliance',
    ],
    scope: {
      deployment: 'Heavy-duty perimeter and gate-control teams for 24/7 plants',
      dailyDuties: [
        'Inspect inbound/outbound vehicles against invoices, DC, and gate passes',
        'Prevent pilferage through frisking protocols and scrap-movement supervision',
        'Track contract labour headcount and safety-gear compliance at entry gates',
      ],
      compliance: [
        'Audit-ready statutory payroll, minimum wage, and PF/ESIC records',
        'Unannounced night-shift patrol audits by Area Operations Officers',
        'Safety PPE issuance including safety shoes, vests, and torches',
      ],
    },
    image: '/assets/aistudio/Industrial_d2406168_7b2612ad.webp',
    imagePosition: 'center top',
    category: 'security',
  },
  {
    id: 'escort-security',
    number: '05',
    title: 'Escort Security Guard',
    summary:
      'Reliable escort and movement-security support for approved corporate transit and employee commute requirements.',
    highlights: [
      'Trained escort personnel for late-night employee cabs',
      'Route discipline and safe-drop confirmation protocols',
      'Direct coordination with corporate transport helpdesks',
    ],
    scope: {
      deployment: 'Per-trip or shift-based escort guards across IT corridors',
      dailyDuties: [
        'Accompany first/last employee passengers on approved night routes',
        'Confirm safe residential drop before clearing vehicle departure',
        'Report traffic incidents, route deviations, or breakdowns immediately',
      ],
      compliance: [
        'Strict police clearance and prior character verification',
        'Zero-alcohol and courteous conduct briefing before every shift',
        'Live escalation link to Q-Force 24/7 Operations Desk',
      ],
    },
    image: '/assets/aistudio/Escort_2b0b1559_0581b950.webp',
    imagePosition: 'center center',
    category: 'security',
  },
  {
    id: 'gunman',
    number: '06',
    title: 'Gunman',
    summary:
      'Armed security personnel deployed strictly subject to applicable licensing, verification, and legal requirements.',
    highlights: [
      'Licensed and background-verified armed guards',
      'Bank, ATM, cash-transit, and high-value asset coverage',
      'Strict weapon-safety and regulatory adherence',
    ],
    scope: {
      deployment: 'Licensed armed guards for financial & high-risk installations',
      dailyDuties: [
        'Deter unauthorized intrusion at bank branches, vaults, and cash vans',
        'Maintain safe firearm custody and daily ammunition check logs',
        'Coordinate immediate law-enforcement escalation if threats arise',
      ],
      compliance: [
        'Valid individual arms licence verified and archived on site',
        'Medical, eyesight, and psychological fitness clearance',
        'Strict compliance with PSARA and Arms Act regulations',
      ],
    },
    image: '/assets/aistudio/step_1055_media_9_ec2e5db9.jpg',
    imagePosition: 'center top',
    category: 'security',
  },
  {
    id: 'bodyguard',
    number: '07',
    title: 'Bodyguard',
    summary:
      'Discreet close-protection services tailored for executives, visiting dignitaries, and specific personal assignments.',
    highlights: [
      'Executive appearance with discreet protective vigilance',
      'Event, hotel, and point-to-point movement planning',
      'Flexible short-term and ongoing assignment options',
    ],
    scope: {
      deployment: 'Executive protection specialists in formal suit or tactical attire',
      dailyDuties: [
        'Advance route and venue entry/exit assessment prior to arrival',
        'Continuous close-perimeter awareness during public appearances',
        'Liaison with drivers, venue managers, and client security desks',
      ],
      compliance: [
        'Non-disclosure and strict client confidentiality protocol',
        'Priority recruitment from Ex-Servicemen & defensive training backgrounds',
        'Direct supervisor monitoring throughout assignment duration',
      ],
    },
    image: '/assets/aistudio/step_1055_media_7_f105577f.jpg',
    imagePosition: 'center top',
    category: 'security',
  },
  {
    id: 'cctv-amc',
    number: '08',
    title: 'CCTV Installation & AMC',
    summary:
      'End-to-end CCTV installation, control-room monitoring support, and scheduled annual maintenance contracts.',
    highlights: [
      'Site survey, camera placement, and NVR/DVR setup',
      'Trained control-room operators for live surveillance',
      'Preventive health checks and fast fault resolution',
    ],
    scope: {
      deployment: 'Surveillance setup + dedicated monitoring desk operators',
      dailyDuties: [
        'Install IP/HD dome, bullet, and PTZ cameras with clean cabling',
        'Monitor live camera walls, access logs, and perimeter alerts',
        'Backup incident footage securely and verify hard-disk health daily',
      ],
      compliance: [
        'Quarterly preventive maintenance schedules under AMC contracts',
        'Footage privacy and authorized-access logbook adherence',
        'Rapid technician dispatch for camera or power-supply faults',
      ],
    },
    image: '/assets/aistudio/step_1131_media_5_25a8135c.jpg',
    imagePosition: 'center 20%',
    category: 'security',
  },
  {
    id: 'event-qrf-security',
    number: '09',
    title: 'Event & Patrol Audit Security',
    summary:
      'Dedicated crowd management, corporate event protection, and mobile night-patrol supervision across multi-site portfolios.',
    highlights: [
      'Corporate summits, exhibitions, and community event guarding',
      'Unannounced night-patrol audit teams for active sites',
      'Unified command desk with rapid standby guard dispatch',
    ],
    scope: {
      deployment: 'Rapid-mobilization event teams & roving field officers',
      dailyDuties: [
        'Manage invitation screening, VIP zones, stage security, and parking flow',
        'Execute surprise night checks across guard posts with photo/GPS logs',
        'Coordinate emergency crowd dispersal and medical/fire access lanes',
      ],
      compliance: [
        'Pre-event site risk walk-through and written deployment plan',
        'Uniformed teams equipped with radios, whistles, and ID badges',
        'Post-event/audit summary report submitted to management',
      ],
    },
    image: '/assets/aistudio/unnamed__3__019030c0.png',
    imagePosition: 'center 20%',
    category: 'security',
  },
];

export const FACILITY_SERVICES: ServiceItem[] = [
  {
    id: 'facility-manager',
    number: '01',
    title: 'Facility Manager',
    summary:
      'Single-point operational leadership covering daily site coordination, staff supervision, vendor follow-up, and reporting.',
    highlights: [
      'Daily rounds, checklists, and SLA compliance tracking',
      'Coordination across housekeeping, security, and technical teams',
      'Clear MIS reporting for committees and corporate teams',
    ],
    scope: {
      deployment: 'Dedicated on-site Facility Manager or Estate Supervisor',
      dailyDuties: [
        'Conduct morning briefings, attendance checks, and full-property walk-throughs',
        'Resolve resident/employee helpdesk tickets and track AMC vendor schedules',
        'Manage consumables inventory, preventive maintenance calendars, and budgets',
      ],
      compliance: [
        'Monthly MIS dashboards covering incidents, uptime, and audit scores',
        'Coordination for fire-safety, lift, DG, and statutory inspections',
        'Unified escalation point linking client committee and Q-Force HQ',
      ],
    },
    image: '/assets/aistudio/Facility_Manager_6ad5aa95_b26beda3.webp',
    imagePosition: 'center top',
    category: 'facility',
  },
  {
    id: 'housekeeping',
    number: '02',
    title: 'Housekeeping Services',
    summary:
      'Structured housekeeping teams, cleaning schedules, and hygiene upkeep for welcoming commercial and residential spaces.',
    highlights: [
      'Daily lobby, corridor, washroom, and workstation cleaning',
      'Safe chemical dilution, colour-coded tools, and PPE usage',
      'Uniformed squads led by dedicated site supervisors',
    ],
    scope: {
      deployment: 'Male & female housekeeping crews for day and rotational shifts',
      dailyDuties: [
        'Sweeping, damp mopping, glass cleaning, dusting, and lift-cabin sanitization',
        'Hourly washroom cleaning, restocking checklists, and waste segregation',
        'Basement sweeping, stairwell upkeep, and common-area floor care',
      ],
      compliance: [
        'Daily supervisor sign-off sheets and hygiene audit logs',
        'Standard Q-Force grey/navy uniforms with visible photo ID badges',
        'Full EPF, ESIC, and statutory wage compliance with monthly proof',
      ],
    },
    image: '/assets/aistudio/Housekeeping_b021c1a2_91c1dd50.webp',
    imagePosition: 'center top',
    category: 'facility',
  },
  {
    id: 'garden-service',
    number: '03',
    title: 'Garden Service',
    summary:
      'Routine gardening, lawn care, hedge pruning, watering, and green-area maintenance to keep landscapes vibrant.',
    highlights: [
      'Scheduled pruning, mowing, weeding, and seasonal planting',
      'Soil care, watering schedules, and organic manure upkeep',
      'Dedicated gardeners for campuses, tech parks, and apartments',
    ],
    scope: {
      deployment: 'Trained full-time gardeners and landscape maintenance teams',
      dailyDuties: [
        'Daily lawn watering, leaf sweeping, and potted indoor/outdoor plant care',
        'Regular hedge trimming, edging, mulching, and dry-frond removal',
        'Organic compost handling and drip-irrigation line visual checks',
      ],
      compliance: [
        'Seasonal planting calendar aligned with campus aesthetics',
        'Safe storage of gardening shears, mowers, and eco-friendly inputs',
        'Supervised attendance and uniform standards on every shift',
      ],
    },
    image: '/assets/aistudio/Gardner_c3e3357d_bc9be8a5.webp',
    imagePosition: 'center top',
    category: 'facility',
  },
  {
    id: 'electrician-services',
    number: '04',
    title: 'Electrician Services',
    summary:
      'Qualified electrical technicians for routine inspection, panel monitoring, preventive maintenance, and repair support.',
    highlights: [
      'LT panel checks, lighting maintenance, and fault tracing',
      'DG set and power-backup routine monitoring support',
      'Safety-first procedures using insulated diagnostic tools',
    ],
    scope: {
      deployment: 'ITI-qualified / Wireman-licensed electricians across shifts',
      dailyDuties: [
        'Maintain voltage, load, EB meter, and DG diesel/runtime logbooks',
        'Rectify lighting, socket, MCB, common-area fixture, and wiring faults',
        'Support scheduled preventive checks on distribution boards and earthing',
      ],
      compliance: [
        'Lockout/tagout safety and insulated gloves/shoes PPE discipline',
        'Daily energy-reading sheets submitted to Facility Manager',
        'Escalation coordination with OEM vendors for major transformer/UPS jobs',
      ],
    },
    image: '/assets/aistudio/Electrician_fd8d9dad_9d516984.webp',
    imagePosition: 'center top',
    category: 'facility',
  },
  {
    id: 'plumber-services',
    number: '05',
    title: 'Plumber Services',
    summary:
      'Responsive plumbing repairs, pump-room checks, pipeline inspections, and routine water-system maintenance.',
    highlights: [
      'Leak rectification, valve servicing, and fixture repairs',
      'Hydro-pneumatic and transfer pump routine checks',
      'Water meter logs and overhead tank inspections',
    ],
    scope: {
      deployment: 'Experienced residential, commercial, and MEP plumbing staff',
      dailyDuties: [
        'Inspect domestic, flushing, and raw-water transfer pump pressures daily',
        'Fix leaking taps, flush valves, traps, sumps, and shaft-line joints promptly',
        'Log overhead/underground tank levels and tanker water receipts',
      ],
      compliance: [
        'Preventive inspection checklists reducing water wastage and seepage',
        'Organized toolkits and ID-badged uniforms for apartment visits',
        'Daily maintenance register reviewed by site supervisor',
      ],
    },
    image: '/assets/aistudio/Plumber_1e71697e_2a8a1703.webp',
    imagePosition: 'center top',
    category: 'facility',
  },
  {
    id: 'stp-plant',
    number: '06',
    title: 'STP / WTP Plant Operation',
    summary:
      'Scheduled sewage and water treatment plant operation, daily parameter logging, and preventive equipment maintenance.',
    highlights: [
      'Regular pH, TDS, MLSS, and water-clarity monitoring logs',
      'Blower, filter, MBR/SBR, and dosing system routine upkeep',
      'Consistent documentation aligned with environmental norms',
    ],
    scope: {
      deployment: '3-shift or dedicated STP/WTP operators for uninterrupted plants',
      dailyDuties: [
        'Operate air blowers, bar screens, clarifiers, PSF/ACF filters, and dosing pumps',
        'Record inlet/outlet water-quality metrics and residual chlorine checks every shift',
        'Execute scheduled backwashing, sludge dewatering, and pump alternation',
      ],
      compliance: [
        'Audit-ready daily operational logbooks for PCB/client inspections',
        'Safe chemical handling with proper PPE and signage discipline',
        'Immediate fault alert escalation to Facility Manager and Operations Desk',
      ],
    },
    image: '/assets/aistudio/STP_Operator_0b2571de_a9c84669.webp',
    imagePosition: 'center top',
    category: 'facility',
  },
  {
    id: 'swimming-pool',
    number: '07',
    title: 'Swimming Pool Maintenance',
    summary:
      'Routine pool skimming, vacuuming, filtration checks, and water-quality testing for safe recreational spaces.',
    highlights: [
      'Daily surface skimming, brushing, and pool-deck hygiene',
      'Balanced chemical dosing and water-test kit logging',
      'Pump, sand-filter, and circulation system checks',
    ],
    scope: {
      deployment: 'Trained pool technicians for apartments, clubs, and hotels',
      dailyDuties: [
        'Skim floating debris, vacuum pool floor, and brush tiles/overflow channels',
        'Test pH and free chlorine levels daily and log readings at pool room',
        'Run filtration cycles, backwash sand filters, and maintain deck safety',
      ],
      compliance: [
        'Safe chemical storage away from resident/guest access areas',
        'Water clarity and hygiene logs available for committee review',
        'Coordination on pump repair and seasonal deep-cleaning schedules',
      ],
    },
    image: '/assets/aistudio/Swimming_Pool_4820f193_5a091643.webp',
    imagePosition: 'center top',
    category: 'facility',
  },
  {
    id: 'pest-control',
    number: '08',
    title: 'Pest Control',
    summary:
      'Planned pest-control treatments using proper protective gear for cleaner, healthier residential and commercial premises.',
    highlights: [
      'Scheduled crawling-insect, rodent, and general treatments',
      'Targeted common-area, basement, garbage-room, and pantry care',
      'Trained technicians wearing safety goggles, gloves, and PPE',
    ],
    scope: {
      deployment: 'Scheduled AMC teams & on-call treatment specialists',
      dailyDuties: [
        'Perform gel baiting, perimeter spraying, fogging, and rodent-station checks',
        'Cover STP rooms, electrical ducts, drains, and waste-collection zones',
        'Provide advance safety notice and post-treatment sign-off sheets',
      ],
      compliance: [
        'Approved formulations applied using calibrated stainless sprayers',
        'Mandatory safety goggles, masks, and nitrile gloves during operations',
        'Treatment calendar and service acknowledgements maintained on site',
      ],
    },
    image: '/assets/aistudio/Pest_Control_b1ef3ab6_a19bce2c.webp',
    imagePosition: 'center top',
    category: 'facility',
  },
  {
    id: 'pantry-deep-clean',
    number: '09',
    title: 'Pantry, Office Support & Deep Cleaning',
    summary:
      'Hospitality-oriented pantry staff, office support associates, and periodic machine-assisted deep cleaning teams.',
    highlights: [
      'Beverage service, conference-room setup, and pantry hygiene',
      'Office-boy / runner support for corporate documentation',
      'Periodic scrubbing, upholstery, and façade-glass deep cleaning',
    ],
    scope: {
      deployment: 'Trained support staff & scheduled deep-cleaning crews',
      dailyDuties: [
        'Maintain spotless cafeteria/pantry counters, appliances, and crockery hygiene',
        'Prepare boardrooms for meetings and assist with internal office logistics',
        'Execute weekend deep-cleaning drives for lobbies, corridors, and tiles',
      ],
      compliance: [
        'Personal hygiene, grooming, and food-safe handling awareness',
        'Background-verified personnel issued uniform aprons and photo IDs',
        'Unified billing alongside core housekeeping and security contracts',
      ],
    },
    image: '/assets/aistudio/unnamed_2da772ab.webp',
    imagePosition: 'center 20%',
    category: 'facility',
  },
];

export const SECURITY_LIFECYCLE: LifecycleStage[] = [
  {
    id: 'sec-01',
    stageNumber: '01',
    phase: 'Hiring & Vetting',
    phaseKey: 'hiring',
    title: 'Walk-In Recruitment & Physical Screening',
    shortTitle: 'Recruitment & Screening',
    ownerDesk: 'Branch Recruitment Desk',
    timeline: 'Day 1 (Walk-In)',
    summary:
      'Walk-in physical fitness, height, eyesight, communication, and basic literacy evaluation at our recruitment desk.',
    auditRecord: 'Signed Walk-In Screening & Interview Assessment Sheet',
    steps: [
      'Physical fitness evaluation: posture, height/weight check, vision clarity, and stamina verification',
      'Basic literacy test: ability to read visitor passes, gate slips, and maintain English/local shift registers',
      'Age & eligibility check (21–45 years under PSARA norms; priority for Ex-Servicemen & NCC cadets)',
      'Structured HR interview assessing alertness, verbal composure, and rotational shift readiness',
    ],
    documents: [
      'Resume / Bio-Data',
      '10th / Educational Certificate',
      '2 Passport Photographs',
    ],
  },
  {
    id: 'sec-02',
    stageNumber: '02',
    phase: 'Hiring & Vetting',
    phaseKey: 'hiring',
    title: 'KYC, Reference & Police Vetting',
    shortTitle: 'KYC & Police Vetting',
    ownerDesk: 'Compliance & Vigilance Cell',
    timeline: 'Days 1–3',
    summary:
      'Aadhaar, PAN, bank passbook, permanent address check, reference verification, and police antecedent filing.',
    auditRecord: 'Verified Guard Personal Dossier & PCC Filing Receipt',
    steps: [
      'Verify original Aadhaar Card, PAN Card, and Bank Passbook name/account match',
      'Conduct permanent address verification and previous employer reference calls',
      'Submit character and antecedent verification application with local police authorities',
      'Digitally archive candidate dossier before advancing to uniform issuance',
    ],
    documents: [
      'Aadhaar Card & PAN Card',
      'Bank Passbook / Cancelled Cheque',
      'Previous Employment Relieving / Reference',
      'Police Verification Application Receipt',
    ],
  },
  {
    id: 'sec-03',
    stageNumber: '03',
    phase: 'Hiring & Vetting',
    phaseKey: 'hiring',
    title: 'Statutory Enrolment & Uniform Kit',
    shortTitle: 'Statutory & Uniform Kit',
    ownerDesk: 'HR Payroll & Stores Desk',
    timeline: 'Day 3–4',
    summary:
      'Employee code creation, EPF UAN/ESIC registration, appointment letter, and full Q-Force uniform kit issue.',
    auditRecord: 'Employee Code, Active UAN/ESIC Card & Uniform Issue Register',
    steps: [
      'Generate unique Q-Force Employee ID and issue signed appointment letter',
      'Activate statutory EPF (UAN) and ESIC coverage for timely benefits',
      'Issue complete uniform set: shirt, trousers, cap, belt, whistle, lanyard, and boots',
      'Log all issued assets against employee code in the Stores Issue Register',
    ],
    documents: [
      'Signed Appointment Letter',
      'UAN / ESIC Enrolment Slip',
      'Uniform & Asset Acknowledgement Form',
    ],
  },
  {
    id: 'sec-04',
    stageNumber: '04',
    phase: 'Training & Duty',
    phaseKey: 'training',
    title: 'Induction, Parade & Fire Safety Training',
    shortTitle: 'Training & Certification',
    ownerDesk: 'Q-Force India Training Academy',
    timeline: 'Days 4–7',
    summary:
      'Foot drill, saluting, turnout, visitor register SOPs, soft skills, fire safety, and emergency evacuation training.',
    auditRecord: 'PSARA Training Completion Certificate & Field Readiness Sign-Off',
    steps: [
      'Foot drill, saluting, posture, turnout, and respectful resident/guest etiquette',
      'Visitor register, material gate-pass, Smart Gate app, and incident-log SOPs',
      'Hands-on fire extinguisher classes (ABC/CO2/Foam) and evacuation coordination',
      'Practical readiness sign-off by trainer prior to active site mobilization',
    ],
    documents: [
      'PSARA Training Attendance Sheet',
      'Fire Safety Drill Record',
      'Field Readiness Assessment Sign-Off',
    ],
  },
  {
    id: 'sec-05',
    stageNumber: '05',
    phase: 'Training & Duty',
    phaseKey: 'training',
    title: 'Site Deployment & Client Handover',
    shortTitle: 'Site Deployment',
    ownerDesk: 'Area Operations Supervisor',
    timeline: 'Day 7 (Mobilization)',
    summary:
      'Assign personnel to client posts with written Post Orders, walkthrough orientation, and shift-handover sign-off.',
    auditRecord: 'Confirmed Guard Deployment & Client Handover Acknowledgement',
    steps: [
      'Brief guard on site-specific Post Orders, emergency numbers, and key locations',
      'Introduce deployed staff to client manager/committee representative',
      'Activate biometric or Smart Gate attendance profile for the assigned site',
      'Map standby weekly-off reliever schedule to guarantee zero unmanned posts',
    ],
    documents: [
      'Signed Site Post Orders Acknowledgement',
      'Client Deployment Handover Note',
      'Shift Roster Sheet',
    ],
  },
  {
    id: 'sec-06',
    stageNumber: '06',
    phase: 'Training & Duty',
    phaseKey: 'training',
    title: 'Live Duty, Supervision & Statutory Payroll',
    shortTitle: 'Operations & Payroll',
    ownerDesk: '24/7 Command & Field Patrol',
    timeline: 'Ongoing Tenure',
    summary:
      'Daily attendance tracking, surprise night patrol audits, timely bank-transfer salary with EPF/ESIC, and appraisals.',
    auditRecord: '100% Post Coverage, Audited Attendance & Statutory Compliance Record',
    steps: [
      'Monitor shift attendance daily via Smart Gate/biometric and 24/7 Control Room',
      'Conduct unannounced supervisor night checks and monthly SLA reviews',
      'Process timely bank-transfer salary with downloadable payslip and PF/ESIC ECR',
      'Evaluate high-performing guards for supervisor promotion pathways',
    ],
    documents: [
      'Monthly Attendance & Audit Log',
      'Salary Slip & Bank Transfer Proof',
      'EPF / ESIC ECR Compliance Proof',
    ],
  },
  {
    id: 'sec-07',
    stageNumber: '07',
    phase: 'Exit & Settlement',
    phaseKey: 'exit',
    title: 'Notice Period & Exit Interview Review',
    shortTitle: 'Notice & Exit Review',
    ownerDesk: 'HR & Operations Desk',
    timeline: 'Notice Period (15–30 Days)',
    summary:
      'Formal resignation submission, handover planning, reliever deployment, and structured exit feedback review.',
    auditRecord: 'Approved Separation Request & Exit Interview Summary',
    steps: [
      'Receive written resignation or separation notice and log last working date',
      'Arrange replacement guard handover with zero interruption to client post',
      'Conduct confidential exit interview to gather workplace & supervision feedback',
      'Verify final duty days and pending leave/attendance reconciliation',
    ],
    documents: [
      'Written Resignation / Notice Form',
      'Site Handover Confirmation',
      'Exit Interview Feedback Sheet',
    ],
  },
  {
    id: 'sec-08',
    stageNumber: '08',
    phase: 'Exit & Settlement',
    phaseKey: 'exit',
    title: 'No-Dues Clearance & Full Settlement',
    shortTitle: 'Clearance & F&F Pay',
    ownerDesk: 'Accounts, Stores & Compliance',
    timeline: 'Within 7–15 Days of Last Day',
    summary:
      'Uniform and ID card return checklist, relieving letter, and transparent full-and-final bank settlement.',
    auditRecord: 'Signed NDC, Relieving Letter & F&F Settlement Receipt',
    steps: [
      'Recover company ID card, uniform set, belt, cap, whistle, and site keys',
      'Issue signed No-Dues Clearance (NDC) after Stores & Operations verification',
      'Transfer final salary, dues, and applicable statutory payouts to bank account',
      'Provide experience/relieving letter and guide PF withdrawal/transfer status',
    ],
    documents: [
      'No-Dues Clearance (NDC) Form',
      'Uniform / ID Return Receipt',
      'Relieving Letter & F&F Statement',
    ],
  },
];

export const FACILITY_LIFECYCLE: LifecycleStage[] = [
  {
    id: 'fac-01',
    stageNumber: '01',
    phase: 'Hiring & Vetting',
    phaseKey: 'hiring',
    title: 'Role Screening & Trade Assessment',
    shortTitle: 'Recruitment & Screening',
    ownerDesk: 'Facility HR Desk',
    timeline: 'Day 1 (Walk-In)',
    summary:
      'Evaluate housekeeping stamina, technical ITI/plumbing/STP credentials, hygiene mindset, and shift availability.',
    auditRecord: 'Candidate Intake & Trade Skill Sheet',
    steps: [
      'Check physical readiness, grooming, and willingness for rotational facility shifts',
      'Verify ITI/Wireman licences for electricians and hands-on STP/plumbing skill checks',
      'Screen attitude toward residential etiquette, resident safety, and teamwork',
      'Shortlist with zero recruitment fees charged to any candidate',
    ],
    documents: [
      'Resume / Skill Bio-Data',
      'ITI / Wireman Certificate (Technical)',
      '2 Passport Photographs',
    ],
  },
  {
    id: 'fac-02',
    stageNumber: '02',
    phase: 'Hiring & Vetting',
    phaseKey: 'hiring',
    title: 'KYC & Background Verification',
    shortTitle: 'KYC & Reference Check',
    ownerDesk: 'Compliance & Vigilance Cell',
    timeline: 'Days 1–3',
    summary:
      'Aadhaar, PAN, bank account verification, permanent address proof, and previous site supervisor reference check.',
    auditRecord: 'Verified KYC & Police Verification File',
    steps: [
      'Verify Aadhaar, PAN, and bank passbook copies for direct payroll transfer',
      'Validate residential address and confirm prior employment references',
      'File police character verification receipt for deployed property access',
      'Archive digital employee record before kit and badge issuance',
    ],
    documents: [
      'Aadhaar Card & PAN Card',
      'Bank Passbook Copy',
      'Previous Work Reference / PCC Receipt',
    ],
  },
  {
    id: 'fac-03',
    stageNumber: '03',
    phase: 'Hiring & Vetting',
    phaseKey: 'hiring',
    title: 'Statutory Onboarding & PPE / Uniform Issue',
    shortTitle: 'Statutory & PPE Kit',
    ownerDesk: 'HR Payroll & Stores Desk',
    timeline: 'Day 3–4',
    summary:
      'Active UAN/ESIC enrolment, Q-Force facility uniform, photo ID badge, safety gloves, masks, and boots.',
    auditRecord: 'Active UAN/ESIC & Uniform / PPE Register',
    steps: [
      'Create Employee ID and complete EPF/ESIC statutory portal registration',
      'Issue role-specific uniform (housekeeping grey/navy, technical navy, garden green)',
      'Supply safety PPE: gloves, goggles, masks, aprons, and safety footwear',
      'Collect signed Stores receipt for uniform and diagnostic/cleaning tools',
    ],
    documents: [
      'Appointment Letter',
      'UAN / ESIC Enrolment Card',
      'Uniform & PPE Issue Receipt',
    ],
  },
  {
    id: 'fac-04',
    stageNumber: '04',
    phase: 'Training & Duty',
    phaseKey: 'training',
    title: 'Chemical, Electrical & SOP Induction',
    shortTitle: 'SOP & Safety Training',
    ownerDesk: 'Operations Training Lead',
    timeline: 'Days 4–6',
    summary:
      'Colour-coded cleaning SOPs, chemical dilution, electrical lockout/tagout, STP testing, and resident etiquette.',
    auditRecord: 'Task SOP Induction Completion Sheet',
    steps: [
      'Train housekeeping staff on colour-coded cloths, wet-floor signs, and sanitization',
      'Review electrical, plumbing, STP/WTP, and pool chemical safety procedures',
      'Brief teams on waste segregation, energy logs, and emergency shutoff valves',
      'Conduct pre-shift checklist practice before site assignment',
    ],
    documents: [
      'Safety Induction Attendance Log',
      'Chemical / Equipment Handling Guide',
      'Trainer Readiness Sign-Off',
    ],
  },
  {
    id: 'fac-05',
    stageNumber: '05',
    phase: 'Training & Duty',
    phaseKey: 'training',
    title: 'Site Assignment & Shift Handover',
    shortTitle: 'Site Deployment',
    ownerDesk: 'Facility Supervisor / Manager',
    timeline: 'Day 6–7',
    summary:
      'Onboard crew at client property with zone maps, cleaning/logbook schedules, and supervisor introduction.',
    auditRecord: 'Site Deployment & Zone Assignment Sheet',
    steps: [
      'Walk staff through assigned floors, pump rooms, STP plants, or garden zones',
      'Hand over daily checklist boards, water-quality logbooks, and toolkits',
      'Register attendance ID with site Smart Gate or biometric terminal',
      'Confirm reliever backup plan for weekly offs and unplanned leave',
    ],
    documents: [
      'Zone Responsibility Checklist',
      'Daily Maintenance / Cleaning Logbook',
      'Client Supervisor Sign-Off',
    ],
  },
  {
    id: 'fac-06',
    stageNumber: '06',
    phase: 'Training & Duty',
    phaseKey: 'training',
    title: 'Supervised Operations & Monthly Payroll',
    shortTitle: 'Live Duty & Payroll',
    ownerDesk: 'Facility Manager & Ops Desk',
    timeline: 'Ongoing Tenure',
    summary:
      'Daily checklist audits, consumable tracking, timely bank-transfer salary, EPF/ESIC proof, and skill upgrades.',
    auditRecord: 'Monthly Audit Score, Attendance & ECR Slip',
    steps: [
      'Review daily washroom, lobby, electrical, plumbing, and STP logs with client',
      'Run periodic refresher sessions on deep cleaning, safety, and pest-control PPE',
      'Credit timely monthly salary directly via bank transfer with statutory slips',
      'Promote consistent staff to Senior Technician or Floor Supervisor roles',
    ],
    documents: [
      'Daily Checklist & Log Archive',
      'Monthly MIS Compliance Summary',
      'Salary Slip & PF/ESIC ECR Proof',
    ],
  },
  {
    id: 'fac-07',
    stageNumber: '07',
    phase: 'Exit & Settlement',
    phaseKey: 'exit',
    title: 'Notice Period & Tool / Logbook Handover',
    shortTitle: 'Notice & Handover',
    ownerDesk: 'HR & Facility Desk',
    timeline: 'Notice Period (15–30 Days)',
    summary:
      'Structured transition of site keys, technical logbooks, machinery custody, and replacement briefing.',
    auditRecord: 'Separation Notice & Site Handover Log',
    steps: [
      'Log resignation notice and confirm final shift date with Facility Manager',
      'Brief replacement technician/associate on equipment quirks and daily schedules',
      'Reconcile pending overtime, leave days, and final attendance count',
      'Conduct exit conversation to document suggestions for better site support',
    ],
    documents: [
      'Resignation Notice Form',
      'Equipment & Logbook Handover Sheet',
      'Exit Review Summary',
    ],
  },
  {
    id: 'fac-08',
    stageNumber: '08',
    phase: 'Exit & Settlement',
    phaseKey: 'exit',
    title: 'Clearance, Relieving & Full Settlement',
    shortTitle: 'Clearance & F&F Pay',
    ownerDesk: 'Accounts, Stores & Compliance',
    timeline: 'Within 7–15 Days of Last Day',
    summary:
      'Return of ID badges, uniforms, PPE, and tools followed by NDC issuance and transparent F&F settlement.',
    auditRecord: 'NDC, Relieving Letter & F&F Receipt',
    steps: [
      'Collect uniform, photo ID card, safety kit, and assigned site toolkits',
      'Complete Stores & Accounts verification for No-Dues Clearance',
      'Credit final bank-transfer settlement with clear itemized earnings slip',
      'Issue experience/relieving certificate and share UAN/PF guidance',
    ],
    documents: [
      'No-Dues Clearance (NDC) Certificate',
      'Asset & Uniform Return Receipt',
      'Relieving Letter & Final Settlement Slip',
    ],
  },
];

export const OPEN_POSITIONS: OpenPosition[] = [
  {
    id: 'pos-guard',
    title: 'Security Guard (Male & Female)',
    roleValue: 'Security Guard (Male & Female)',
    shiftInfo: '8-Hour & 12-Hour Rotational Shifts · Fresher or 1+ year experience',
    locations: 'Varthur, Panathur, Bellandur, Whitefield, HSR, Electronic City',
    requirements: [
      'Age 21–45 years, physically fit with clear eyesight',
      'Minimum 10th pass (able to read/write basic English & local registers)',
      'Clean police record and disciplined uniform turnout',
    ],
    documents:
      'Aadhaar Card & PAN Card · Bank Passbook Copy · 4 Passport Photos & Educational Cert',
  },
  {
    id: 'pos-supervisor',
    title: 'Site Security Supervisor / Facility Manager',
    roleValue: 'Site Security Supervisor / Facility Manager',
    shiftInfo: 'Day / Rotational Supervision · 3+ years or Defence / Facility Management Experience',
    locations: 'Outer Ring Road & Whitefield Campuses',
    requirements: [
      'Leadership ability to manage 10–30 guard posts or facility teams per site',
      'Fluent in Kannada, English, and Hindi',
      'Experienced in fire drills, MEP coordination & client reporting',
    ],
    documents:
      'Discharge Book (if Ex-Serviceman) · Aadhaar, PAN & Police Clearance · Experience Certificates',
  },
  {
    id: 'pos-technical',
    title: 'Electrician, Plumber & STP Plant Operator',
    roleValue: 'Electrician / Plumber / STP Operator',
    shiftInfo: 'Day Shift / 3-Shift STP Operations · 2+ years technical facility maintenance',
    locations: 'Varthur, Sarjapur, Whitefield & ORR Apartments',
    requirements: [
      'ITI / Wireman license for Electricians; hands-on STP/WTP/Plumbing skill',
      'Capable of maintaining daily pump, DG & water-quality logbooks',
      'Clean police record and disciplined uniform conduct',
    ],
    documents:
      'Technical / ITI Certificate · Aadhaar, PAN & Bank Passbook · 4 Passport Photos',
  },
  {
    id: 'pos-support',
    title: 'Gardener, Pool Care, Pest Control & Factory Manpower',
    roleValue: 'Gardener / Pool Care / Pest Control / Factory Manpower',
    shiftInfo: 'Day / Plant Rotational Shifts · Fresher or Experienced',
    locations: 'Bengaluru Tech Parks, Estates & Industrial Belts',
    requirements: [
      'Physically active with commitment to punctual shift attendance',
      'Training provided in uniform turnout, safety PPE & equipment use',
      'Timely salary with full EPF & ESIC benefits',
    ],
    documents: 'Aadhaar Card & PAN Card · Bank Passbook Copy · 4 Passport Photos',
  },
];

export const BENGALURU_ZONES = [
  'Varthur / Outer Ring Road',
  'Whitefield / Marathahalli',
  'Bellandur / Panathur / Sarjapur',
  'HSR Layout / Electronic City',
  'North Bengaluru / Hebbal',
  'Other Bengaluru / Pan-India Branch',
];

export const OPERATIONS_GALLERY: GalleryItem[] = [
  {
    id: 'fire-drill',
    title: 'Fire Safety Drill & Extinguisher Training',
    location: 'On-Site Safety Readiness',
    category: 'security',
    image: '/assets/aistudio/unnamed_4905b5a1.png',
    imagePosition: 'center 30%',
  },
  {
    id: 'security-briefing',
    title: 'Indoor Security Shift Briefing',
    location: 'Pre-Deployment Protocol',
    category: 'security',
    image: '/assets/aistudio/step_1000_media_0_fdd30100.jpg',
    imagePosition: 'center 20%',
  },
  {
    id: 'outdoor-parade',
    title: 'Guard Parade & Turnout Inspection',
    location: 'Quality Supervision',
    category: 'security',
    image: '/assets/aistudio/unnamed__1__63327688.png',
    imagePosition: 'center 25%',
  },
  {
    id: 'guard-lineup',
    title: 'Uniformed Security Squad Formation',
    location: 'Commercial & Industrial Sites',
    category: 'security',
    image: '/assets/aistudio/unnamed__3__019030c0.png',
    imagePosition: 'center 20%',
  },
  {
    id: 'hk-mall-team',
    title: 'Retail & Commercial Housekeeping Team',
    location: 'High-Footfall Venues',
    category: 'housekeeping',
    image: '/assets/aistudio/step_1000_media_1_330b5693.jpg',
    imagePosition: 'center 20%',
  },
  {
    id: 'hk-commercial-squad',
    title: 'Large-Scale Facility Housekeeping Crew',
    location: 'Corporate & Transit Campuses',
    category: 'housekeeping',
    image: '/assets/aistudio/unnamed__2__b9afbbde.webp',
    imagePosition: 'center 20%',
  },
  {
    id: 'hk-residential-team',
    title: 'Residential Community Housekeeping Squad',
    location: 'Gated Apartment Enclaves',
    category: 'housekeeping',
    image: '/assets/aistudio/unnamed__4__ffcbdc47.webp',
    imagePosition: 'center 20%',
  },
  {
    id: 'hk-briefing',
    title: 'Housekeeping Pre-Shift Training Session',
    location: 'Standard Operating Briefing',
    category: 'housekeeping',
    image: '/assets/aistudio/unnamed__2__64afd2f2.png',
    imagePosition: 'center 25%',
  },
  {
    id: 'hk-indoor-crew',
    title: 'Verified Uniformed Housekeeping Staff',
    location: 'ID-Badged Site Personnel',
    category: 'housekeeping',
    image: '/assets/aistudio/unnamed__1__9ac04f1f.webp',
    imagePosition: 'center 15%',
  },
  {
    id: 'hk-corridor-team',
    title: 'Corridor Hygiene & Maintenance Team',
    location: 'Healthcare & Office Interiors',
    category: 'housekeeping',
    image: '/assets/aistudio/unnamed_2da772ab.webp',
    imagePosition: 'center 20%',
  },
];

export const BRANCHES: BranchItem[] = [
  {
    id: 'bengaluru',
    type: 'Head Office',
    state: 'Karnataka',
    city: 'Bengaluru',
    region: 'South',
    address:
      'KH No. 377, 1st Floor, Gandhi Circle, Near Chowdeshwari Temple, Varthur, Bengaluru, Karnataka 560087',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
  {
    id: 'mumbai',
    type: 'Corporate Office',
    state: 'Maharashtra',
    city: 'Mumbai (Navi Mumbai)',
    region: 'West',
    address:
      'G-57, Nano Wing, Haware Fantasia Business Park, Plot No. 47, Sector 30A, Vashi, Navi Mumbai, Maharashtra 400705',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
  {
    id: 'chennai',
    type: 'Regional Branch',
    state: 'Tamil Nadu',
    city: 'Chennai',
    region: 'South',
    address:
      '576, 677, Poonamallee High Rd, Aminjikarai, Chennai, Tamil Nadu 600030',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
  {
    id: 'hyderabad',
    type: 'Regional Branch',
    state: 'Telangana',
    city: 'Hyderabad',
    region: 'South',
    address:
      'H. No. 2-41/20/2/A, Prashanth Nagar, Kondapur, Hyderabad 500084',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
  {
    id: 'visakhapatnam',
    type: 'Regional Branch',
    state: 'Andhra Pradesh',
    city: 'Visakhapatnam',
    region: 'South',
    address:
      'Do. No. 33-4-17, Nerella Koneru, Allipuram, Visakhapatnam 530004',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
  {
    id: 'bhubaneswar',
    type: 'Regional Branch',
    state: 'Odisha',
    city: 'Bhubaneswar',
    region: 'North & East',
    address: 'Plot No-1797, Mahatab Road, Old Town, Bhubaneswar 751002',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
  {
    id: 'kolkata',
    type: 'Regional Branch',
    state: 'West Bengal',
    city: 'Kolkata',
    region: 'North & East',
    address:
      'East Jafarpur, Kundubari More, PO-Nona, Chandanpukur, Barrackpore, Kolkata 700122',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
  {
    id: 'delhi',
    type: 'Regional Branch',
    state: 'Delhi NCR',
    city: 'Delhi',
    region: 'North & East',
    address: '46-Akshardham Apartment, Pocket 3, Sec-19, Dwarka, Delhi 110075',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
  {
    id: 'ranchi',
    type: 'Regional Branch',
    state: 'Jharkhand',
    city: 'Ranchi',
    region: 'North & East',
    address: 'LS78, Harmu Housing Colony, Ranchi 834002',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
  {
    id: 'ahmedabad',
    type: 'Regional Branch',
    state: 'Gujarat',
    city: 'Ahmedabad',
    region: 'West',
    address:
      '2nd Floor, Anhill Complex, Swastik Cross Roads, CG Road, Ahmedabad 380009',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
  {
    id: 'pune',
    type: 'Regional Branch',
    state: 'Maharashtra',
    city: 'Pune',
    region: 'West',
    address:
      'Shree Nivas Park, 105, A Wing, Opp. Bharat Forge, Pune, Maharashtra 411036',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
  {
    id: 'gurugram',
    type: 'Regional Branch',
    state: 'Haryana',
    city: 'Gurugram',
    region: 'North & East',
    address:
      '1st Floor, Ola Showroom, Office No. 2, Sohna - Gurgaon Rd, Islampur Village, Gurugram, Haryana 122018',
    phone: '+91 88611 42868',
    email: 'info@q-force.in',
  },
];

export const FAQS: FAQItem[] = [
  {
    id: 'faq-security-services',
    question: 'What are the security services of Q-Force India?',
    answer:
      'Q-Force India provides 9 specialized security services: Apartment Security Guards, Commercial Security Guards, Industrial & Factory Security, Office & Corporate Security, Armed Gunmen, Personal Bodyguards (PSO), Female Lady Escorts, CCTV AMC & Monitoring Support, and Event & Night Patrol Audits — all governed by written post orders and 24/7 supervision.',
  },
  {
    id: 'faq-locations',
    question: 'What are your locations of service?',
    answer:
      'We operate Pan-India from our Head Office in Varthur, Bengaluru and Corporate Office in Vashi, Navi Mumbai, with 12 branch locations covering Bengaluru, Navi Mumbai, Chennai, Hyderabad, Visakhapatnam, Bhubaneswar, Kolkata, Delhi, Ranchi, Ahmedabad, Pune, and Gurugram.',
  },
  {
    id: 'faq-training',
    question: 'Do your guards have professional training?',
    answer:
      'Yes. Before deployment, every security guard completes structured training covering parade discipline, uniform turnout, access control, visitor and vendor register SOPs, shift-handover etiquette, fire-extinguisher demonstrations, and emergency response protocols, reinforced by regular supervisor refresher briefings.',
  },
  {
    id: 'faq-other-services',
    question: 'Do you offer anything besides security?',
    answer:
      'Yes. Alongside security, Q-Force India delivers 9 technical and soft Integrated Facility Management services under one roof: Facility Managers, Housekeeping, Electricians, Plumbers, STP/WTP Plant Operators, Swimming Pool Care, Pest Control, Gardening & Landscaping, and Industrial/Deep Cleaning manpower.',
  },
  {
    id: 'faq-tailor-plans',
    question: 'Is it possible to tailor security plans differently according to the business?',
    answer:
      'Absolutely. Every site begins with a detailed requirement assessment and site survey. We customize shift patterns (8-hour or 12-hour with dedicated weekly-off relievers), post orders, headcount, access-control procedures, night patrol audits, and combined security + facility packages specifically for apartments, corporates, IT parks, commercial hubs, or factories.',
  },
  {
    id: 'faq-background',
    question: 'What do you do to ensure the reliability and background of your employees?',
    answer:
      'Every employee undergoes thorough pre-deployment vetting including Aadhaar and PAN verification, permanent and present address verification, Police Verification Certificate (PCC) / police clearance, previous employment reference checks, and bank-account verification — backed by ongoing site inspections, digital attendance, and live GPS workforce monitoring.',
  },
];

export const MILESTONE_STATS: MilestoneStat[] = [
  { id: 'clients', value: '400+', label: 'Reputed Clients' },
  { id: 'experience', value: '18', label: 'Years Of Experience' },
  { id: 'guards', value: '1500+', label: 'Professional Security Guards' },
];
