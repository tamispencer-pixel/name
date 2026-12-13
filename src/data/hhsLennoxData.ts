import { HHSCommunityHub, HHSLifeSkillWeek, HHSYouthParticipant, EmergencyMotelVoucher } from "../types";

export const HHS_14_COMMUNITY_HUBS: HHSCommunityHub[] = [
  {
    id: "hub-01",
    siteNumber: 1,
    name: "Site 01 Flagship: Lennox Library & Lennox Community Park (Pending Official MOU / TBA)",
    facility: "Lennox Library & Community Park (Outreach Initiated on the 14th — Facility Room Pending MOU / TBA)",
    address: "10700 S. Inglewood Ave, Lennox, CA 90304",
    parkPairing: "Lennox Community Park",
    parkAddress: "10828 Condon Ave, Lennox, CA 90304",
    region: "Lennox / South Inglewood",
    status: "Pending Official MOU / TBA (Outreach Started 14th)",
    youthCapacity: 65,
    currentEnrollment: 42,
    leadCaseworker: "Founder & Executive Director (Online Meeting & Scheduled Appearances) / Assigned Counselor (TBA)",
    meetingSchedule: "Online Meeting Active • In-Person Dates To Be Announced (TBA) Pending HHS & County MOU",
    facilities: [
      "Online Meeting & Electronic Intake Active",
      "Requested Library Youth Study Space (Pending MOU / TBA)",
      "Lennox Park Outreach Activation (Initiated on the 14th — Schedule TBA)",
      "Emergency Nursery Supply Referral Desk (NB-4 Diapers, Cribs, Formula)",
      "Assigned County Counselor & Volunteer Referral Coordination"
    ],
    transitNearby: "Metro C Line (Green) Hawthorne/Lennox Station (0.6 mi), Metro Bus 212",
    emergencyBedsAvailable: 8
  },
  {
    id: "hub-02",
    siteNumber: 2,
    name: "Site 02: Woodcrest Library",
    facility: "Woodcrest Library Community Wing",
    address: "1340 W 106th St, Los Angeles, CA 90044",
    region: "South Los Angeles / Westmont",
    status: "Phase 2 Onboarding",
    youthCapacity: 45,
    currentEnrollment: 18,
    leadCaseworker: "Marcus Vance, MSW",
    meetingSchedule: "Mondays & Wednesdays (3:30 PM – 6:00 PM)",
    facilities: ["Youth Study Room", "Family Resource Corner"],
    transitNearby: "Metro Bus Line 204 & 206",
    emergencyBedsAvailable: 4
  },
  {
    id: "hub-03",
    siteNumber: 3,
    name: "Site 03: AC Bilbrew Library",
    facility: "AC Bilbrew Library Black Resource Center & Youth Wing",
    address: "150 E El Segundo Blvd, Los Angeles, CA 90061",
    region: "South LA / Willowbrook",
    status: "Phase 2 Onboarding",
    youthCapacity: 50,
    currentEnrollment: 22,
    leadCaseworker: "Clara Jennings, LCSW",
    meetingSchedule: "Wednesdays & Fridays (4:00 PM – 7:00 PM)",
    facilities: ["Media Technology Room", "Cultural Heritage Archive", "Safe Gathering Hall"],
    transitNearby: "Metro A Line (Blue) / Rosa Parks Station",
    emergencyBedsAvailable: 5
  },
  {
    id: "hub-04",
    siteNumber: 4,
    name: "Site 04: Hawthorne Library",
    facility: "Hawthorne Library Teen Area",
    address: "12700 Grevillea Ave, Hawthorne, CA 90250",
    region: "Hawthorne",
    status: "Site Walkthrough Complete",
    youthCapacity: 50,
    currentEnrollment: 15,
    leadCaseworker: "David Morales, MSW",
    meetingSchedule: "Tuesdays & Thursdays (4:00 PM – 6:30 PM)",
    facilities: ["Teen Study Tables", "Digital Lab", "Community Meeting Room"],
    transitNearby: "Metro C Line (Hawthorne Station), Hawthorne Blvd Bus 40",
    emergencyBedsAvailable: 4
  },
  {
    id: "hub-05",
    siteNumber: 5,
    name: "Site 05: View Park Library",
    facility: "View Park Bebe Moore Campbell Library",
    address: "3854 W 54th St, Los Angeles, CA 90043",
    region: "View Park / Windsor Hills",
    status: "Partnering",
    youthCapacity: 40,
    currentEnrollment: 12,
    leadCaseworker: "Dr. Evelyn Ross",
    meetingSchedule: "Mondays & Fridays (3:30 PM – 5:30 PM)",
    facilities: ["Youth Reading Nook", "Mental Wellness Circle Room"],
    transitNearby: "Metro K Line (Crenshaw/Slauson)",
    emergencyBedsAvailable: 3
  },
  {
    id: "hub-06",
    siteNumber: 6,
    name: "Site 06: Lawndale Library",
    facility: "Lawndale Public Library Youth Hub",
    address: "14615 Burin Ave, Lawndale, CA 90260",
    region: "Lawndale",
    status: "Partnering",
    youthCapacity: 40,
    currentEnrollment: 10,
    leadCaseworker: "Erica Barnes, Youth Specialist",
    meetingSchedule: "Tuesdays & Thursdays (3:30 PM – 6:00 PM)",
    facilities: ["Teen Room", "Civic Center Green"],
    transitNearby: "Lawndale Beat Transit, Metro Bus 211",
    emergencyBedsAvailable: 3
  },
  {
    id: "hub-07",
    siteNumber: 7,
    name: "Site 07: Inglewood Public Library",
    facility: "Inglewood Central Library Youth Center",
    address: "101 W Manchester Blvd, Inglewood, CA 90301",
    region: "Central Inglewood",
    status: "Phase 2 Onboarding",
    youthCapacity: 60,
    currentEnrollment: 28,
    leadCaseworker: "Keisha Johnson, MSW",
    meetingSchedule: "Wednesdays & Saturdays (3:00 PM – 6:30 PM)",
    facilities: ["Multi-purpose Auditorium", "Computer Research Lab", "Career & Resume Center"],
    transitNearby: "Metro K Line (Downtown Inglewood Station)",
    emergencyBedsAvailable: 6
  },
  {
    id: "hub-08",
    siteNumber: 8,
    name: "Site 08: Chester Washington Park",
    facility: "Chester Washington Community & Rec Center",
    address: "1818 Charlie Sifford Dr, Los Angeles, CA 90047",
    region: "West Athens / South LA",
    status: "Partnering",
    youthCapacity: 50,
    currentEnrollment: 20,
    leadCaseworker: "Coach Robert Taylor",
    meetingSchedule: "Mondays, Wednesdays & Fridays (3:30 PM – 6:30 PM)",
    facilities: ["Gymnasium", "Outdoor Turf Fields", "Youth Mentor Room"],
    transitNearby: "Western Ave Bus 207",
    emergencyBedsAvailable: 4
  },
  {
    id: "hub-09",
    siteNumber: 9,
    name: "Site 09: Alondra Regional Park",
    facility: "Alondra Park Community Room & Lakeside Pavilion",
    address: "3850 Manhattan Beach Blvd, Lawndale, CA 90260",
    region: "Lawndale / El Camino Area",
    status: "Partnering",
    youthCapacity: 55,
    currentEnrollment: 16,
    leadCaseworker: "Samira Patel, MSW",
    meetingSchedule: "Tuesdays & Saturdays (2:00 PM – 5:30 PM)",
    facilities: ["Sports Fields", "Community Clubhouse", "Skate Park Safe Zone"],
    transitNearby: "Metro Bus 126 & 210",
    emergencyBedsAvailable: 4
  },
  {
    id: "hub-10",
    siteNumber: 10,
    name: "Site 10: Helen Keller Park",
    facility: "Helen Keller Park Recreation Hub",
    address: "1045 W 126th St, Los Angeles, CA 90044",
    region: "West Athens",
    status: "Community Outreach",
    youthCapacity: 45,
    currentEnrollment: 14,
    leadCaseworker: "Terrence Clark, Youth Advocate",
    meetingSchedule: "Thursdays & Saturdays (3:00 PM – 6:00 PM)",
    facilities: ["Rec Room", "Basketball Courts", "Safe Passage Corridor"],
    transitNearby: "Metro Bus 204",
    emergencyBedsAvailable: 3
  },
  {
    id: "hub-11",
    siteNumber: 11,
    name: "Site 11: Magic Johnson Park",
    facility: "Earvin Magic Johnson Recreation & Community Event Center",
    address: "905 E El Segundo Blvd, Los Angeles, CA 90059",
    region: "Willowbrook / South LA",
    status: "Phase 2 Onboarding",
    youthCapacity: 70,
    currentEnrollment: 30,
    leadCaseworker: "Angela Davis, LCSW",
    meetingSchedule: "Tuesdays, Thursdays & Saturdays (11:00 AM – 3:30 PM)",
    facilities: ["Modern Event Center", "Lake Walking Trail", "Youth Pavilion", "Resource Desk"],
    transitNearby: "Metro A & C Lines (Willowbrook/Rosa Parks)",
    emergencyBedsAvailable: 6
  },
  {
    id: "hub-12",
    siteNumber: 12,
    name: "Site 12: Athens Park",
    facility: "Athens Park Community Center",
    address: "12603 S Broadway, Los Angeles, CA 90061",
    region: "Broadway-Manchester / Athens",
    status: "Community Outreach",
    youthCapacity: 40,
    currentEnrollment: 15,
    leadCaseworker: "Darnell Washington, MSW",
    meetingSchedule: "Wednesdays & Fridays (4:00 PM – 7:00 PM)",
    facilities: ["Gymnasium", "Safe Haven Room", "Snack Distribution Station"],
    transitNearby: "Broadway Bus Line 45",
    emergencyBedsAvailable: 3
  },
  {
    id: "hub-13",
    siteNumber: 13,
    name: "Site 13: Jesse Owens Park",
    facility: "Jesse Owens Community Center & Aquatic Pavilion",
    address: "9651 S Western Ave, Los Angeles, CA 90047",
    region: "Westmont / South LA",
    status: "Partnering",
    youthCapacity: 60,
    currentEnrollment: 25,
    leadCaseworker: "Coach Brenda Mitchell",
    meetingSchedule: "Tuesdays & Thursdays (3:30 PM – 6:30 PM)",
    facilities: ["Gym", "Indoor Pool", "Youth Leadership Center"],
    transitNearby: "Western Ave Bus 207 & Century Bus 117",
    emergencyBedsAvailable: 5
  },
  {
    id: "hub-14",
    siteNumber: 14,
    name: "Site 14: Mona Park Community Center",
    facility: "Mona Park Community Center & Boxing Gym",
    address: "2291 E 121st St, Compton, CA 90222",
    region: "Compton Regional Anchor",
    status: "Phase 2 Onboarding",
    youthCapacity: 50,
    currentEnrollment: 24,
    leadCaseworker: "Pastor James Holloway & Casework Team",
    meetingSchedule: "Mondays & Thursdays (4:00 PM – 7:00 PM)",
    facilities: ["Community Gym", "Boxing Room", "Youth Life Skills Classroom"],
    transitNearby: "Compton Renaissance Transit, Metro Bus 55",
    emergencyBedsAvailable: 4
  }
];

export const HHS_12_WEEK_LIFE_SKILLS: HHSLifeSkillWeek[] = [
  {
    weekNumber: 1,
    title: "Vision Mapping & The Street Alternative",
    category: "street_alternative",
    objective: "Establish personal ownership, map a 2-year safe trajectory, and dissect street temptations vs. long-term survival freedom.",
    coreSkills: [
      "Identifying high-risk street triggers & safe alternative spaces",
      "Mapping personal strengths, street smarts into legal career assets",
      "Goal setting for independent shelter and financial stability"
    ],
    practicalExercise: "Draft a Personal Sanctuary Map outlining 3 physical safe havens (including Lennox Library) and 2 trusted lifeline contacts.",
    stipendMilestone: true
  },
  {
    weekNumber: 2,
    title: "Money & Banking Defense",
    category: "finance",
    objective: "Protect your identity and income. Break predatory cash-checking cycles, open secure checking accounts, and learn defensive budgeting.",
    coreSkills: [
      "FDIC-insured bank account opening without fee traps",
      "Avoiding cash app scams, identity theft & high-interest loan sharks",
      "Allocating 50/30/20 budget for essentials, baby supplies, and emergency buffer"
    ],
    practicalExercise: "Complete an emergency ledger verifying zero overdraft accounts and setup an emergency buffer savings goal.",
    stipendMilestone: false
  },
  {
    weekNumber: 3,
    title: "Conflict De-escalation & Safe Passage",
    category: "street_alternative",
    objective: "Master psychological de-escalation, transit safety protocols, and walking away from volatile territorial disputes without losing respect.",
    coreSkills: [
      "Verbal de-escalation & non-threatening body language",
      "Safe passage transit planning on Metro C and K lines",
      "Bystander intervention and anonymous community protection"
    ],
    practicalExercise: "Simulated peer roleplay de-escalating a confrontation at a bus stop with zero physical aggression.",
    stipendMilestone: true
  },
  {
    weekNumber: 4,
    title: "Nutrition, Meal Prep & Healthy Living on a Budget",
    category: "wellness",
    objective: "Ensure food security with dignity. Navigate CalFresh / EBT, grocery meal prep under $35/week, and fresh baby puree nutrition.",
    coreSkills: [
      "CalFresh / WIC enrollment and monthly budget maximization",
      "Batch cooking 10 healthy meals with whole grains and fresh produce",
      "Infant nutrition stages, sterile formula prep and purees"
    ],
    practicalExercise: "Hands-on meal prep workshop at Lennox Community Park kitchen preparing budget-friendly power bowls.",
    stipendMilestone: false
  },
  {
    weekNumber: 5,
    title: "Teen Parenting Circles & Infant Development",
    category: "parenting",
    objective: "Nurturing care for teen mothers and fathers. Safe sleep ABCs, baby milestones, positive discipline, and postpartum mental health.",
    coreSkills: [
      "Safe Sleep Protocol (Alone, on Back, in approved Crib)",
      "Soothing techniques for colic, fever monitoring and clinic triage",
      "Positive discipline and breaking generational trauma patterns"
    ],
    practicalExercise: "Assemble a certified safe-sleep crib mock-up and receive diaper bundle size calibration.",
    stipendMilestone: true
  },
  {
    weekNumber: 6,
    title: "Emotional Regulation & Mental Wellness Defense",
    category: "wellness",
    objective: "Overcome fight-or-flight nervous system dysregulation from community trauma through somatic breathing, grounding, and counseling.",
    coreSkills: [
      "Box breathing and 5-4-3-2-1 somatic grounding under panic",
      "Overcoming grief, neighborhood loss, and incarceration impact",
      "Accessing confidential licensed MSW and trauma counselors"
    ],
    practicalExercise: "Build a personalized Somatic First-Aid Kit with audio affirmations and emergency counselor hotlines.",
    stipendMilestone: false
  },
  {
    weekNumber: 7,
    title: "Job Interview Prep, Resume Building & Workplace Etiquette",
    category: "career",
    objective: "Translate lived experience into market-ready skills. Craft a professional 1-page resume, ace mock interviews, and dress for professional environments.",
    coreSkills: [
      "Turning unconventional community hustle into resume project achievements",
      "Professional interview responses for background checks & gaps",
      "Workplace communication, punctual transit, and workplace rights"
    ],
    practicalExercise: "Conduct a 15-minute filmed mock interview with corporate mentor feedback and verified resume printout.",
    stipendMilestone: true
  },
  {
    weekNumber: 8,
    title: "Driver's Ed, Transit Navigation & Mobility Freedom",
    category: "career",
    objective: "Attain physical mobility. Study for California DMV Learner's Permit, learn vehicle maintenance basics, and master TAP transit subsidies.",
    coreSkills: [
      "DMV written test prep and road signs mastery",
      "Metro GoPass student/youth free fare enrollment",
      "Basic vehicle maintenance: checking oil, tire pressure, jumping batteries"
    ],
    practicalExercise: "Pass 3 mock DMV permit tests with 90%+ accuracy and activate free transit pass.",
    stipendMilestone: false
  },
  {
    weekNumber: 9,
    title: "Legal Rights, Tenant Defense & Court Accountability Compliance",
    category: "street_alternative",
    objective: "Know your civil rights during police encounters, understand tenant eviction protections under California law, and clear court mandates.",
    coreSkills: [
      "California AB 392 & Know Your Rights encounter protocols",
      "Tenant protections against unlawful eviction and security deposit theft",
      "Expungement pathways and juvenile record sealing under CA Welfare & Inst. Code"
    ],
    practicalExercise: "Review mock lease agreement identifying 3 illegal landlord clauses and verify court record verification paperwork.",
    stipendMilestone: true
  },
  {
    weekNumber: 10,
    title: "Digital Tech, Creative Media & Songwriting Studio",
    category: "career",
    objective: "Harness creative voice for economic opportunity. Basic coding, digital audio workstation beatmaking, podcasting, and digital media.",
    coreSkills: [
      "Digital storytelling, audio production, and verse composition",
      "Basic digital literacy: cloud docs, spreadsheets, professional emails",
      "Copyright ownership, distribution rights, and creative monetization"
    ],
    practicalExercise: "Record an original 16-bar positive narrative or podcast reflection in the APWTH mobile music studio.",
    stipendMilestone: false
  },
  {
    weekNumber: 11,
    title: "Transitional Housing Mastery & Independent Living Budgeting",
    category: "housing",
    objective: "Transition from emergency motel bridge or shelter into permanent stable lease. Managing utility accounts, roommates, and landlord relations.",
    coreSkills: [
      "Calculating move-in costs (first month + deposit + utilities)",
      "Furnishing an apartment with zero debt through 501(c)(3) donations",
      "Conflict resolution with housemates, neighbors, and landlords"
    ],
    practicalExercise: "Complete an Independent Living Move-In Checklist and transitional housing lease application review.",
    stipendMilestone: true
  },
  {
    weekNumber: 12,
    title: "Graduation, Ambassador Oath & $500 HHS Youth Ambassador Stipend",
    category: "career",
    objective: "Celebrate 12 weeks of dedication, graduate as an APWTH Peer Ambassador, and disburse the $500 completion stipend to empower independence.",
    coreSkills: [
      "Mentoring incoming youth at Lennox Library Hub",
      "Delivering the Youth Street Alternative Ambassador pledge",
      "Long-term alumni casework check-ins and higher ed / trade school enrollment"
    ],
    practicalExercise: "Deliver graduation capstone presentation, receive formal certificate of completion, and sign for the $500 HHS Ambassador Stipend.",
    stipendMilestone: true
  }
];

export const INITIAL_PRE_SEEDED_PARTICIPANTS: HHSYouthParticipant[] = [
  {
    id: "hhs-p01",
    fullName: "Aaliyah R. & Baby Jordan",
    preferredNickname: "Liyah",
    age: 17,
    contactPhone: "(310) 555-0142",
    contactEmail: "aliyah.r.secure@apwth.net",
    hubSite: "Site 01 Flagship: Lennox Library & Lennox Community Park",
    peerBuddy: {
      hasBuddy: true,
      buddyName: "Brianna Jenkins (Sister / Peer Buddy)",
      buddyAge: "18",
      relationship: "Sister & Co-Enrollment Support"
    },
    isPregnantOrTeenMom: true,
    childInfo: {
      childAge: "4 months",
      diaperSize: "2",
      formulaNeeded: true,
      cribNeeded: true,
      strollerNeeded: true
    },
    housingStatus: "motel_bridge",
    emergencyLodgingAuthorized: true,
    emergencyVoucherCode: "APWTH-MB-2026-4401",
    nurseryBundleStatus: "delivered",
    caseworkerAssigned: "Founder & Executive Director / Assigned Counselor",
    progressWeeks: 6,
    completedLifeSkills: [
      "Vision Mapping & The Street Alternative",
      "Money & Banking Defense",
      "Conflict De-escalation & Safe Passage",
      "Nutrition & Meal Prep",
      "Teen Parenting Circles",
      "Emotional Regulation & Mental Wellness Defense"
    ],
    stipendEligible: true,
    enrolledAt: "2026-08-10T14:30:00Z",
    notes: "High school senior attending continuation classes. Placed in partner motel bridge suite pending transitional 2-bedroom suite opening. Nursery bundle (safe crib + diapers size 2) delivered by APWTH van.",
    status: "active"
  },
  {
    id: "hhs-p02",
    fullName: "DeShawn 'Tre' Washington",
    preferredNickname: "Tre",
    age: 16,
    contactPhone: "(323) 555-0891",
    hubSite: "Site 01 Flagship: Lennox Library & Lennox Community Park",
    peerBuddy: {
      hasBuddy: true,
      buddyName: "Malik Thomas (Teammate / Buddy)",
      buddyAge: "16",
      relationship: "Basketball Peer"
    },
    isPregnantOrTeenMom: false,
    housingStatus: "at_risk",
    emergencyLodgingAuthorized: false,
    nurseryBundleStatus: "not_required",
    caseworkerAssigned: "Marcus Vance, MSW",
    progressWeeks: 8,
    completedLifeSkills: [
      "Vision Mapping & The Street Alternative",
      "Money & Banking Defense",
      "Conflict De-escalation & Safe Passage",
      "Nutrition & Meal Prep",
      "Job Interview Prep",
      "Driver's Ed & Transit Navigation"
    ],
    stipendEligible: true,
    enrolledAt: "2026-07-28T16:15:00Z",
    notes: "Regular attendee at Lennox Community Park basketball sessions. Working on trade school electrical apprenticeship application.",
    status: "active"
  },
  {
    id: "hhs-p03",
    fullName: "Destiny M. (Pregnant 7 Months)",
    preferredNickname: "Des",
    age: 18,
    contactPhone: "(424) 555-0219",
    contactEmail: "destiny.m.la@apwth.net",
    hubSite: "Site 01 Flagship: Lennox Library & Lennox Community Park",
    peerBuddy: {
      hasBuddy: false
    },
    isPregnantOrTeenMom: true,
    childInfo: {
      childAge: "Expected in 8 weeks",
      diaperSize: "NB",
      formulaNeeded: true,
      cribNeeded: true,
      strollerNeeded: true
    },
    housingStatus: "immediate_unhoused",
    emergencyLodgingAuthorized: true,
    emergencyVoucherCode: "APWTH-MB-2026-4402",
    nurseryBundleStatus: "pending_dispatch",
    caseworkerAssigned: "Founder & Executive Director / Assigned Counselor",
    progressWeeks: 3,
    completedLifeSkills: [
      "Vision Mapping & The Street Alternative",
      "Money & Banking Defense",
      "Conflict De-escalation & Safe Passage"
    ],
    stipendEligible: true,
    enrolledAt: "2026-09-02T11:00:00Z",
    notes: "Referred via Lennox outreach intake. Immediate 3-night voucher issued for LAX Gateway partner suites. Cal-Learn & Nurse-Family Partnership counselor referral active.",
    status: "active"
  },
  {
    id: "hhs-p04",
    fullName: "Jaylen 'J-Rock' Brooks",
    preferredNickname: "Jaylen",
    age: 19,
    contactPhone: "(310) 555-0374",
    hubSite: "Site 01 Flagship: Lennox Library & Lennox Community Park",
    peerBuddy: {
      hasBuddy: true,
      buddyName: "Isaiah Brooks (Brother)",
      buddyAge: "17",
      relationship: "Brother"
    },
    isPregnantOrTeenMom: false,
    housingStatus: "transitional_suite",
    emergencyLodgingAuthorized: true,
    emergencyVoucherCode: "APWTH-TS-2026-1014",
    nurseryBundleStatus: "not_required",
    caseworkerAssigned: "David Morales, MSW",
    progressWeeks: 11,
    completedLifeSkills: [
      "Vision Mapping & The Street Alternative",
      "Money & Banking Defense",
      "Conflict De-escalation & Safe Passage",
      "Nutrition & Meal Prep",
      "Emotional Regulation",
      "Job Interview Prep",
      "Driver's Ed & Transit",
      "Legal Rights",
      "Creative Media Studio",
      "Transitional Housing Mastery"
    ],
    stipendEligible: true,
    enrolledAt: "2026-06-15T15:00:00Z",
    notes: "Graduation scheduled for Week 12. Secured warehouse logistics job ($22.50/hr). Ready for $500 HHS Ambassador completion stipend.",
    status: "active"
  },
  {
    id: "hhs-p05",
    fullName: "Kimberly Sanchez & Toddler Mateo",
    preferredNickname: "Kim",
    age: 17,
    contactPhone: "(323) 555-0955",
    hubSite: "Site 01 Flagship: Lennox Library & Lennox Community Park",
    peerBuddy: {
      hasBuddy: true,
      buddyName: "Elena Sanchez (Cousin)",
      buddyAge: "17",
      relationship: "Cousin / Co-Mom"
    },
    isPregnantOrTeenMom: true,
    childInfo: {
      childAge: "14 months",
      diaperSize: "4",
      formulaNeeded: false,
      cribNeeded: false,
      strollerNeeded: true
    },
    housingStatus: "transitional_suite",
    emergencyLodgingAuthorized: true,
    emergencyVoucherCode: "APWTH-TS-2026-1019",
    nurseryBundleStatus: "delivered",
    caseworkerAssigned: "Clara Jennings, LCSW",
    progressWeeks: 9,
    completedLifeSkills: [
      "Vision Mapping", "Money Defense", "Conflict Resolution",
      "Nutrition", "Teen Parenting Circles", "Emotional Regulation",
      "Job Prep", "Driver's Ed", "Legal Rights"
    ],
    stipendEligible: true,
    enrolledAt: "2026-07-02T13:00:00Z",
    notes: "Enrolled in Crystal Stairs subsidized infant care. High school graduation anticipated in spring.",
    status: "active"
  }
];

export const INITIAL_EMERGENCY_MOTEL_VOUCHERS: EmergencyMotelVoucher[] = [
  {
    id: "v-01",
    voucherCode: "APWTH-MB-2026-4401",
    participantId: "hhs-p01",
    participantName: "Aaliyah R. & Baby Jordan",
    partnerMotelName: "LAX Gateway Airport Partner Inn & Suites",
    motelAddress: "5300 W Century Blvd, Los Angeles, CA 90045",
    nightsAuthorized: 3,
    checkInDate: "2026-10-02",
    checkOutDate: "2026-10-05",
    caseWorker: "Founder & Executive Director / Assigned Counselor",
    specialProvisions: ["Non-Smoking Family Suite", "Mini-Fridge for Formula Storage", "Safe-Sleep Crib Installed", "Breakfast Voucher Included"],
    issuedAt: "2026-10-02T10:15:00Z",
    status: "active"
  },
  {
    id: "v-02",
    voucherCode: "APWTH-MB-2026-4402",
    participantId: "hhs-p03",
    participantName: "Destiny M. (Pregnant 7 Mos)",
    partnerMotelName: "Inglewood Express Partner Inn",
    motelAddress: "401 W Manchester Blvd, Inglewood, CA 90301",
    nightsAuthorized: 3,
    checkInDate: "2026-10-04",
    checkOutDate: "2026-10-07",
    caseWorker: "Founder & Executive Director / Assigned Counselor",
    specialProvisions: ["Ground Floor Suite", "Microwave & Refrigerator", "Nursery Essentials Care Package", "Daily Caseworker Safety Check-In"],
    issuedAt: "2026-10-04T12:00:00Z",
    status: "active"
  }
];
