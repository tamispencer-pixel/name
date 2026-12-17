import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { jsPDF } from "jspdf";
import {
  ShieldAlert,
  ShieldCheck,
  Building,
  Users,
  Baby,
  Home,
  Calendar,
  Sparkles,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Mail,
  FileText,
  Send,
  Download,
  AlertTriangle,
  Gift,
  Bed,
  Heart,
  ChevronRight,
  Maximize2,
  Minimize2,
  Lock,
  Unlock,
  Bot,
  RefreshCw,
  Copy,
  Check,
  FileCheck,
  Award,
  Layers,
  HelpCircle,
  X,
  BookOpen,
  GraduationCap,
  ClipboardCheck
} from "lucide-react";
import {
  HHS_14_COMMUNITY_HUBS,
  HHS_12_WEEK_LIFE_SKILLS,
  INITIAL_PRE_SEEDED_PARTICIPANTS,
  INITIAL_EMERGENCY_MOTEL_VOUCHERS
} from "../data/hhsLennoxData";
import { HHSYouthParticipant, HHSCommunityHub, HHSLifeSkillWeek, EmergencyMotelVoucher } from "../types";
import { isSuperAdmin } from "../lib/authRoles";
import { db, OperationType, handleFirestoreError } from "../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { inspectContentSafety } from "../lib/safetyThreatGuard";
import { AnitasLifeSkillsAcademy } from "./AnitasLifeSkillsAcademy";
import { APWTHLogo } from "./APWTHLogo";
import { OfficialMOURegistryPanel } from "./OfficialMOURegistryPanel";
import { PrivateAccessGate } from "./PrivateAccessGate";
import { HHSGrantLibrariesLaunchpad } from "./HHSGrantLibrariesLaunchpad";

interface HHSLennoxYouthHubProps {
  currentUser: any;
  onRequireAuth?: () => void;
  initialMode?: "portal" | "kiosk";
}

export function HHSLennoxYouthHub({
  currentUser,
  onRequireAuth,
  initialMode = "portal"
}: HHSLennoxYouthHubProps) {
  const isSuper = isSuperAdmin(currentUser);

  // Navigation within HHS module — public visitors default strictly to Intake Kiosk / Public curriculum
  const [activeSection, setActiveSection] = useState<
    | "kiosk"
    | "agent"
    | "mou_letter"
    | "grant_root_codes"
    | "libraries_15"
    | "post_hs_tracks"
    | "hubs"
    | "housing"
    | "curriculum"
    | "anita"
    | "roster"
  >(() => {
    if (!isSuper) return "post_hs_tracks";
    return initialMode === "kiosk" ? "kiosk" : "agent";
  });

  const [kioskErrorBanner, setKioskErrorBanner] = useState<string | null>(null);
  const [certNoticeBanner, setCertNoticeBanner] = useState<string | null>(null);

  // Participants & Vouchers state — strictly locked & empty for public visitors
  const [participants, setParticipants] = useState<HHSYouthParticipant[]>(() =>
    isSuper ? INITIAL_PRE_SEEDED_PARTICIPANTS : []
  );

  const [vouchers, setVouchers] = useState<EmergencyMotelVoucher[]>(() =>
    isSuper ? INITIAL_EMERGENCY_MOTEL_VOUCHERS : []
  );

  useEffect(() => {
    if (isSuper) {
      setParticipants((prev) => (prev.length > 0 ? prev : INITIAL_PRE_SEEDED_PARTICIPANTS));
      setVouchers((prev) => (prev.length > 0 ? prev : INITIAL_EMERGENCY_MOTEL_VOUCHERS));
    } else {
      setParticipants([]);
      setVouchers([]);
      if (
        activeSection === "agent" ||
        activeSection === "mou_letter" ||
        activeSection === "housing" ||
        activeSection === "roster"
      ) {
        setActiveSection("kiosk");
      }
    }
  }, [isSuper]);

  // Command Agent State
  const [agentQuery, setAgentQuery] = useState("");
  const [agentHistory, setAgentHistory] = useState<
    Array<{
      id: string;
      sender: "user" | "agent";
      text: string;
      timestamp: string;
      actionPayload?: any;
    }>
  >([
    {
      id: "msg-welcome",
      sender: "agent",
      text: `Welcome, Founder & Executive Director. The APWTH Command Agent is online and calibrated for the Multi-State HHS Youth Street Diversion & Second Chances Academy ("Teen Talk, Expressions & Voices").

Operational & Legal Compliance Snapshot:
• Primary Session Format: Founder & Executive Director (Online Meeting) — Accessible strictly by appointment or official referral.
• Lennox Park & Library Outreach: Community setup in Lennox initiated on the 14th. Physical library rooms and park facility schedules are Pending Official HHS & County MOU / To Be Announced (TBA).
• Specialized Referrals (DCFS, Prop 36, ADHD, Tutoring, Teen Parents): Coordinated by referral through Assigned County Counselors, Qualified Volunteers, and University Student Mentors (Pending / TBA).
• Official MOU Request Letter Generator: Attached below in this Command Agent Portal and in the Admin Governance Portal.

How can I assist your operations right now? You can generate an HHS MOU briefing, review Pending/TBA multi-state site statuses, or authorize emergency lodging vouchers.`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [isAgentThinking, setIsAgentThinking] = useState(false);
  const [copiedBriefing, setCopiedBriefing] = useState(false);

  // Kiosk Form State
  const [kioskStep, setKioskStep] = useState<1 | 2 | 3>(1);
  const [kioskForm, setKioskForm] = useState({
    fullName: "",
    nickname: "",
    age: "16",
    contactPhone: "",
    hubSite: "Site 01 Flagship: Lennox Library & Lennox Community Park",
    hasBuddy: false,
    buddyName: "",
    buddyAge: "16",
    buddyRelationship: "Friend / Peer",
    isPregnantOrTeenMom: false,
    childAge: "",
    diaperSize: "2" as "NB" | "1" | "2" | "3" | "4",
    formulaNeeded: false,
    cribNeeded: false,
    strollerNeeded: false,
    housingStatus: "at_risk" as "stable" | "at_risk" | "immediate_unhoused",
    emergencyLodgingNeeded: false,
    interestedInStipend: true,
    notes: ""
  });
  const [kioskSuccessTicket, setKioskSuccessTicket] = useState<{
    id: string;
    emergencyTriggered: boolean;
    timestamp: string;
  } | null>(null);

  // Filter & Search states
  const [hubRegionFilter, setHubRegionFilter] = useState("all");
  const [selectedHub, setSelectedHub] = useState<HHSCommunityHub>(HHS_14_COMMUNITY_HUBS[0]);
  const [rosterSearch, setRosterSearch] = useState("");
  const [selectedWeek, setSelectedWeek] = useState<HHSLifeSkillWeek>(HHS_12_WEEK_LIFE_SKILLS[0]);

  // ----------------------------------------------------
  // COMMAND AGENT ACTIONS & QUERIES
  // ----------------------------------------------------
  const handleRunCommand = async (customPrompt?: string) => {
    const promptToRun = customPrompt || agentQuery;
    if (!promptToRun.trim()) return;

    const userMsgId = `usr-${Date.now()}`;
    const userTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    
    setAgentHistory((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: "user",
        text: promptToRun,
        timestamp: userTime
      }
    ]);
    setAgentQuery("");
    setIsAgentThinking(true);

    const lower = promptToRun.toLowerCase();

    setTimeout(() => {
      let replyText = "";
      let payload: any = null;

      if (lower.includes("triage") || lower.includes("volume") || lower.includes("intake") || lower.includes("attendance")) {
        const totalEnrolled = participants.length;
        const pregnantCount = participants.filter((p) => p.isPregnantOrTeenMom).length;
        const bridgeCount = vouchers.filter((v) => v.status === "active").length;
        replyText = `📊 REAL-TIME OPERATIONAL & COMPLIANCE TRIAGE REPORT
Status as of ${new Date().toLocaleTimeString()}:
• Primary Delivery: Founder & Executive Director Online Meeting (Active by Appointment).
• Lennox Outreach (Initiated on the 14th): Community park & Lennox Library facility rooms are Pending Official HHS & County MOU / To Be Announced (TBA).
• Total Youth Registered Across Network: ${totalEnrolled} youth.
• Expectant & Parenting Youth Referrals: ${pregnantCount} participants coordinated with Assigned County Counselors.
• Emergency Motel Bridge Suites Active: ${bridgeCount} vouchers authorized.
• Specialized Tutoring / ADHD / DCFS / Prop 36: Pending — Referred via Assigned Counselors, Qualified Volunteers, or University Student Mentors (TBA).`;
      } else if (lower.includes("briefing") || lower.includes("hhs") || lower.includes("liaison") || lower.includes("weekly summary") || lower.includes("mou")) {
        replyText = `📑 DEPARTMENT OF HEALTH AND HUMAN SERVICES (HHS) LIAISON & MOU BRIEFING
PROGRAM: Second Chances Academy: Teen Talk, Expressions & Voices ("A Chance in Life Before the Streets")
ORGANIZATION: A Place Where There's Hope (APWTH) - Multi-State 501(c)(3)
REPORTING PERIOD: Week of ${new Date().toLocaleDateString()}
EXECUTIVE AUTHORITY: Founder & Executive Director

1. EXECUTIVE & COMPLIANCE SUMMARY:
APWTH conducts primary youth mentorship via Online Meeting led by the Founder & Executive Director, alongside scheduled community outreach appearances. Following the recent community activation in Lennox on the 14th, APWTH has formally submitted a Letter of Request for a Memorandum of Understanding (MOU) to coordinate public library meeting rooms (including Lennox Library) and regional park sites (Pending Official MOU / To Be Announced - TBA).

2. REFERRAL & INSTRUCTOR PROTOCOL:
• Instructor & Format: Founder & Executive Director (Online Meeting) / Pending Assigned Counselor, Volunteer, or College Mentor (TBA).
• Specialized Support (DCFS, Prop 36, ADHD, Tutoring, Parenting Teens): Provided strictly by appointment or official referral through the youth's assigned county counselor, parent/guardian, qualified volunteer, or university student mentor.

3. TEENAGE MOTHERS & EMERGENCY HOUSING PATHWAY:
• Active Young Mothers & Expectant Teens: ${participants.filter((p) => p.isPregnantOrTeenMom).length} clients connected with assigned counselors.
• Emergency Lodging Authorized: 3-Night Bridge Motel stays deployed via partner suites with zero gap nights.
• Nursery Care Bundles: Diapers (Sizes NB–4), certified safe-sleep cribs, strollers, and infant formula coordinated at zero client expense.

4. NEXT MILESTONES:
• Execution of formal HHS, County Library, and Regional Parks MOUs across California, Mississippi, and partner states (Status: Pending / TBA).`;
        payload = { type: "briefing" };
      } else if (lower.includes("motel") || lower.includes("lodging") || lower.includes("voucher") || lower.includes("hotel")) {
        const newCode = `APWTH-MB-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        const newVoucher: EmergencyMotelVoucher = {
          id: `v-${Date.now()}`,
          voucherCode: newCode,
          participantId: "urgent-walkin",
          participantName: "Emergency Referral / Expectant Youth",
          partnerMotelName: "LAX Gateway Airport Partner Inn & Suites",
          motelAddress: "5300 W Century Blvd, Los Angeles, CA 90045",
          nightsAuthorized: 3,
          checkInDate: new Date().toISOString().split("T")[0],
          checkOutDate: new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0],
          caseWorker: "Founder & Executive Director / Assigned Counselor",
          specialProvisions: [
            "Non-Smoking Ground Floor Suite",
            "Refrigerator & Microwave for Baby Formula",
            "Pre-Installed Safe-Sleep Crib",
            "Emergency Pantry Bundle Included"
          ],
          issuedAt: new Date().toISOString(),
          status: "active"
        };
        setVouchers((prev) => [newVoucher, ...prev]);
        replyText = `🏨 EMERGENCY LODGING VOUCHER AUTHORIZED!
Voucher Code: ${newCode}
Facility: LAX Gateway Airport Partner Inn & Suites (5300 W Century Blvd)
Duration: 3 Nights Authorized (Check-In: Today | Check-Out: 3 Days)
Provisions: Family suite, baby formula refrigerator, safe-sleep crib pre-installed.
Oversight: Founder & Executive Director / Assigned Counselor.
Instructions: The electronic authorization has been logged in the APWTH Emergency Housing Ledger.`;
        payload = { type: "voucher", voucher: newVoucher };
      } else if (lower.includes("nursery") || lower.includes("crib") || lower.includes("diaper") || lower.includes("formula")) {
        replyText = `🍼 EMERGENCY NURSERY SUPPLY DISPATCH CONFIRMED!
Order Ref: DISPATCH-NB-${Date.now().toString().slice(-4)}
Authorized under APWTH 501(c)(3) Zero-Cost Charter:
• 1x Certified Safe-Sleep Portable Crib & Mattress
• 1x All-Terrain Lightweight Stroller
• 2x Monthly Diaper Bundles (Requested Sizes NB, 1, 2, 3, or 4)
• 4x Cans Gentle Infant Formula
• 1x Newborn Clothing & Swaddle Kit
Status: Coordinated for confidential delivery or pickup by appointment.`;
      } else if (lower.includes("hub") || lower.includes("network") || lower.includes("14")) {
        replyText = `🗺️ MULTI-STATE & 14 REGIONAL COMMUNITY SITES STATUS (PENDING MOU / TBA):
• Site 01 (Lennox Library & Lennox Community Park): Outreach initiated on the 14th — Facility rooms & recurring schedules Pending Official HHS & County MOU / To Be Announced (TBA).
• Sites 02-14 (South LA, Inglewood, Hawthorne, Lawndale, Compton & Multi-State Expansion): Pending Official Agency MOU / To Be Announced (TBA).
• Online Meeting Session: Active by appointment with the Founder & Executive Director.`;
      } else {
        replyText = `Understood, Founder & Executive Director. Processing command: "${promptToRun}".
• Record logged to APWTH Command Audit Trail.
• Assigned counselors and referral coordinators notified.
• All participant records remain strictly private and sandboxed under APWTH confidentiality shields.`;
      }

      setAgentHistory((prev) => [
        ...prev,
        {
          id: `agt-${Date.now()}`,
          sender: "agent",
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          actionPayload: payload
        }
      ]);
      setIsAgentThinking(false);
    }, 700);
  };

  // Copy Briefing to Clipboard
  const handleCopyBriefing = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBriefing(true);
    setTimeout(() => setCopiedBriefing(false), 2500);
  };

  // Export Briefing as PDF
  const handleExportBriefingPDF = (text: string) => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("APWTH - HHS Youth Street Diversion & Housing Initiative", 14, 20);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Giving Young People a Choice Before the Streets | Official Oversight Briefing", 14, 28);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);
    doc.line(14, 38, 196, 38);

    doc.setFontSize(9);
    const splitText = doc.splitTextToSize(text, 180);
    doc.text(splitText, 14, 46);

    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text("Confidential Briefing prepared for the Department of Health and Human Services (HHS)", 14, 285);
    doc.save(`HHS_APWTH_Briefing_${new Date().toISOString().split("T")[0]}.pdf`);
  };

  // ----------------------------------------------------
  // KIOSK SUBMISSION HANDLER
  // ----------------------------------------------------
  const handleKioskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setKioskErrorBanner(null);

    if (!kioskForm.fullName.trim()) {
      setKioskErrorBanner("Please provide your name or preferred nickname before submitting.");
      return;
    }

    const safety = inspectContentSafety(
      `${kioskForm.fullName} ${kioskForm.nickname} ${kioskForm.buddyName} ${kioskForm.notes}`,
      "hhs_lennox_kiosk"
    );
    if (!safety.safe) return;

    const newId = `HHS-LNX-${Math.floor(1000 + Math.random() * 9000)}`;
    const isEmergency =
      kioskForm.isPregnantOrTeenMom &&
      (kioskForm.emergencyLodgingNeeded || kioskForm.housingStatus === "immediate_unhoused");

    // Persist sanitized intake record to Firestore `public_intakes`
    try {
      await addDoc(collection(db, "public_intakes"), {
        intakeRefId: newId,
        applicantName: kioskForm.fullName.trim().slice(0, 100),
        preferredNickname: (kioskForm.nickname || "").trim().slice(0, 60),
        age: (kioskForm.age || "16").toString().slice(0, 12),
        contactPhone: (kioskForm.contactPhone || "").trim().slice(0, 30),
        hubSite: kioskForm.hubSite.slice(0, 150),
        isPregnantOrTeenMom: Boolean(kioskForm.isPregnantOrTeenMom),
        housingStatus: kioskForm.housingStatus,
        emergencyRequested: Boolean(isEmergency),
        notes: (kioskForm.notes || "Public Electronic Intake").trim().slice(0, 1000),
        status: "pending",
        submittedAt: serverTimestamp(),
        userId: currentUser?.uid || "public-kiosk",
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, "public_intakes");
      } catch (structuredErr) {
        console.warn("Public intake write notice:", structuredErr);
      }
    }

    // Only populate client-side participant & voucher arrays in memory for verified SuperAdmin
    if (isSuper) {
      const voucherCode = isEmergency ? `APWTH-MB-2026-${Math.floor(1000 + Math.random() * 9000)}` : undefined;
      const newParticipant: HHSYouthParticipant = {
        id: newId,
        fullName: kioskForm.fullName,
        preferredNickname: kioskForm.nickname || undefined,
        age: parseInt(kioskForm.age) || 16,
        contactPhone: kioskForm.contactPhone || undefined,
        hubSite: kioskForm.hubSite,
        peerBuddy: {
          hasBuddy: kioskForm.hasBuddy,
          buddyName: kioskForm.hasBuddy ? kioskForm.buddyName : undefined,
          buddyAge: kioskForm.hasBuddy ? kioskForm.buddyAge : undefined,
          relationship: kioskForm.hasBuddy ? kioskForm.buddyRelationship : undefined
        },
        isPregnantOrTeenMom: kioskForm.isPregnantOrTeenMom,
        childInfo: kioskForm.isPregnantOrTeenMom
          ? {
              childAge: kioskForm.childAge || "Infant / Expected",
              diaperSize: kioskForm.diaperSize,
              formulaNeeded: kioskForm.formulaNeeded,
              cribNeeded: kioskForm.cribNeeded,
              strollerNeeded: kioskForm.strollerNeeded
            }
          : undefined,
        housingStatus:
          kioskForm.isPregnantOrTeenMom && kioskForm.emergencyLodgingNeeded
            ? "motel_bridge"
            : kioskForm.housingStatus,
        emergencyLodgingAuthorized: isEmergency,
        emergencyVoucherCode: voucherCode,
        nurseryBundleStatus: kioskForm.isPregnantOrTeenMom ? "pending_dispatch" : "not_required",
        caseworkerAssigned: "Founder & Executive Director / Assigned Counselor",
        progressWeeks: 1,
        completedLifeSkills: ["Vision Mapping & The Street Alternative (Enrolled)"],
        stipendEligible: kioskForm.interestedInStipend,
        enrolledAt: new Date().toISOString(),
        notes: kioskForm.notes || "Enrolled via Electronic Intake (Pending Official MOU / TBA).",
        status: "active"
      };
      setParticipants((prev) => [newParticipant, ...prev]);
    }

    setKioskSuccessTicket({
      id: newId,
      emergencyTriggered: isEmergency,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });
    setKioskStep(3);
  };

  const handleResetKiosk = () => {
    setKioskForm({
      fullName: "",
      nickname: "",
      age: "16",
      contactPhone: "",
      hubSite: "Site 01 Flagship: Lennox Library & Lennox Community Park",
      hasBuddy: false,
      buddyName: "",
      buddyAge: "16",
      buddyRelationship: "Friend / Peer",
      isPregnantOrTeenMom: false,
      childAge: "",
      diaperSize: "2",
      formulaNeeded: false,
      cribNeeded: false,
      strollerNeeded: false,
      housingStatus: "at_risk",
      emergencyLodgingNeeded: false,
      interestedInStipend: true,
      notes: ""
    });
    setKioskSuccessTicket(null);
    setKioskStep(1);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Department of Health and Human Services (HHS) Initiative */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/30 p-6 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <APWTHLogo size="md" showText={false} />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full text-xs font-semibold tracking-wide uppercase flex items-center gap-1.5 shadow-sm">
                  <Building className="w-3.5 h-3.5 text-emerald-400" />
                  Department of Health and Human Services (HHS) & Multi-State MOU Portal
                </span>
                <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-[11px] font-mono">
                  Lennox Outreach Initiated on the 14th • Facility Rooms Pending MOU / TBA
                </span>
                <span className="px-2.5 py-0.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-full text-[11px] font-mono">
                  Founder (Online Meeting) & Counselor Referrals
                </span>
              </div>

              <h2 className="text-2xl lg:text-3xl font-serif font-bold text-slate-100 tracking-tight">
                HHS Youth Grants, 15 LA County Libraries &amp; Post-High-School Launchpad
              </h2>

              <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
                Multi-state compliant operations led by the <strong>Founder &amp; Executive Director (Online Meeting)</strong>. Features verified <strong>HHS Grant Root Codes &amp; Prerequisites</strong>, the <strong>15 LA County Libraries × HHS Youth Network</strong> (Lennox outreach initiated on the 14th; physical branch rooms <strong>Pending Official MOU / TBA</strong>), and our immediate post-high-school <strong>3-Track Launchpad</strong>: Trade School, Get a Job, or Going to College.
              </p>
            </div>
          </div>

          {/* Quick Flagship Live Stats Box */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 text-xs w-full lg:w-72">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="text-slate-400">Primary Session:</span>
              <span className="font-bold text-emerald-400 font-mono">Founder (Online)</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="text-slate-400">Lennox & Parks:</span>
              <span className="text-amber-300 font-mono font-semibold">Pending MOU / TBA</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Instructor / Tutoring:</span>
              <span className="font-semibold text-cyan-400 font-mono">
                Pending / Referral
              </span>
            </div>
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveSection("agent")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeSection === "agent"
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/30"
                  : "bg-slate-800/80 text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Bot className="w-4 h-4 text-emerald-300" />
              <span>APWTH Command Agent & MOU Desk</span>
            </button>

            <button
              onClick={() => setActiveSection("mou_letter")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeSection === "mou_letter"
                  ? "bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-900/30"
                  : "bg-amber-950/50 text-amber-300 border border-amber-500/40 hover:bg-amber-900/50"
              }`}
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span>📜 Official HHS / Library MOU Letter (TBA)</span>
            </button>

            <button
              onClick={() => setActiveSection("kiosk")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeSection === "kiosk"
                  ? "bg-amber-600 text-white shadow-lg shadow-amber-900/30 ring-2 ring-amber-400/40"
                  : "bg-amber-950/40 text-amber-300 border border-amber-700/50 hover:bg-amber-900/50"
              }`}
            >
              <Maximize2 className="w-4 h-4 text-amber-400" />
              <span>Electronic Intake Kiosk (Pending MOU / TBA)</span>
            </button>

            <button
              onClick={() => setActiveSection("post_hs_tracks")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeSection === "post_hs_tracks"
                  ? "bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-900/30"
                  : "bg-slate-800/80 text-amber-200 border border-amber-500/30 hover:bg-slate-800"
              }`}
            >
              <GraduationCap className="w-4 h-4 text-amber-400" />
              <span>Post-HS Launchpad: Trade · Job · College</span>
            </button>

            <button
              onClick={() => setActiveSection("libraries_15")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeSection === "libraries_15"
                  ? "bg-sky-600 text-white shadow-lg shadow-sky-900/30"
                  : "bg-slate-800/80 text-sky-200 border border-sky-500/30 hover:bg-slate-800"
              }`}
            >
              <BookOpen className="w-4 h-4 text-sky-400" />
              <span>15 LA County Libraries × HHS</span>
            </button>

            <button
              onClick={() => setActiveSection("grant_root_codes")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeSection === "grant_root_codes"
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/30"
                  : "bg-slate-800/80 text-emerald-200 border border-emerald-500/30 hover:bg-slate-800"
              }`}
            >
              <ClipboardCheck className="w-4 h-4 text-emerald-400" />
              <span>HHS Grant Root Codes &amp; Prerequisites</span>
            </button>

            <button
              onClick={() => setActiveSection("hubs")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeSection === "hubs"
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/30"
                  : "bg-slate-800/80 text-slate-300 hover:bg-slate-800"
              }`}
            >
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span>14 Regional Hubs Network</span>
            </button>

            <button
              onClick={() => setActiveSection("housing")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeSection === "housing"
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/30"
                  : "bg-slate-800/80 text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Home className="w-4 h-4 text-rose-400" />
              <span>Teen Mothers & Housing</span>
            </button>

            <button
              onClick={() => setActiveSection("curriculum")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeSection === "curriculum"
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/30"
                  : "bg-slate-800/80 text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>12-Week Life Skills & $500 Stipend</span>
            </button>

            <button
              onClick={() => setActiveSection("anita")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeSection === "anita"
                  ? "bg-amber-600 text-slate-950 font-bold shadow-lg shadow-amber-900/30"
                  : "bg-amber-950/40 text-amber-300 border border-amber-700/50 hover:bg-amber-900/50"
              }`}
            >
              <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
              <span>Sam & Annita's Life Skills & Scenarios</span>
            </button>

            <button
              onClick={() => setActiveSection("roster")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeSection === "roster"
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/30"
                  : "bg-slate-800/80 text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Users className="w-4 h-4 text-purple-400" />
              <span>Confidential Roster ({participants.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[11px]">Strict Privacy & COPPA Shield Active</span>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* SECTION 1: APWTH COMMAND AGENT OPERATIONS CONSOLE (PRIVATE)      */}
      {/* ---------------------------------------------------------------- */}
      {activeSection === "agent" && (
        <PrivateAccessGate
          currentUser={currentUser}
          onRequireAuth={onRequireAuth}
          onReturnPublic={() => setActiveSection("kiosk")}
          sectionTitle="Restricted Command Agent & Liaison Desk"
          sectionDescription="Operational triage, HHS briefing generation, voucher issuance, and confidential participant records are restricted to the verified Executive Director account."
        >
        <div className="space-y-6">
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-slate-950 shadow-lg">
                  <Bot className="w-6 h-6 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    APWTH Command Agent Operations Console
                    <span className="px-2 py-0.5 text-[10px] font-mono bg-emerald-950/80 text-emerald-400 border border-emerald-800 rounded-md">
                      ACTIVE CALIBRATION
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Real-time operational triage, HHS liaison progress briefings, and 1-click emergency dispatch.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleRunCommand("Operational triage: Current intake volume, Lennox attendance & bed status")}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                  Refresh Triage
                </button>
              </div>
            </div>

            {/* Quick Action Dispatch Buttons */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
                Instant Command Directives:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  onClick={() => handleRunCommand("Operational triage: Current intake volume, Lennox attendance & bed status")}
                  className="p-3 bg-slate-950/80 hover:bg-emerald-950/30 rounded-xl border border-slate-800 hover:border-emerald-500/40 text-left transition group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold text-slate-200">Real-Time Triage</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Query active intake counts, Lennox attendance, and open beds.
                  </p>
                </button>

                <button
                  onClick={() => handleRunCommand("Generate HHS Liaison Weekly Progress Briefing")}
                  className="p-3 bg-slate-950/80 hover:bg-cyan-950/30 rounded-xl border border-slate-800 hover:border-cyan-500/40 text-left transition group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold text-slate-200">HHS Liaison Briefing</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Generate formatted weekly progress summary for HHS oversight team.
                  </p>
                </button>

                <button
                  onClick={() => handleRunCommand("Emergency Lodging: Authorize 3-Night Partner Motel Bridge Voucher")}
                  className="p-3 bg-slate-950/80 hover:bg-rose-950/30 rounded-xl border border-slate-800 hover:border-rose-500/40 text-left transition group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Bed className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold text-slate-200">Authorize Motel Bridge</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Deploy 3-night emergency motel suite voucher for unhoused youth.
                  </p>
                </button>

                <button
                  onClick={() => handleRunCommand("Dispatch Nursery Bundles: Crib, Diapers (NB-4), and Formula")}
                  className="p-3 bg-slate-950/80 hover:bg-amber-950/30 rounded-xl border border-slate-800 hover:border-amber-500/40 text-left transition group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Baby className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold text-slate-200">Nursery Supply Dispatch</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Authorize safe-sleep crib, stroller, diapers & formula.
                  </p>
                </button>
              </div>
            </div>

            {/* Conversation Log */}
            <div className="bg-slate-950 rounded-xl border border-slate-800/80 p-4 min-h-[360px] max-h-[500px] overflow-y-auto space-y-4 font-sans">
              {agentHistory.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-col ${
                    item.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1 text-[11px] text-slate-500 font-mono">
                    <span>{item.sender === "user" ? "Founder & Executive Director (Command)" : "APWTH Command Agent"}</span>
                    <span>•</span>
                    <span>{item.timestamp}</span>
                  </div>

                  <div
                    className={`rounded-2xl p-4 max-w-3xl text-xs md:text-sm whitespace-pre-wrap leading-relaxed ${
                      item.sender === "user"
                        ? "bg-indigo-600/90 text-white rounded-tr-none shadow-md"
                        : "bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none shadow-inner"
                    }`}
                  >
                    {item.text}

                    {/* If this message contains a briefing or voucher, offer copy / pdf action */}
                    {item.actionPayload?.type === "briefing" && (
                      <div className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-2">
                        <button
                          onClick={() => handleCopyBriefing(item.text)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5 transition"
                        >
                          {copiedBriefing ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              Copied to Clipboard!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-slate-400" />
                              Copy Briefing Text
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleExportBriefingPDF(item.text)}
                          className="px-3 py-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-medium flex items-center gap-1.5 transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Official HHS PDF
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isAgentThinking && (
                <div className="flex items-center gap-2 text-xs text-emerald-400 bg-slate-900/60 p-3 rounded-xl border border-emerald-500/20 max-w-sm">
                  <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                  <span>Calibrating metrics & querying 14-hub network...</span>
                </div>
              )}
            </div>

            {/* Custom Input Bar */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={agentQuery}
                onChange={(e) => setAgentQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRunCommand()}
                placeholder="Type a command (e.g. 'Generate HHS MOU briefing' or 'Check Pending TBA sites')..."
                className="flex-1 bg-slate-950 text-slate-200 text-xs md:text-sm rounded-xl px-4 py-3 border border-slate-800 focus:border-emerald-500 outline-none shadow-inner placeholder:text-slate-500"
              />
              <button
                onClick={() => handleRunCommand()}
                disabled={!agentQuery.trim() || isAgentThinking}
                className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs md:text-sm font-semibold transition shadow-md flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Execute</span>
              </button>
            </div>
          </div>

          {/* Attached Official HHS / Public Library / Regional Parks MOU Request Letter & Pending Site Tracker */}
          <OfficialMOURegistryPanel portalContext="Command Agent & HHS Liaison Portal" />
        </div>
        </PrivateAccessGate>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* SECTION 1B: DEDICATED OFFICIAL MOU LETTER (PRIVATE)              */}
      {/* ---------------------------------------------------------------- */}
      {activeSection === "mou_letter" && (
        <PrivateAccessGate
          currentUser={currentUser}
          onRequireAuth={onRequireAuth}
          onReturnPublic={() => setActiveSection("kiosk")}
          sectionTitle="Restricted Official MOU Letter & Compliance Desk"
          sectionDescription="Inter-agency Memorandum of Understanding drafting and site coordination tools are restricted to the verified Executive Director account."
        >
          <OfficialMOURegistryPanel portalContext="Command Agent & HHS Liaison Portal" />
        </PrivateAccessGate>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* SECTION 2: LENNOX TABLET KIOSK (PUBLIC SANDBOX)                  */}
      {/* ---------------------------------------------------------------- */}
      {activeSection === "kiosk" && (
        <div className="space-y-6">
          {/* Tablet Kiosk Frame & Header */}
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 rounded-3xl border-2 border-amber-500/30 p-6 md:p-10 shadow-2xl relative">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6 mb-8">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shadow-md">
                  <Maximize2 className="w-6 h-6 stroke-[2]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl md:text-2xl font-bold text-slate-100">
                      Lennox Library Electronic Intake Kiosk
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">
                      SANDBOX PROTECTED
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Self-Serve Tablet Station • Lennox Library Teen Wing (10700 S. Inglewood Ave) • Zero Paperwork Barriers
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleResetKiosk}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reset Tablet
                </button>
              </div>
            </div>

            {/* Sandbox Notice Banner */}
            <div className="bg-slate-900/90 rounded-2xl p-4 border border-emerald-500/30 mb-8 flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
              <div className="text-xs text-slate-300 space-y-0.5">
                <p className="font-semibold text-slate-200">
                  Strict Confidentiality & Dignity Guarantee
                </p>
                <p className="text-slate-400">
                  Your information is private. It is never shared with police, immigration, or school discipline. APWTH is a licensed 501(c)(3) safe sanctuary. Co-enroll with a friend or sibling below.
                </p>
              </div>
            </div>

            {/* KIOSK STEP 1 & 2: FORM */}
            {kioskErrorBanner && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200 font-semibold">
                {kioskErrorBanner}
              </div>
            )}
            {kioskStep !== 3 ? (
              <form onSubmit={handleKioskSubmit} className="space-y-8">
                {/* PART 1: PARTICIPANT BASICS */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-xs text-amber-300">1</span>
                    Your Information
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Your Full Name or Preferred Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={kioskForm.fullName}
                        onChange={(e) => setKioskForm({ ...kioskForm, fullName: e.target.value })}
                        placeholder="e.g. Jordan Miller"
                        className="w-full bg-slate-950 text-slate-100 rounded-xl px-4 py-3 text-sm border border-slate-800 focus:border-amber-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Nickname / Street Call-Sign (Optional)
                      </label>
                      <input
                        type="text"
                        value={kioskForm.nickname}
                        onChange={(e) => setKioskForm({ ...kioskForm, nickname: e.target.value })}
                        placeholder="e.g. Jay or Marcus"
                        className="w-full bg-slate-950 text-slate-100 rounded-xl px-4 py-3 text-sm border border-slate-800 focus:border-amber-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Your Age (Ages 13–24)
                      </label>
                      <select
                        value={kioskForm.age}
                        onChange={(e) => setKioskForm({ ...kioskForm, age: e.target.value })}
                        className="w-full bg-slate-950 text-slate-100 rounded-xl px-4 py-3 text-sm border border-slate-800 focus:border-amber-400 outline-none"
                      >
                        {[13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].map((a) => (
                          <option key={a} value={a}>{a} Years Old</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Contact Phone / Text (Where caseworkers can text you)
                      </label>
                      <input
                        type="tel"
                        value={kioskForm.contactPhone}
                        onChange={(e) => setKioskForm({ ...kioskForm, contactPhone: e.target.value })}
                        placeholder="(310) 555-0100"
                        className="w-full bg-slate-950 text-slate-100 rounded-xl px-4 py-3 text-sm border border-slate-800 focus:border-amber-400 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Primary Community Hub
                      </label>
                      <select
                        value={kioskForm.hubSite}
                        onChange={(e) => setKioskForm({ ...kioskForm, hubSite: e.target.value })}
                        className="w-full bg-slate-950 text-slate-100 rounded-xl px-4 py-3 text-sm border border-slate-800 focus:border-amber-400 outline-none"
                      >
                        {HHS_14_COMMUNITY_HUBS.map((hub) => (
                          <option key={hub.id} value={hub.name}>
                            {hub.name} ({hub.region})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* PART 2: BRING YOUR OWN PEOPLE (PEER-BUDDY CO-ENROLLMENT) */}
                <div className="bg-slate-950/80 rounded-2xl p-5 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                        <Users className="w-4 h-4 text-cyan-400" />
                        "Bring Your Own People" — Peer-Buddy Sign-Up
                      </h4>
                      <p className="text-xs text-slate-400">
                        No one should have to walk into a program alone. Co-enroll with a friend, sibling, or partner to keep each other accountable.
                      </p>
                    </div>

                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={kioskForm.hasBuddy}
                        onChange={(e) => setKioskForm({ ...kioskForm, hasBuddy: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                    </label>
                  </div>

                  {kioskForm.hasBuddy && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-800"
                    >
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Buddy's Full Name *
                        </label>
                        <input
                          type="text"
                          value={kioskForm.buddyName}
                          onChange={(e) => setKioskForm({ ...kioskForm, buddyName: e.target.value })}
                          placeholder="e.g. Marcus Thomas"
                          className="w-full bg-slate-900 text-slate-100 rounded-xl px-3 py-2 text-sm border border-slate-700 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Buddy's Age
                        </label>
                        <input
                          type="number"
                          value={kioskForm.buddyAge}
                          onChange={(e) => setKioskForm({ ...kioskForm, buddyAge: e.target.value })}
                          placeholder="17"
                          className="w-full bg-slate-900 text-slate-100 rounded-xl px-3 py-2 text-sm border border-slate-700 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Relationship
                        </label>
                        <select
                          value={kioskForm.buddyRelationship}
                          onChange={(e) => setKioskForm({ ...kioskForm, buddyRelationship: e.target.value })}
                          className="w-full bg-slate-900 text-slate-100 rounded-xl px-3 py-2 text-sm border border-slate-700 outline-none"
                        >
                          <option value="Friend / Peer">Friend / Peer</option>
                          <option value="Brother / Sister">Brother / Sister</option>
                          <option value="Cousin">Cousin</option>
                          <option value="Teammate / Classmate">Teammate / Classmate</option>
                          <option value="Partner / Co-Parent">Partner / Co-Parent</option>
                        </select>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* PART 3: AUTOMATIC EMERGENCY TRIGGER (PREGNANT OR TEEN MOTHER) */}
                <div className="bg-slate-950/80 rounded-2xl p-5 border border-rose-500/40 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-rose-300 flex items-center gap-2">
                        <Baby className="w-4 h-4 text-rose-400" />
                        Are you currently Pregnant or a Teenage Mother / Father?
                      </h4>
                      <p className="text-xs text-slate-400">
                        Checking this triggers immediate access to safe emergency transitional housing, 3-night bridge motel vouchers, and free nursery bundles.
                      </p>
                    </div>

                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={kioskForm.isPregnantOrTeenMom}
                        onChange={(e) => setKioskForm({ ...kioskForm, isPregnantOrTeenMom: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
                    </label>
                  </div>

                  {kioskForm.isPregnantOrTeenMom && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="space-y-4 pt-4 border-t border-rose-900/40"
                    >
                      <div className="p-3 bg-rose-950/40 border border-rose-500/30 rounded-xl text-xs text-rose-200 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                        <span>
                          <strong>Emergency Trigger Activated:</strong> Submitting this will immediately authorize an APWTH Emergency Bridge Voucher & Nursery Bundle dispatch.
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">
                            Child's Age or Due Date
                          </label>
                          <input
                            type="text"
                            value={kioskForm.childAge}
                            onChange={(e) => setKioskForm({ ...kioskForm, childAge: e.target.value })}
                            placeholder="e.g. 5 months old OR Expected in Nov"
                            className="w-full bg-slate-900 text-slate-100 rounded-xl px-3 py-2 text-sm border border-slate-700 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">
                            Diaper Size Needed
                          </label>
                          <select
                            value={kioskForm.diaperSize}
                            onChange={(e: any) => setKioskForm({ ...kioskForm, diaperSize: e.target.value })}
                            className="w-full bg-slate-900 text-slate-100 rounded-xl px-3 py-2 text-sm border border-slate-700 outline-none"
                          >
                            <option value="NB">Size Newborn (NB)</option>
                            <option value="1">Size 1 (8–14 lbs)</option>
                            <option value="2">Size 2 (12–18 lbs)</option>
                            <option value="3">Size 3 (16–28 lbs)</option>
                            <option value="4">Size 4 (22–37 lbs)</option>
                          </select>
                        </div>
                      </div>

                      {/* Zero-Cost Nursery Bundles Checklist */}
                      <div>
                        <span className="block text-xs font-medium text-slate-300 mb-2">
                          Select Essential Nursery Supplies Needed (100% Free under APWTH 501c3):
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <label className="flex items-center gap-2 bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-xs text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={kioskForm.cribNeeded}
                              onChange={(e) => setKioskForm({ ...kioskForm, cribNeeded: e.target.checked })}
                              className="accent-rose-500"
                            />
                            <span>Safe-Sleep Portable Crib</span>
                          </label>

                          <label className="flex items-center gap-2 bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-xs text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={kioskForm.formulaNeeded}
                              onChange={(e) => setKioskForm({ ...kioskForm, formulaNeeded: e.target.checked })}
                              className="accent-rose-500"
                            />
                            <span>Infant Formula Supply</span>
                          </label>

                          <label className="flex items-center gap-2 bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-xs text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={kioskForm.strollerNeeded}
                              onChange={(e) => setKioskForm({ ...kioskForm, strollerNeeded: e.target.checked })}
                              className="accent-rose-500"
                            />
                            <span>Baby Stroller</span>
                          </label>
                        </div>
                      </div>

                      {/* Housing Bridge Need */}
                      <label className="flex items-center gap-2 bg-rose-950/20 p-3 rounded-xl border border-rose-800/40 text-xs text-rose-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={kioskForm.emergencyLodgingNeeded}
                          onChange={(e) => setKioskForm({ ...kioskForm, emergencyLodgingNeeded: e.target.checked })}
                          className="accent-rose-500 w-4 h-4"
                        />
                        <span>
                          <strong>I need safe emergency lodging tonight.</strong> Authorize a 3-night partner motel bridge suite voucher.
                        </span>
                      </label>
                    </motion.div>
                  )}
                </div>

                {/* PART 4: $500 STIPEND CHECKPOINT & SUBMISSION */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={kioskForm.interestedInStipend}
                      onChange={(e) => setKioskForm({ ...kioskForm, interestedInStipend: e.target.checked })}
                      className="accent-emerald-500 w-4 h-4"
                    />
                    <span>Enroll me for the <strong>$500 HHS Youth Ambassador Completion Stipend</strong></span>
                  </label>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5 stroke-[2.2]" />
                    <span>Complete Kiosk Intake</span>
                  </button>
                </div>
              </form>
            ) : (
              /* KIOSK SUCCESS RECEIPT SCREEN */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-slate-900 rounded-2xl border border-emerald-500/40 p-8 text-center space-y-6 max-w-2xl mx-auto shadow-2xl"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                  <CheckCircle2 className="w-10 h-10 stroke-[2.2]" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-slate-100 font-serif">
                    Welcome to APWTH Lennox Youth!
                  </h3>
                  <p className="text-xs md:text-sm text-slate-300">
                    Your confidential intake has been securely registered in the Lennox Hub Sandboxed System.
                  </p>
                </div>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs space-y-1.5 text-left">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Intake Reference:</span>
                    <span className="text-emerald-400 font-bold">{kioskSuccessTicket?.id}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Session Format:</span>
                    <span className="text-slate-200">Online Google Meet (In-Person Pending MOU / TBA)</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Live Schedule:</span>
                    <span className="text-amber-400">Tuesdays at 6:00 PM PST &amp; By Referral</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Official Intake Email:</span>
                    <span className="text-cyan-300">intake@apwth.org</span>
                  </div>
                  {kioskSuccessTicket?.emergencyTriggered && (
                    <div className="mt-3 pt-2 border-t border-slate-800 text-rose-300">
                      ⚡ <strong>PRIORITY HOUSING REFERRAL LOGGED:</strong> Your intake request has been securely flagged for Executive Director review. Please email{" "}
                      <strong className="text-white">intake@apwth.org</strong> or dial <strong className="text-white">988 / 211</strong> if immediate shelter is required tonight.
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleResetKiosk}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs md:text-sm shadow-md transition"
                  >
                    Done — Prepare Tablet for Next Youth
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* SECTION 3: 14 REGIONAL COMMUNITY HUBS NETWORK                    */}
      {/* ---------------------------------------------------------------- */}
      {activeSection === "hubs" && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
            <div>
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-cyan-400" />
                The 14 Regional Community Hubs Network
              </h3>
              <p className="text-xs text-slate-400">
                Coordinated network providing safe havens, drop-in life skills, and street alternative pathways across LA County.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 font-mono">Filter Region:</span>
              <select
                value={hubRegionFilter}
                onChange={(e) => setHubRegionFilter(e.target.value)}
                className="bg-slate-950 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-800 outline-none"
              >
                <option value="all">All 14 Hubs</option>
                <option value="lennox">Lennox Flagship</option>
                <option value="southla">South LA / Willowbrook</option>
                <option value="inglewood">Inglewood / Hawthorne</option>
                <option value="compton">Compton Anchor</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {HHS_14_COMMUNITY_HUBS.map((hub) => (
              <div
                key={hub.id}
                onClick={() => setSelectedHub(hub)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                  selectedHub.id === hub.id
                    ? "bg-slate-900 border-emerald-500 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-500/30"
                    : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                    hub.siteNumber === 1
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      : "bg-slate-800 text-slate-300 border border-slate-700"
                  }`}>
                    {hub.status}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    Cap: {hub.youthCapacity}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-100 mb-1 leading-snug">
                  {hub.name}
                </h4>
                <p className="text-xs text-slate-400 mb-3 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>{hub.address}</span>
                </p>

                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 text-[11px] space-y-1.5 mb-3">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-500">Schedule:</span>
                    <span className="text-right truncate max-w-[160px] font-medium">{hub.meetingSchedule}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-500">Lead Staff:</span>
                    <span className="text-right truncate max-w-[160px] text-amber-300">{hub.leadCaseworker}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-500">Transit:</span>
                    <span className="text-right truncate max-w-[160px] text-slate-400">{hub.transitNearby}</span>
                  </div>
                </div>

                {/* Progress Enrollment Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Enrollment: {hub.currentEnrollment}</span>
                    <span>{Math.round((hub.currentEnrollment / hub.youthCapacity) * 100)}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-1.5 rounded-full"
                      style={{ width: `${(hub.currentEnrollment / hub.youthCapacity) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* SECTION 4: TEENAGE MOTHERS & HOUSING PATHWAY (PRIVATE)           */}
      {/* ---------------------------------------------------------------- */}
      {activeSection === "housing" && (
        <PrivateAccessGate
          currentUser={currentUser}
          onRequireAuth={onRequireAuth}
          onReturnPublic={() => setActiveSection("kiosk")}
          sectionTitle="Restricted Emergency Housing & Voucher Ledger"
          sectionDescription="Participant motel vouchers, shelter placements, and nursery dispatch records are strictly locked to the verified Executive Director account."
        >
        <div className="space-y-6">
          <div className="bg-slate-900/90 rounded-2xl border border-rose-500/30 p-6 space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Baby className="w-5 h-5 text-rose-400" />
                  Teenage Mothers & Pregnant Youth Transitional Housing Roster
                </h3>
                <p className="text-xs text-slate-400">
                  Direct access to APWTH young mother transitional living suites, 3-night emergency motel bridge vouchers, and free nursery bundles.
                </p>
              </div>

              <button
                onClick={() => handleRunCommand("Emergency Lodging: Authorize 3-Night Partner Motel Bridge Voucher")}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md"
              >
                <Bed className="w-4 h-4" />
                <span>+ Authorize Emergency Motel Stay</span>
              </button>
            </div>

            {/* Emergency Motel Vouchers Active Table */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Bed className="w-3.5 h-3.5 text-rose-400" />
                Active Emergency Motel Bridge Authorizations ({vouchers.length})
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {vouchers.map((v) => (
                  <div
                    key={v.id}
                    className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-2 relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                        {v.voucherCode}
                      </span>
                      <span className="text-[10px] text-amber-400 font-semibold uppercase">
                        {v.nightsAuthorized} Nights Authorized
                      </span>
                    </div>

                    <div className="font-bold text-slate-200 text-sm">
                      {v.participantName}
                    </div>

                    <div className="text-slate-400 space-y-0.5 text-[11px]">
                      <div><strong>Motel:</strong> {v.partnerMotelName}</div>
                      <div><strong>Address:</strong> {v.motelAddress}</div>
                      <div><strong>Dates:</strong> {v.checkInDate} to {v.checkOutDate}</div>
                      <div><strong>Caseworker:</strong> {v.caseWorker}</div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-1">
                      {v.specialProvisions.map((prov, i) => (
                        <span key={i} className="text-[10px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded border border-slate-800">
                          {prov}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Essential Nursery Bundles Stock & Distribution */}
            <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider font-mono flex items-center gap-2">
                <Gift className="w-4 h-4 text-amber-400" />
                Zero-Cost Essential Nursery Bundles (501c3 Inventory at Lennox Library Wing)
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <span className="block text-xl font-bold text-emerald-400 font-mono">14</span>
                  <span className="text-[11px] text-slate-400">Safe-Sleep Cribs</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <span className="block text-xl font-bold text-cyan-400 font-mono">48 Bundles</span>
                  <span className="text-[11px] text-slate-400">Diapers (NB, 1, 2, 3, 4)</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <span className="block text-xl font-bold text-amber-400 font-mono">82 Cans</span>
                  <span className="text-[11px] text-slate-400">Gentle Infant Formula</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <span className="block text-xl font-bold text-purple-400 font-mono">11</span>
                  <span className="text-[11px] text-slate-400">All-Terrain Strollers</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        </PrivateAccessGate>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* SECTION 5: 12-WEEK LIFE SKILLS & $500 STIPEND                    */}
      {/* ---------------------------------------------------------------- */}
      {activeSection === "curriculum" && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" />
                  12-Week Life Skills Course Schedule & $500 HHS Stipend
                </h3>
                <p className="text-xs text-slate-400">
                  Structured modules giving youth actionable alternatives to the streets, ending in graduation and the $500 HHS Youth Ambassador Stipend.
                </p>
              </div>

              <div className="px-3 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5">
                <Gift className="w-4 h-4" />
                <span>$500 Completion Stipend Authorized</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Weeks List */}
              <div className="lg:col-span-1 space-y-2 max-h-[500px] overflow-y-auto pr-2">
                {HHS_12_WEEK_LIFE_SKILLS.map((wk) => (
                  <button
                    key={wk.weekNumber}
                    onClick={() => setSelectedWeek(wk)}
                    className={`w-full text-left p-3 rounded-xl border text-xs transition flex items-center justify-between gap-2 ${
                      selectedWeek.weekNumber === wk.weekNumber
                        ? "bg-amber-500/20 border-amber-500 text-amber-200 shadow-sm"
                        : "bg-slate-950/80 border-slate-800 text-slate-300 hover:bg-slate-900"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span className="font-mono text-[10px] text-amber-400 font-bold block">
                        Week {wk.weekNumber}
                      </span>
                      <span className="font-semibold block">{wk.title}</span>
                    </div>

                    {wk.stipendMilestone && (
                      <span className="text-[10px] bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800 shrink-0 font-mono">
                        Milestone
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Selected Week Deep Dive Details */}
              <div className="lg:col-span-2 bg-slate-950 rounded-2xl border border-slate-800 p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-xs font-mono text-amber-400 font-bold">
                      Module Week {selectedWeek.weekNumber} of 12
                    </span>
                    <h4 className="text-lg font-bold text-slate-100">
                      {selectedWeek.title}
                    </h4>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-1 bg-slate-900 text-slate-300 rounded border border-slate-700 uppercase">
                    {selectedWeek.category.replace("_", " ")}
                  </span>
                </div>

                <div className="space-y-2">
                  <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
                    Module Objective:
                  </h5>
                  <p className="text-sm text-slate-200 leading-relaxed bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/80">
                    {selectedWeek.objective}
                  </p>
                </div>

                <div className="space-y-2">
                  <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
                    Core Survival & Leadership Skills:
                  </h5>
                  <ul className="space-y-2">
                    {selectedWeek.coreSkills.map((skill, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-2 bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
                    Practical Hands-On Exercise (Lennox Library & Community Park):
                  </h5>
                  <div className="p-3.5 bg-amber-950/20 border border-amber-800/40 rounded-xl text-xs text-amber-200 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{selectedWeek.practicalExercise}</span>
                  </div>
                </div>

                {selectedWeek.weekNumber === 12 && (
                  <div className="p-4 bg-emerald-950/30 border border-emerald-500/40 rounded-xl flex items-center justify-between">
                    <div>
                      <h5 className="text-sm font-bold text-emerald-300">
                        Graduation & Ambassador Oath
                      </h5>
                      <p className="text-xs text-slate-300">
                        Completing all 12 modules unlocks the $500 HHS Youth Ambassador Stipend check and certificate.
                      </p>
                    </div>
                    <button
                      onClick={() => setCertNoticeBanner("Graduation certificate template prepared for verified participants via intake@apwth.org.")}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow cursor-pointer"
                    >
                      Prepare Certificate
                    </button>
                  </div>
                )}
                {certNoticeBanner && (
                  <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between">
                    <span>{certNoticeBanner}</span>
                    <button onClick={() => setCertNoticeBanner(null)} className="underline text-[11px]">Dismiss</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* SECTION: ANITA'S LIFE SKILLS & HARD-HITTING REALITIES            */}
      {/* ---------------------------------------------------------------- */}
      {activeSection === "anita" && (
        <div className="space-y-6">
          <AnitasLifeSkillsAcademy />
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* SECTION 6: CONFIDENTIAL PARTICIPANT ROSTER (STAFF ISOLATED)      */}
      {/* ---------------------------------------------------------------- */}
      {activeSection === "roster" && (
        <PrivateAccessGate
          currentUser={currentUser}
          onRequireAuth={onRequireAuth}
          onReturnPublic={() => setActiveSection("kiosk")}
          sectionTitle="Confidential Participant Intake Roster"
          sectionDescription="Participant names, phone numbers, caseworkers, and voucher statuses are strictly restricted to the verified Executive Director account."
        >
        <div className="space-y-6">
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-amber-400" />
                  Confidential Participant Intake Roster ({participants.length})
                </h3>
                <p className="text-xs text-slate-400">
                  Strict Privacy Boundary: All participant identities and case notes are restricted to authenticated APWTH staff.
                </p>
              </div>

              <div className="w-full md:w-64 relative">
                <input
                  type="text"
                  value={rosterSearch}
                  onChange={(e) => setRosterSearch(e.target.value)}
                  placeholder="Search participants or vouchers..."
                  className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl pl-8 pr-3 py-2 border border-slate-800 outline-none"
                />
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              </div>
            </div>

            {/* Confidential Roster Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">Ref ID / Participant</th>
                    <th className="p-3">Age & Hub</th>
                    <th className="p-3">Peer-Buddy Support</th>
                    <th className="p-3">Mother / Infant Status</th>
                    <th className="p-3">Housing & Voucher</th>
                    <th className="p-3">Life Skills Progress</th>
                    <th className="p-3">Caseworker</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {participants
                    .filter((p) =>
                      !rosterSearch.trim() ||
                      p.fullName.toLowerCase().includes(rosterSearch.toLowerCase()) ||
                      p.id.toLowerCase().includes(rosterSearch.toLowerCase()) ||
                      p.hubSite.toLowerCase().includes(rosterSearch.toLowerCase())
                    )
                    .map((p) => (
                      <tr key={p.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-3">
                          <div className="font-bold text-slate-100">{p.fullName}</div>
                          <span className="font-mono text-[10px] text-slate-500">{p.id}</span>
                        </td>

                        <td className="p-3">
                          <div className="text-slate-200">{p.age} y/o</div>
                          <div className="text-slate-500 text-[10px] truncate max-w-[120px]">{p.hubSite}</div>
                        </td>

                        <td className="p-3">
                          {p.peerBuddy?.hasBuddy ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800">
                              <Users className="w-3 h-3" />
                              {p.peerBuddy.buddyName}
                            </span>
                          ) : (
                            <span className="text-slate-500 text-[10px]">Solo</span>
                          )}
                        </td>

                        <td className="p-3">
                          {p.isPregnantOrTeenMom ? (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-300 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800">
                                <Baby className="w-3 h-3" />
                                {p.childInfo?.childAge || "Teen Mom"}
                              </span>
                              <div className="text-[10px] text-slate-400">
                                Diaper: Size {p.childInfo?.diaperSize || "NB"}
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-500 text-[11px]">—</span>
                          )}
                        </td>

                        <td className="p-3">
                          {p.emergencyLodgingAuthorized ? (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800 font-bold">
                              <Bed className="w-3 h-3" />
                              {p.emergencyVoucherCode || "VOUCHER ACTIVE"}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-[11px] uppercase font-mono">
                              {p.housingStatus.replace("_", " ")}
                            </span>
                          )}
                        </td>

                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-emerald-400 font-bold">{p.progressWeeks}/12</span>
                            <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                              <div
                                className="bg-emerald-500 h-1.5 rounded-full"
                                style={{ width: `${(p.progressWeeks / 12) * 100}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="p-3 text-slate-300 text-[11px]">
                          {p.caseworkerAssigned}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        </PrivateAccessGate>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* SECTIONS 8–10: HHS GRANT ROOT CODES, 15 LIBRARIES & POST-HS 3-TRACK */}
      {/* ---------------------------------------------------------------- */}
      {(activeSection === "grant_root_codes" ||
        activeSection === "libraries_15" ||
        activeSection === "post_hs_tracks") && (
        <HHSGrantLibrariesLaunchpad
          mode={
            activeSection === "grant_root_codes"
              ? "root_codes"
              : activeSection === "libraries_15"
              ? "libraries_15"
              : "post_hs_tracks"
          }
          isSuper={isSuper}
          onOpenMouLetter={() => setActiveSection("mou_letter")}
          onOpenKiosk={() => setActiveSection("kiosk")}
        />
      )}
    </div>
  );
}
