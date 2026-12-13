export type ContentTheme =
  | "fruits_of_spirit"
  | "life_transformation"
  | "financial_life_skills"
  | "restorative_accountability";

export type ContentFormat = "video" | "audio" | "text" | "gallery";

export type LifeStage =
  | "early_youth_10_13"
  | "teen_14_17"
  | "young_adult_18_24"
  | "parent_mentor";

export interface SessionMedium {
  id: string;
  title: string;
  description: string;
  duration?: string;
  author: string;
  mediaType: ContentFormat;
  coverUrl?: string;
  sourceUrl?: string; // Placeholder or ambient soundtrack ID
  storyExcerpt?: string;
  quote?: string;
  popularity?: number; // 1-100 score
  createdAt?: string; // ISO date string
  minAgeGroup?: "13-15" | "16-18" | "18+";
  ageGuidance?: string;
  themes?: ContentTheme[];
  lifeStages?: LifeStage[];
  lifeStageFocus?: string;
}

export interface FruitCategory {
  id: string;
  name: string;
  color: string; // Tailwind class
  icon: string; // Lucide icon identity
  definition: string;
  peaceStory: string;
  sessions: SessionMedium[];
  popularity?: number;
  createdAt?: string;
  minAgeGroup?: "13-15" | "16-18" | "18+";
  ageGuidance?: string;
  themes?: ContentTheme[];
  lifeStages?: LifeStage[];
}

export interface ReflectionRequest {
  fruitId: string;
  lifeContext: string;
  userAgeGroup: string;
}

export interface ReflectionResponse {
  declaration: string;
  storySegment: string;
  prayer: string;
  studyQuestions: string[];
}

export interface TableColumnSchema {
  name: string;
  type: string;
  isPrimary?: boolean;
  isForeign?: boolean;
  references?: string;
  description: string;
}

export interface DatabaseCollectionSchemaDefinition {
  collectionName: string;
  purpose: string;
  fields: TableColumnSchema[];
  relationships: string;
}

export interface TranscriptionRecord {
  id: string;
  title: string;
  transcriptText: string;
  keyTakeaways: string[];
  characterTheme: string;
  durationSeconds?: number;
  createdAt: string;
  userId?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface MusicProject {
  id: string;
  title: string;
  genre: string;
  tempo: number;
  lyrics: string;
  themeFruit: string;
  chorus?: string;
  verseSnippet?: string;
  chordProgression?: string;
  productionTips?: string;
  createdAt: string;
  userId?: string;
}

export interface CommunityProgram {
  id: string;
  name: string;
  category:
    | "childcare"
    | "parenting_teens"
    | "continuation"
    | "jobs_training"
    | "after_school"
    | "camps"
    | "sports"
    | "college_prep";
  organization: string;
  description: string;
  ageRange: string;
  location: string;
  landmark?: string;
  cost: string;
  subsidyAccepted: boolean;
  subsidyProvider?: string; // e.g. Crystal Stairs, State CCRC, Cal-Learn
  safetyVerified: boolean;
  licenseNumber?: string;
  highlights: string[];
  contactEmail: string;
  contactPhone: string;
  isCustomReferral?: boolean;
}

export interface CommunityInquiry {
  id: string;
  category: string;
  programName: string;
  applicantName: string;
  contactEmail: string;
  contactPhone: string;
  childAge: string;
  subsidyNeeded: boolean;
  specialRequests: string;
  status: "pending" | "reviewed" | "approved";
  submittedAt: string;
  userId?: string;
}

export interface CourtModule {
  id: string;
  moduleNumber: number;
  title: string;
  durationHours: number;
  description: string;
  learningObjectives: string[];
  promptQuestion: string;
  practicalExercise: string;
  corePrinciple: string;
}

export interface CourtProgressRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  caseNumber?: string;
  courtOfficer?: string;
  completedModules: string[];
  totalHoursCompleted: number;
  requiredHours: number;
  evaluations: Record<string, {
    score: number;
    feedback: string;
    completedAt: string;
  }>;
  certificateIssued: boolean;
  certificateCode?: string;
  updatedAt: string;
}

export interface HHSYouthParticipant {
  id: string;
  fullName: string;
  preferredNickname?: string;
  age: number;
  contactPhone?: string;
  contactEmail?: string;
  hubSite: string; // e.g. "Site 01 - Lennox Library & Lennox Community Park"
  peerBuddy?: {
    hasBuddy: boolean;
    buddyName?: string;
    buddyAge?: string;
    relationship?: string;
  };
  isPregnantOrTeenMom: boolean;
  childInfo?: {
    childAge?: string;
    diaperSize?: "NB" | "1" | "2" | "3" | "4";
    formulaNeeded?: boolean;
    cribNeeded?: boolean;
    strollerNeeded?: boolean;
  };
  housingStatus: "stable" | "at_risk" | "immediate_unhoused" | "motel_bridge" | "transitional_suite";
  emergencyLodgingAuthorized: boolean;
  emergencyVoucherCode?: string;
  nurseryBundleStatus: "not_required" | "pending_dispatch" | "delivered";
  caseworkerAssigned: string;
  progressWeeks: number; // 0 to 12
  completedLifeSkills: string[];
  stipendEligible: boolean; // $500 HHS Youth Ambassador
  enrolledAt: string;
  notes?: string;
  status: "active" | "graduated" | "referred";
}

export interface HHSCommunityHub {
  id: string;
  siteNumber: number;
  name: string;
  facility: string;
  address: string;
  parkPairing?: string;
  parkAddress?: string;
  region: string;
  status:
    | "Active Flagship"
    | "Pending Official MOU / TBA (Outreach Started 14th)"
    | "Pending Official MOU / To Be Announced (TBA)"
    | "Phase 2 Onboarding"
    | "Site Walkthrough Complete"
    | "Partnering"
    | "Community Outreach";
  youthCapacity: number;
  currentEnrollment: number;
  leadCaseworker: string;
  meetingSchedule: string;
  facilities: string[];
  transitNearby: string;
  emergencyBedsAvailable?: number;
}

export interface HHSLifeSkillWeek {
  weekNumber: number;
  title: string;
  category: "street_alternative" | "finance" | "wellness" | "parenting" | "career" | "housing";
  objective: string;
  coreSkills: string[];
  practicalExercise: string;
  stipendMilestone: boolean;
}

export interface EmergencyMotelVoucher {
  id: string;
  voucherCode: string;
  participantId: string;
  participantName: string;
  partnerMotelName: string;
  motelAddress: string;
  nightsAuthorized: number;
  checkInDate: string;
  checkOutDate: string;
  caseWorker: string;
  specialProvisions: string[];
  issuedAt: string;
  status: "active" | "checked_in" | "completed" | "extended";
}
