export interface LiveClassMeeting {
  id: string;
  title: string;
  category:
    | "faith_spiritual"
    | "prop36_dcfs"
    | "adhd_special_needs"
    | "raleigh_pregnant_teens"
    | "anita_life_skills"
    | "parks_sports";
  dayOfWeek: string;
  timeSlot: string;
  minAge: number;
  maxAge: number;
  leadInstructor: string;
  organizationPartners: string[];
  locationMode: string;
  description: string;
  agendaItems: string[];
  ageGateEnforced: boolean;
  requiresDirectorApproval: boolean;
  meetingLinkUrl: string;
  zoomFallbackUrl?: string;
}

export interface ClassroomCourseCode {
  code: string;
  title: string;
  focus: string;
  joinUrl: string;
}

export const TUESDAY_MEET_URL = "https://google.com";
export const ZOOM_JOIN_URL = "https://zoom.us/join";
export const ZOOM_DOWNLOAD_URL = "https://zoom.us/download";
export const PUBLIC_ENROLLMENT_FORM_URL = "#public-enrollment";
export const OFFICIAL_INTAKE_EMAIL = "intake@apwth.org";

export const ZOOM_MEETING_CHANNELS = [
  {
    id: "zoom-tuesday-sanctuary",
    title: "Zoom Youth & Young Adult Safe Sanctuary Room",
    schedule: "Tuesdays · 6:00 PM PST & Scheduled Peer/Mentorship Circles",
    accessPolicy:
      "Waiting Room & Host Screening Enabled. Private Meeting ID & Passcode are sent strictly after enrollment or intake@apwth.org verification to protect participant safety and Executive Director privacy.",
    joinUrl: ZOOM_JOIN_URL,
  },
  {
    id: "zoom-counselor-intake",
    title: "Zoom 1-on-1 Counselor, Guardian & Referral Bridge",
    schedule: "By Official Appointment & Referral Only",
    accessPolicy:
      "Verified DCFS, Prop 36, college volunteer, and parent orientation meetings via private encrypted Zoom breakout.",
    joinUrl: ZOOM_JOIN_URL,
  },
];

export const GOOGLE_CLASSROOM_CODES: ClassroomCourseCode[] = [
  {
    code: "wpib6oan",
    title: "Second Chances Academy — Orientation & Character Foundations",
    focus: "Core Character Pillars, Accountability & Turn to Talk",
    joinUrl: "https://classroom.google.com/c/wpib6oan?cjc=wpib6oan",
  },
  {
    code: "fbro7cr3",
    title: "Youth Life Skills — Financial Budgeting & Plan B Readiness",
    focus: "Payday Budgeting, Plan B Savings & Anti-Scam Awareness",
    joinUrl: "https://classroom.google.com/c/fbro7cr3?cjc=fbro7cr3",
  },
  {
    code: "3caihxo7",
    title: "Teen Talk, Expressions & Creative Voices Workshop",
    focus: "Safe Communication, Conflict De-Escalation & Songwriting",
    joinUrl: "https://classroom.google.com/c/3caihxo7?cjc=3caihxo7",
  },
  {
    code: "yiby25mz",
    title: "Court-Mandated & Restorative Justice Accountability Track",
    focus: "By Referral / Counselor Coordination & Certificate Logs",
    joinUrl: "https://classroom.google.com/c/yiby25mz?cjc=yiby25mz",
  },
  {
    code: "7qb5cmmi",
    title: "Youth Career Readiness, Interview Skills & Leadership Lab",
    focus: "Resume Building, Mock Interviews & Mentorship",
    joinUrl: "https://classroom.google.com/c/7qb5cmmi?cjc=7qb5cmmi",
  },
  {
    code: "wnrakudw",
    title: "College Mentors, Volunteers & Parent Support Cohort",
    focus: "Coordinated Resource Navigation & Community Pathways",
    joinUrl: "https://classroom.google.com/c/wnrakudw?cjc=wnrakudw",
  },
];

export const SCHEDULED_LIVE_CLASSES: LiveClassMeeting[] = [
  {
    id: "cls-teen-talk-online",
    title: "Second Chances Academy: Teen Talk, Expressions & Voices (Live Zoom & Google Meet)",
    category: "faith_spiritual",
    dayOfWeek: "Every Tuesday",
    timeSlot: "6:00 PM PST (Zoom & Online Google Meet)",
    minAge: 13,
    maxAge: 24,
    leadInstructor: "Founder & Executive Director",
    organizationPartners: ["A Place Where There's Hope"],
    locationMode: "Zoom Waiting Room & Online Google Meet (In-Person Appearances Pending Official MOU / TBA)",
    description:
      "Weekly Tuesday 6:00 PM PST youth empowerment, character expressions, and safe open voice circle hosted via Zoom and Google Meet. Private Zoom room credentials are delivered strictly after enrollment verification. In-person community library and regional park appearances remain Pending Official HHS & County MOU (To Be Announced).",
    agendaItems: [
      "Teen Talk, Expressions & Voices Safe Circle (Boys, Girls, Teens & Young Adults)",
      "Zoom Waiting Room Protection & Anti-Intrusion Safeguards",
      "Self-Respect, Clear Speech & Emotional Self-Control",
      "Reflection Journal & Little Tokens Check-In",
    ],
    ageGateEnforced: true,
    requiresDirectorApproval: true,
    meetingLinkUrl: TUESDAY_MEET_URL,
    zoomFallbackUrl: ZOOM_JOIN_URL,
  },
  {
    id: "cls-anita-budget",
    title: "Payday Survival, Budgeting & Plan B Life Skills (Classroom & Zoom Track)",
    category: "anita_life_skills",
    dayOfWeek: "Open Online Modules",
    timeSlot: "Google Classroom Self-Paced & Tuesday 6:00 PM PST Review (Zoom / Meet)",
    minAge: 13,
    maxAge: 24,
    leadInstructor: "Founder & Executive Director",
    organizationPartners: ["A Place Where There's Hope"],
    locationMode: "Google Classroom, Zoom & Online Meeting (Facility Schedule Pending MOU / TBA)",
    description:
      "Practical life skills workshop covering career readiness, building an honest Plan B savings cushion, prioritizing essential groceries and bills first, and protecting yourself from financial scams.",
    agendaItems: [
      "Career Foundations & Building Your Honest Plan B Cushion",
      "The Payday Reality Check & Essential Grocery Budgeting",
      "Avoiding Street Scams, Predatory Lending & Fraud Traps",
      "Clean Hands, Head Up: Protecting Your Future",
    ],
    ageGateEnforced: false,
    requiresDirectorApproval: true,
    meetingLinkUrl: TUESDAY_MEET_URL,
    zoomFallbackUrl: ZOOM_JOIN_URL,
  },
  {
    id: "cls-counselor-referrals",
    title: "Counselor, Volunteer & College Mentor Referral Services (Private Zoom / By Appointment)",
    category: "prop36_dcfs",
    dayOfWeek: "By Referral / Appointment Only",
    timeSlot: "Pending Assigned Counselor / Volunteer Availability (TBA)",
    minAge: 10,
    maxAge: 24,
    leadInstructor: "Pending — Assigned Counselor / Volunteer / College Student Mentor (TBA)",
    organizationPartners: [
      "Assigned County Counselors (DCFS / Prop 36 / Special Needs)",
      "University Student Mentors & Qualified Community Volunteers",
    ],
    locationMode: "Private Verified Zoom / Google Meet Referral Room (Pending MOU / TBA)",
    description:
      "Specialized services—including DCFS family coordination, Proposition 36 referrals, ADHD/special needs learning support, academic tutoring, and teen parent resources—are handled strictly by appointment and referral through intake@apwth.org and assigned counselors.",
    agendaItems: [
      "Parent/Guardian & Assigned Counselor Referral Intake (intake@apwth.org)",
      "Volunteer or University Student Tutoring Match (Pending / TBA)",
      "Private Zoom Waiting-Room Verification Prior to Admission",
      "Executive Director Two-Tier Documentation Review",
    ],
    ageGateEnforced: true,
    requiresDirectorApproval: true,
    meetingLinkUrl: PUBLIC_ENROLLMENT_FORM_URL,
    zoomFallbackUrl: ZOOM_JOIN_URL,
  },
];

export interface ParkBreakProgram {
  parkName: string;
  address: string;
  region: string;
  activities: string[];
  freeLunchSchedule: string;
  emergencyGymShelterDesignation: boolean;
  gymCapacity: number;
  contactCaseworker: string;
}

export const PARK_SCHOOL_BREAK_PROGRAMS: ParkBreakProgram[] = [];
