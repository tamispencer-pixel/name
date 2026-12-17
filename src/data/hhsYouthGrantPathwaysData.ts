/**
 * HHS Youth Grant Root Codes, Agency Partnership Prerequisites,
 * 15 LA County Libraries × HHS Youth Network, and Post-High-School 3-Track Launchpad
 * (Track 1: Trade School · Track 2: Get a Job · Track 3: Going to College)
 *
 * A Place Where There's Hope™ (APWTH™) — Searching for a second chance at life™
 * EIN 68-0639086 · NPI# 1770386245 · SAM.gov UEI VD9SSKVWEF45 · CAGE 4S0Z2
 */

export type RootCodeCategory = "entity" | "naics" | "ntee" | "cfda_aln";

export interface HHSGrantRootCode {
  id: string;
  category: RootCodeCategory;
  categoryLabel: string;
  code: string;
  title: string;
  agencyOrRegistry: string;
  purpose: string;
  copyValue: string;
}

export interface HHSGrantPrerequisite {
  id: string;
  stepNumber: string;
  title: string;
  authority: string;
  description: string;
  defaultCompleted: boolean;
  statusNote: string;
  portalLabel: string;
  portalUrl: string;
}

export type LibraryCorridor =
  | "all"
  | "south_bay_lennox"
  | "compton_watts"
  | "southeast_gateway"
  | "east_pomona";

export interface LACountyLibraryPartner {
  id: string;
  branchNumber: string;
  name: string;
  city: string;
  corridor: Exclude<LibraryCorridor, "all">;
  corridorLabel: string;
  addressNote: string;
  hhsProgramAlignment: string;
  youthLaunchpadFocus: string;
  status: string;
  isFlagshipOutreach?: boolean;
}

export interface PostHSMilestone {
  id: string;
  title: string;
  detail: string;
  tokenReward: number;
}

export interface PostHSOfficialResource {
  label: string;
  url: string;
  costNote: string;
}

export interface PostHSTrack {
  id: "trade_school" | "get_a_job" | "going_to_college";
  trackNumber: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  immediateTimeline: string;
  fundingCodeMatch: string;
  accentColor: "amber" | "emerald" | "sky";
  keyPathways: string[];
  milestones: PostHSMilestone[];
  officialResources: PostHSOfficialResource[];
}

export const HHS_GRANT_ROOT_CODES: HHSGrantRootCode[] = [
  // Entity & Federal Registration Root Identifiers
  {
    id: "ent-ein",
    category: "entity",
    categoryLabel: "Entity Identifiers",
    code: "EIN 68-0639086",
    title: "IRS 501(c)(3) Public Charity Tax ID",
    agencyOrRegistry: "Internal Revenue Service (IRS)",
    purpose: "Required tax-exempt root identifier on every federal, state, county, and foundation youth grant.",
    copyValue: "68-0639086",
  },
  {
    id: "ent-uei",
    category: "entity",
    categoryLabel: "Entity Identifiers",
    code: "UEI VD9SSKVWEF45",
    title: "SAM.gov Unique Entity Identifier (Active)",
    agencyOrRegistry: "U.S. General Services Administration / SAM.gov",
    purpose: "Mandatory federal root identifier required before submitting any HHS or Grants.gov application.",
    copyValue: "VD9SSKVWEF45",
  },
  {
    id: "ent-cage",
    category: "entity",
    categoryLabel: "Entity Identifiers",
    code: "CAGE 4S0Z2",
    title: "Commercial and Government Entity Code",
    agencyOrRegistry: "SAM.gov / Defense Logistics Agency",
    purpose: "Verifies entity payment routing and federal contractor/grantee registration status.",
    copyValue: "4S0Z2",
  },
  {
    id: "ent-npi",
    category: "entity",
    categoryLabel: "Entity Identifiers",
    code: "NPI# 1770386245",
    title: "National Provider Identifier (HHS / CMS)",
    agencyOrRegistry: "U.S. Dept. of Health & Human Services (CMS)",
    purpose: "Primary HHS health and human services provider root identifier for youth wellness and support coordination.",
    copyValue: "1770386245",
  },
  {
    id: "ent-ca",
    category: "entity",
    categoryLabel: "Entity Identifiers",
    code: "CA C2906901 · CT 0269575",
    title: "California Nonprofit & Charitable Trust Registry",
    agencyOrRegistry: "CA Secretary of State & CA Attorney General",
    purpose: "Required active state good-standing root numbers for LA County and California youth grants.",
    copyValue: "CA C2906901 / CT 0269575",
  },
  {
    id: "ent-sm",
    category: "entity",
    categoryLabel: "Entity Identifiers",
    code: "Service Mark #02068134",
    title: "Registered Program Service Mark & D&B D-U-N-S®",
    agencyOrRegistry: "CA Service Mark Registry · Dun & Bradstreet · Candid Platinum 2026",
    purpose: "Verifies legitimate brand ownership, D&B credit identity, and Candid 2026 Platinum transparency.",
    copyValue: "Service Mark #02068134",
  },

  // NAICS Root Codes
  {
    id: "naics-624110",
    category: "naics",
    categoryLabel: "NAICS Codes",
    code: "624110",
    title: "Child and Youth Services",
    agencyOrRegistry: "Primary Federal NAICS (HHS / DCFS / Youth Grants)",
    purpose: "Primary SAM.gov and Grants.gov root code for youth mentorship, street diversion, foster/transition-age youth, and teen parent support.",
    copyValue: "624110",
  },
  {
    id: "naics-624310",
    category: "naics",
    categoryLabel: "NAICS Codes",
    code: "624310",
    title: "Vocational Rehabilitation & Job Readiness Services",
    agencyOrRegistry: "Federal NAICS (Trade School & Direct Employment Grants)",
    purpose: "Covers post-high-school job counseling, career placement, resume coaching, and trade school bridge programs.",
    copyValue: "624310",
  },
  {
    id: "naics-611710",
    category: "naics",
    categoryLabel: "NAICS Codes",
    code: "611710",
    title: "Educational Support Services",
    agencyOrRegistry: "Federal NAICS (Library Tutoring & College Bridge Grants)",
    purpose: "Covers academic counseling, FAFSA/college readiness, tutoring, and LA County Library educational workshops.",
    copyValue: "611710",
  },
  {
    id: "naics-624190",
    category: "naics",
    categoryLabel: "NAICS Codes",
    code: "624190",
    title: "Other Individual and Family Services",
    agencyOrRegistry: "Federal NAICS (HHS Family Stabilization & Crisis Support)",
    purpose: "Covers family preservation, self-help life skills, crisis referrals, and transitional support services.",
    copyValue: "624190",
  },

  // NTEE Nonprofit Classification Root Codes
  {
    id: "ntee-o50",
    category: "ntee",
    categoryLabel: "NTEE Codes",
    code: "O50",
    title: "Youth Development Programs",
    agencyOrRegistry: "IRS / Candid NTEE Classification",
    purpose: "Core nonprofit classification for youth leadership, character development, and after-school mentoring.",
    copyValue: "O50",
  },
  {
    id: "ntee-j22",
    category: "ntee",
    categoryLabel: "NTEE Codes",
    code: "J22",
    title: "Job Training & Vocational Readiness",
    agencyOrRegistry: "IRS / Candid NTEE Classification",
    purpose: "Signals eligibility for trade school, apprenticeship, and immediate post-high-school employment funding.",
    copyValue: "J22",
  },
  {
    id: "ntee-b90",
    category: "ntee",
    categoryLabel: "NTEE Codes",
    code: "B90",
    title: "Educational Services & College Bridge",
    agencyOrRegistry: "IRS / Candid NTEE Classification",
    purpose: "Aligns APWTH with library learning hubs, high school graduation coaching, and college access foundations.",
    copyValue: "B90",
  },
  {
    id: "ntee-p30",
    category: "ntee",
    categoryLabel: "NTEE Codes",
    code: "P30",
    title: "Children's & Youth Human Services",
    agencyOrRegistry: "IRS / Candid NTEE Classification",
    purpose: "Aligns with county HHS, DPSS, and DCFS human services partnership proposals.",
    copyValue: "P30",
  },

  // Federal HHS & Youth Workforce CFDA / ALN Assistance Listing Numbers
  {
    id: "aln-93550",
    category: "cfda_aln",
    categoryLabel: "HHS CFDA / ALN",
    code: "93.550",
    title: "Transitional Living for Homeless & At-Risk Youth",
    agencyOrRegistry: "HHS · Administration for Children & Families (FYSB)",
    purpose: "Funds life skills, safe housing bridge referrals, trade/job readiness, and college transition for ages 16–22.",
    copyValue: "93.550",
  },
  {
    id: "aln-93674",
    category: "cfda_aln",
    categoryLabel: "HHS CFDA / ALN",
    code: "93.674",
    title: "Chafee Foster Care Transition to Adulthood",
    agencyOrRegistry: "HHS · ACF / LA County DCFS ILP Alignment",
    purpose: "Directly supports graduating high school youth entering trade school, employment, or college.",
    copyValue: "93.674",
  },
  {
    id: "aln-93556",
    category: "cfda_aln",
    categoryLabel: "HHS CFDA / ALN",
    code: "93.556",
    title: "MaryLee Allen Promoting Safe and Stable Families",
    agencyOrRegistry: "HHS · Administration for Children & Families",
    purpose: "Supports community-based family preservation, teen parent support, and prevention programming.",
    copyValue: "93.556",
  },
  {
    id: "aln-93558",
    category: "cfda_aln",
    categoryLabel: "HHS CFDA / ALN",
    code: "93.558",
    title: "TANF Youth Employment & Career Bridge",
    agencyOrRegistry: "HHS · ACF / LA County DPSS Alignment",
    purpose: "Funds youth work readiness, subsidized job training, and economic self-sufficiency for low-income families.",
    copyValue: "93.558",
  },
  {
    id: "aln-93243",
    category: "cfda_aln",
    categoryLabel: "HHS CFDA / ALN",
    code: "93.243",
    title: "SAMHSA Substance Abuse & Youth Mental Resilience",
    agencyOrRegistry: "HHS · SAMHSA",
    purpose: "Supports youth prevention, peer mentoring, family education, and behavioral wellness partnerships.",
    copyValue: "93.243",
  },
  {
    id: "aln-17259",
    category: "cfda_aln",
    categoryLabel: "HHS CFDA / ALN",
    code: "17.259",
    title: "WIOA Youth Activities (Trade, Job & College)",
    agencyOrRegistry: "U.S. Dept. of Labor / LA County Youth@Work Partner",
    purpose: "Key cross-agency workforce root code connecting high school graduates to paid jobs, trade schools, and apprenticeships.",
    copyValue: "17.259",
  },
];

export const HHS_GRANT_PREREQUISITES: HHSGrantPrerequisite[] = [
  {
    id: "prereq-sam",
    stepNumber: "01",
    title: "Active SAM.gov Registration, UEI & Grants.gov AOR Role",
    authority: "SAM.gov & Grants.gov",
    description:
      "Maintain active annual SAM.gov renewal (UEI VD9SSKVWEF45 · CAGE 4S0Z2) and assign the Authorized Organization Representative (AOR) role in Grants.gov so APWTH can submit HHS youth proposals directly.",
    defaultCompleted: true,
    statusNote: "SAM.gov Active · Verify annual renewal date & Grants.gov AOR login",
    portalLabel: "Open SAM.gov",
    portalUrl: "https://sam.gov/",
  },
  {
    id: "prereq-standing",
    stepNumber: "02",
    title: "IRS 501(c)(3), California SOS/AG Good Standing, NPI# & D&B Profile",
    authority: "IRS · CA AG · CMS · D&B",
    description:
      "Keep IRS Form 990 current, CA Entity C2906901 & Charitable Trust CT 0269575 active, NPI# 1770386245 verified, D&B D-U-N-S® aligned, and Candid 2026 Platinum Seal current.",
    defaultCompleted: true,
    statusNote: "EIN 68-0639086 · NPI# 1770386245 · Candid Platinum 2026 Verified",
    portalLabel: "Open Grants.gov",
    portalUrl: "https://www.grants.gov/",
  },
  {
    id: "prereq-codes",
    stepNumber: "03",
    title: "Sync Youth Root Codes (NAICS 624110 / 624310 / 611710 & NTEE O50 / J22)",
    authority: "SAM.gov · Candid · LA County WebVen",
    description:
      "Ensure SAM.gov, Candid, and county vendor profiles explicitly list NAICS 624110 (Child & Youth Services), 624310 (Vocational/Job Readiness), and 611710 (Educational Support) so HHS reviewers auto-verify eligibility.",
    defaultCompleted: true,
    statusNote: "Primary & secondary youth root codes mapped below",
    portalLabel: "Verify NAICS Lookup",
    portalUrl: "https://www.census.gov/naics/",
  },
  {
    id: "prereq-webven",
    stepNumber: "04",
    title: "LA County Vendor Registration (WebVen) & County Solicitations Portal",
    authority: "LA County Internal Services Dept. (ISD) · DPSS · DCFS",
    description:
      "Register APWTH in LA County WebVen to receive Request for Proposals (RFPs), Master Agreements, and Community-Based Organization (CBO) contracts with LA County HHS/DPSS/DCFS/Youth@Work.",
    defaultCompleted: false,
    statusNote: "Required prerequisite before county youth grant disbursements",
    portalLabel: "LA County WebVen",
    portalUrl: "https://camisvr.co.la.ca.us/webven/",
  },
  {
    id: "prereq-ab506",
    stepNumber: "05",
    title: "California AB 506 Youth Protection: Live Scan Fingerprinting & Mandated Reporter",
    authority: "CA Dept. of Justice & CDSS",
    description:
      "Every regular youth volunteer, mentor, and staff member working inside HHS or LA County Library spaces completes DOJ/FBI Live Scan background screening, CDSS Mandated Reporter training, and two-adult visibility compliance.",
    defaultCompleted: false,
    statusNote: "Mandatory prerequisite prior to in-person library/park youth sessions",
    portalLabel: "CA Mandated Reporter",
    portalUrl: "https://mandatedreporterca.com/",
  },
  {
    id: "prereq-coi",
    stepNumber: "06",
    title: "Certificate of Insurance (COI) & Additional Insured Endorsement",
    authority: "County of Los Angeles & LA County Library Risk Management",
    description:
      "Maintain Commercial General Liability and Youth/Abuse coverage naming the County of Los Angeles and LA County Library as Additional Insured when physical branch rooms are authorized.",
    defaultCompleted: false,
    statusNote: "Submitted alongside mutually signed facility/program MOU",
    portalLabel: "LA County Library",
    portalUrl: "https://lacountylibrary.org/",
  },
  {
    id: "prereq-mou",
    stepNumber: "07",
    title: "Mutually Signed HHS & 15 LA County Library Branch MOU / Letter of Support",
    authority: "HHS Partner Agencies & LA County Library Regional Administration",
    description:
      "Execute formal Memoranda of Understanding (MOUs) covering non-exclusive youth workshop access, zero-fee educational space, referral coordination, and student privacy protections.",
    defaultCompleted: false,
    statusNote: "Pending Official MOU / TBA (Lennox outreach initiated on the 14th)",
    portalLabel: "HHS.gov Grants",
    portalUrl: "https://www.hhs.gov/grants-contracts/index.html",
  },
  {
    id: "prereq-metrics",
    stepNumber: "08",
    title: "Board-Approved Budget, Audit Readiness & 3-Track Post-HS Outcome Plan",
    authority: "APWTH Board Governance & HHS Grant Reviewers",
    description:
      "Attach line-item youth program budget, signed board resolution, and measurable graduation outcomes tracking how many high school seniors enter (1) Trade School, (2) Employment, or (3) College.",
    defaultCompleted: false,
    statusNote: "Directly powered by APWTH 3-Track Launchpad metrics",
    portalLabel: "HHS Youth.gov",
    portalUrl: "https://youth.gov/",
  },
];

export const LA_COUNTY_15_LIBRARIES_HHS: LACountyLibraryPartner[] = [
  {
    id: "lib-01",
    branchNumber: "01",
    name: "Lennox Library",
    city: "Lennox (Unincorporated LA County)",
    corridor: "south_bay_lennox",
    corridorLabel: "Lennox / South Bay",
    addressNote: "4359 Lennox Blvd, Lennox, CA 90304",
    hhsProgramAlignment: "Flagship HHS Youth Outreach & Family Resource Coordination",
    youthLaunchpadFocus: "All 3 Tracks: Trade School · Job Readiness · College Bridge",
    status: "Outreach Initiated on the 14th · Rooms Pending Official MOU / TBA",
    isFlagshipOutreach: true,
  },
  {
    id: "lib-02",
    branchNumber: "02",
    name: "Compton Library",
    city: "Compton",
    corridor: "compton_watts",
    corridorLabel: "Compton / Watts Corridor",
    addressNote: "240 W. Compton Blvd, Compton, CA 90220",
    hhsProgramAlignment: "HHS Youth Workforce & DPSS Family Stability Referrals",
    youthLaunchpadFocus: "Trade School (LATTC / Compton College CTE) & Job Prep",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-03",
    branchNumber: "03",
    name: "A C Bilbrew Library",
    city: "Willowbrook / Watts Corridor",
    corridor: "compton_watts",
    corridorLabel: "Compton / Watts Corridor",
    addressNote: "150 E. El Segundo Blvd, Los Angeles, CA 90061",
    hhsProgramAlignment: "HHS / MLK Medical Campus Youth Wellness & Teen Parenting Support",
    youthLaunchpadFocus: "Healthcare Trades (CNA/MA), College Bridge & Resume Lab",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-04",
    branchNumber: "04",
    name: "Paramount Library",
    city: "Paramount",
    corridor: "southeast_gateway",
    corridorLabel: "Paramount / Southeast Gateway",
    addressNote: "16254 Colorado Ave, Paramount, CA 90723",
    hhsProgramAlignment: "HHS After-School Youth Mentoring & Multi-City Outreach",
    youthLaunchpadFocus: "Skilled Trades, Youth@Work Job Placement & FAFSA Night",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-05",
    branchNumber: "05",
    name: "Hawthorne Library",
    city: "Hawthorne (Inglewood / Lennox Corridor)",
    corridor: "south_bay_lennox",
    corridorLabel: "Lennox / South Bay",
    addressNote: "12700 Grevillea Ave, Hawthorne, CA 90250",
    hhsProgramAlignment: "HHS Teen Life Skills, Digital Literacy & Peer Mentorship",
    youthLaunchpadFocus: "Aerospace/Tech Trades, Interview Coaching & El Camino Bridge",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-06",
    branchNumber: "06",
    name: "Woodcrest Library",
    city: "South Los Angeles (Westmont)",
    corridor: "south_bay_lennox",
    corridorLabel: "Lennox / South Bay",
    addressNote: "1340 W. 106th St, Los Angeles, CA 90044",
    hhsProgramAlignment: "HHS Street Diversion, DCFS Transition-Age Youth (16–24)",
    youthLaunchpadFocus: "Immediate Post-HS Job Placement & Trade Apprenticeship Sign-Up",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-07",
    branchNumber: "07",
    name: "View Park Bebe Moore Campbell Library",
    city: "View Park / Inglewood Corridor",
    corridor: "south_bay_lennox",
    corridorLabel: "Lennox / South Bay",
    addressNote: "3854 W. 54th St, Los Angeles, CA 90043",
    hhsProgramAlignment: "HHS Youth Mental Resilience (SAMHSA) & Academic Coaching",
    youthLaunchpadFocus: "College Applications, HBCU/UC/CSU Essays & Scholarship Lab",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-08",
    branchNumber: "08",
    name: "Florence Library",
    city: "Florence-Firestone (South LA)",
    corridor: "compton_watts",
    corridorLabel: "Compton / Watts Corridor",
    addressNote: "7807 Compton Ave, Los Angeles, CA 90001",
    hhsProgramAlignment: "HHS Family Resource Navigation & Bilingual Youth Intake",
    youthLaunchpadFocus: "Trade School Enrollment, Work Permits & First-Job Readiness",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-09",
    branchNumber: "09",
    name: "Graham Library",
    city: "Graham / Watts Corridor",
    corridor: "compton_watts",
    corridorLabel: "Compton / Watts Corridor",
    addressNote: "1900 E. Firestone Blvd, Los Angeles, CA 90001",
    hhsProgramAlignment: "HHS Youth Prevention & Community Stabilization",
    youthLaunchpadFocus: "Construction/Electrical Apprenticeships & Direct Hiring Fairs",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-10",
    branchNumber: "10",
    name: "Lynwood Library",
    city: "Lynwood (Compton / Paramount Border)",
    corridor: "southeast_gateway",
    corridorLabel: "Paramount / Southeast Gateway",
    addressNote: "11320 Bullis Rd, Lynwood, CA 90262",
    hhsProgramAlignment: "HHS Youth Career Readiness & Teen Parent Resource Bridge",
    youthLaunchpadFocus: "Paid Youth Internships (AJCC), FAFSA/CADAA & Trade Grants",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-11",
    branchNumber: "11",
    name: "Gardena Mayme Dear Library",
    city: "Gardena",
    corridor: "south_bay_lennox",
    corridorLabel: "Lennox / South Bay",
    addressNote: "1731 W. Gardena Blvd, Gardena, CA 90247",
    hhsProgramAlignment: "HHS Multi-City Youth Financial Literacy & Mentoring",
    youthLaunchpadFocus: "Plan B Budgeting, Entry-Level Career Launch & El Camino College",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-12",
    branchNumber: "12",
    name: "Lawndale Library",
    city: "Lawndale (South Bay / Lennox Adjacent)",
    corridor: "south_bay_lennox",
    corridorLabel: "Lennox / South Bay",
    addressNote: "14615 Burin Ave, Lawndale, CA 90260",
    hhsProgramAlignment: "HHS Youth Resilience & High School Senior Transition Lab",
    youthLaunchpadFocus: "Trade School Tours, Resume Building & Community College Promise",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-13",
    branchNumber: "13",
    name: "Carson Library",
    city: "Carson",
    corridor: "southeast_gateway",
    corridorLabel: "Paramount / Southeast Gateway",
    addressNote: "151 E. Carson St, Carson, CA 90745",
    hhsProgramAlignment: "HHS Regional Youth Leadership & Logistics/Port Workforce Bridge",
    youthLaunchpadFocus: "Port/Logistics Trade Certifications, CSU Dominguez Hills Bridge",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-14",
    branchNumber: "14",
    name: "East Los Angeles Library",
    city: "East Los Angeles",
    corridor: "east_pomona",
    corridorLabel: "East LA / Pomona Valley",
    addressNote: "4837 E. 3rd St, Los Angeles, CA 90022",
    hhsProgramAlignment: "HHS Countywide Youth & Family Wellness Collaborative",
    youthLaunchpadFocus: "East LA College Promise, Trade Certificates & Career Coaching",
    status: "Pending Official MOU / TBA",
  },
  {
    id: "lib-15",
    branchNumber: "15",
    name: "Diamond Bar Library",
    city: "Diamond Bar (Pomona Valley Corridor)",
    corridor: "east_pomona",
    corridorLabel: "East LA / Pomona Valley",
    addressNote: "21800 Copley Dr, Diamond Bar, CA 91765",
    hhsProgramAlignment: "HHS Pomona Valley Youth Mentoring & College/Career Access",
    youthLaunchpadFocus: "Mt. SAC / Cal Poly Pomona Bridge, Skilled Trades & Job Launch",
    status: "Pending Official MOU / TBA",
  },
];

export const POST_HS_THREE_TRACKS: PostHSTrack[] = [
  {
    id: "trade_school",
    trackNumber: "Track 01",
    title: "Trade School & Registered Apprenticeships",
    shortTitle: "1. Trade School",
    subtitle:
      "Fast-track graduating high school youth into debt-free union apprenticeships, skilled trades, and licensed technical certificates.",
    immediateTimeline: "Start enrolling in Spring of Senior Year → Day-1 Trade Entry after Graduation",
    fundingCodeMatch: "NAICS 624310 · NTEE J22 · ALN 17.259 (WIOA Youth) & 93.674 (Chafee)",
    accentColor: "amber",
    keyPathways: [
      "Electrical (IBEW), Plumbing, HVAC, Welding & Carpentry Union Apprenticeships",
      "Los Angeles Trade-Technical College (LATTC) & LA County Community College CTE",
      "Healthcare Fast-Track: CNA, Medical Assistant, Phlebotomy & Dental Assisting",
      "Automotive Tech, Solar/Clean Energy, Barbering, Cosmetology & Commercial Driving",
    ],
    milestones: [
      {
        id: "trade-1",
        title: "Choose Your Skilled Trade & Verify CA License / Apprenticeship Path",
        detail: "Compare 2–3 high-demand California trades with zero-tuition apprenticeship or LATTC certificate options.",
        tokenReward: 15,
      },
      {
        id: "trade-2",
        title: "Submit Free FAFSA / California Promise Grant for Trade Tuition",
        detail: "Public community college trade certificates qualify for Pell Grants and CA Promise fee waivers.",
        tokenReward: 15,
      },
      {
        id: "trade-3",
        title: "Register with LA County WIOA Youth / AJCC for Free Tools & Boots",
        detail: "Eligible youth ages 16–24 can receive free work boots, toolkits, exam vouchers, and transit passes.",
        tokenReward: 15,
      },
      {
        id: "trade-4",
        title: "Complete Trade Program or Union Apprenticeship Application",
        detail: "Assemble high school diploma/transcript, California ID, and submit your trade admissions packet.",
        tokenReward: 15,
      },
      {
        id: "trade-5",
        title: "Attend an APWTH / Library Trade Readiness & Safety Session",
        detail: "Complete OSHA-10 orientation prep, Plan B tool savings budget, and mock apprenticeship interview.",
        tokenReward: 15,
      },
    ],
    officialResources: [
      {
        label: "CA Division of Apprenticeship Standards (Find Free Apprenticeships)",
        url: "https://www.dir.ca.gov/databases/das/aigstart.asp",
        costNote: "100% Free Official CA Portal",
      },
      {
        label: "Los Angeles Trade-Technical College (LATTC) Pathways",
        url: "https://www.lattc.edu/",
        costNote: "Public Tuition-Free Eligible",
      },
      {
        label: "Job Corps (Free Trade Training, Housing & Meals Ages 16–24)",
        url: "https://www.jobcorps.gov/",
        costNote: "100% Free Federal Program",
      },
    ],
  },
  {
    id: "get_a_job",
    trackNumber: "Track 02",
    title: "Get a Job — Immediate Career & Paid Work Launch",
    shortTitle: "2. Get a Job",
    subtitle:
      "Equip graduating seniors to land their first steady paycheck right out of high school with paid internships, work docs, and Plan B money habits.",
    immediateTimeline: "Build Resume & ID Folder 60 Days Before Graduation → Start Paid Work Immediately",
    fundingCodeMatch: "NAICS 624310 · NTEE J22 · ALN 93.558 (TANF Youth) & 17.259 (Youth@Work)",
    accentColor: "emerald",
    keyPathways: [
      "LA County Youth@Work Paid Internships (Ages 14–24 · Paid Work Experience)",
      "America's Job Center of California (AJCC) Free Hiring Fairs & Resume Coaches",
      "Entry-Level Career Ladders: Retail/Cash Handling, City/County Aide, Hospitality, Logistics",
      "APWTH Life Skills: Counting Back Change, Professional Attire Vouchers & Plan B Savings",
    ],
    milestones: [
      {
        id: "job-1",
        title: "Assemble Your Work-Ready Document Folder (CA ID, SSN, Diploma)",
        detail: "Gather I-9 work authorization documents and set up a professional email address.",
        tokenReward: 15,
      },
      {
        id: "job-2",
        title: "Build a Clean 1-Page Entry-Level Resume & 3 References",
        detail: "Highlight school leadership, APWTH mentoring, volunteer hours, and dependability.",
        tokenReward: 15,
      },
      {
        id: "job-3",
        title: "Enroll in LA County Youth@Work or Nearest AJCC Youth Center",
        detail: "Unlock free paid internships, job placement coaches, and interview clothing support.",
        tokenReward: 15,
      },
      {
        id: "job-4",
        title: "Complete 2 Mock Interviews & Cash-Register / Workplace Etiquette Practice",
        detail: "Practice punctuality, answering interview questions clearly, and counting back change accurately.",
        tokenReward: 15,
      },
      {
        id: "job-5",
        title: "Open a Fee-Free Youth Starter Bank / Credit Union Account (Plan B)",
        detail: "Set up direct deposit and automate a weekly emergency savings split from paycheck #1.",
        tokenReward: 15,
      },
    ],
    officialResources: [
      {
        label: "LA County Youth@Work (Paid Youth Employment Program)",
        url: "https://opportunity.lacounty.gov/programs/youth-at-work/",
        costNote: "100% Free County Program",
      },
      {
        label: "CalJOBS & America's Job Center of California (AJCC)",
        url: "https://www.caljobs.ca.gov/",
        costNote: "100% Free State Portal",
      },
      {
        label: "FDIC Money Smart for Young Adults (First Paycheck & Banking)",
        url: "https://www.fdic.gov/resources/consumers/money-smart/index.html",
        costNote: "100% Free Federal Guide",
      },
    ],
  },
  {
    id: "going_to_college",
    trackNumber: "Track 03",
    title: "Going to College & Financial Aid Bridge",
    shortTitle: "3. Going to College",
    subtitle:
      "Guide high school graduates straight into 2-year tuition-free California Community Colleges, 4-year CSU/UC/HBCU campuses, and foster/HHS scholar support.",
    immediateTimeline: "File FAFSA/CADAA + Apply Fall/Spring → Enroll in Summer Bridge & Fall Classes",
    fundingCodeMatch: "NAICS 611710 · NTEE B90 · ALN 93.674 (Chafee ETV) & 93.550 (HHS Youth)",
    accentColor: "sky",
    keyPathways: [
      "California College Promise: 2 Years Tuition-Free at Any CA Community College",
      "CSU, UC & HBCU Admission + Transfer Guarantee (ADT / TAG) Roadmaps",
      "EOPS, NextUp & Guardian Scholars Extra Grants/Books for DCFS & Low-Income Youth",
      "Free FAFSA / California Dream Act (CADAA) & Scholarship Lab at Partner Libraries",
    ],
    milestones: [
      {
        id: "college-1",
        title: "Create FSA ID & Submit Free FAFSA or California Dream Act (CADAA)",
        detail: "Unlocks Pell Grants, Cal Grants, Chafee Foster Youth Grants (up to $5,000/yr), and fee waivers.",
        tokenReward: 15,
      },
      {
        id: "college-2",
        title: "Apply to California Community College Promise (CCCApply) or CSU/UC",
        detail: "Complete zero-fee community college application or fee-waived 4-year university applications.",
        tokenReward: 15,
      },
      {
        id: "college-3",
        title: "Enroll in Campus Support: EOPS, NextUp, First-Year Experience or TRIO",
        detail: "Get priority registration, free textbook vouchers, dedicated counselors, and meal/transit aid.",
        tokenReward: 15,
      },
      {
        id: "college-4",
        title: "Attend Placement Orientation & Build Your First-Semester Schedule",
        detail: "Meet with a college counselor to lock in English/Math transfer units and balanced study hours.",
        tokenReward: 15,
      },
      {
        id: "college-5",
        title: "Set Up Your Weekly Library Study Routine & APWTH Mentor Check-In",
        detail: "Use participating LA County Library study wings and tutoring referrals to protect your GPA.",
        tokenReward: 15,
      },
    ],
    officialResources: [
      {
        label: "California Community Colleges — Free 2-Year Promise & CCCApply",
        url: "https://www.cccco.edu/",
        costNote: "Free Application & Tuition Waivers",
      },
      {
        label: "Federal Student Aid (FAFSA) — Free Grant Application",
        url: "https://studentaid.gov/",
        costNote: "100% Free Official Portal",
      },
      {
        label: "California Student Aid Commission (Cal Grant & Chafee Youth Grant)",
        url: "https://www.csac.ca.gov/",
        costNote: "100% Free State Grants",
      },
    ],
  },
];
