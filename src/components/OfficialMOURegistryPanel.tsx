import React, { useState } from "react";
import { jsPDF } from "jspdf";
import {
  Download,
  Clock,
  Copy,
  Check,
  Lock,
  Globe,
  Scale,
  Zap,
  FileCheck2,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { APWTHLogo } from "./APWTHLogo";
import { auth } from "../lib/firebase";

interface MOUTargetSite {
  id: string;
  siteName: string;
  jurisdiction: string;
  agencyPartner: string;
  currentStatus: "Pending Official MOU" | "To Be Announced (TBA)";
  formatStatus: string;
  facilitatorStatus: string;
  milestoneNote: string;
}

export interface MOUTemplatePreset {
  id: string;
  shortLabel: string;
  documentTitle: string;
  recipientAgency: string;
  targetFacility: string;
  scopeBullets: string[];
  pdfFilename: string;
}

export const MOU_TEMPLATE_PRESETS: MOUTemplatePreset[] = [
  {
    id: "hhs_library",
    shortLabel: "1. HHS & Public Libraries",
    documentTitle: "HHS & Public Library Youth Mentorship MOU Request",
    recipientAgency:
      "Department of Health and Human Services (HHS) & County / Municipal Public Library Administration",
    targetFacility:
      "Lennox Library, Regional Teen Study Wings & Participating Public Library Branches",
    scopeBullets: [
      "Supervised digital kiosk & study-wing access to 'Second Chances Academy: Teen Talk, Expressions & Voices' and 'Youth Life Skills & Plan B Academy'.",
      "Coordinated behavioral health, family stabilization, and youth mentorship referrals strictly by appointment through assigned HHS counselors.",
      "Scheduled Executive Director educational appearances on mutually approved dates (Pending Official MOU / TBA)."
    ],
    pdfFilename: "APWTH_ReadyToSign_MOU_01_HHS_Public_Libraries.pdf"
  },
  {
    id: "parks_rec",
    shortLabel: "2. Parks & Recreation",
    documentTitle: "Department of Parks & Recreation Youth Program MOU Request",
    recipientAgency:
      "Department of Parks and Recreation — Youth, Teen & Community Recreation Division",
    targetFacility:
      "Lennox Community Park, Regional Youth Recreation Centers & Municipal Athletic Facilities",
    scopeBullets: [
      "Structured youth leadership, positive sports conditioning, character circles, and safe after-school / school-break enrichment.",
      "Co-hosted park youth activations where facility supervision follows municipal Parks & Recreation permit guidelines (Pending Official MOU / TBA).",
      "Volunteer college student mentors and assigned youth counselors operating strictly by parent/guardian consent and referral."
    ],
    pdfFilename: "APWTH_ReadyToSign_MOU_02_Parks_and_Recreation.pdf"
  },
  {
    id: "food_usda",
    shortLabel: "3. Dept. of Food & Nutrition",
    documentTitle: "Department of Food, USDA FNS & Regional Food Bank MOU Request",
    recipientAgency:
      "Department of Food & Agriculture / USDA Food & Nutrition Service (FNS) Sponsor Network & Regional Food Banks",
    targetFacility:
      "Participating Youth Meal Distribution Sites, Pantry Bridges & Online Family Nutrition Intake",
    scopeBullets: [
      "Zero-cost youth meal & emergency family grocery referral coordination (CACFP / Summer Food Service / CalFresh / SNAP education).",
      "Integration of healthy nutrition & grocery-first budgeting workshops inside the Youth Life Skills & Plan B Academy.",
      "No-cost community food bank pantry referrals routed through intake@apwth.org with strict family privacy protections."
    ],
    pdfFilename: "APWTH_ReadyToSign_MOU_03_Department_of_Food_Nutrition.pdf"
  },
  {
    id: "dcfs_family",
    shortLabel: "4. DCFS & Family Services",
    documentTitle: "Department of Children & Family Services (DCFS) Referral MOU Request",
    recipientAgency:
      "Department of Children and Family Services (DCFS) — Transition Age Youth (TAY) & Family Preservation Division",
    targetFacility:
      "Private Encrypted Online Zoom / Google Meet Sanctuary Rooms & Approved Supervised Study Hubs",
    scopeBullets: [
      "Strictly referral-based life skills, restorative accountability, and emotional resilience classes for DCFS-referred youth and young adults (ages 13–24).",
      "Two-tier verification gate requiring assigned county social worker / counselor referral, guardian documentation, and Executive Director sign-off.",
      "Verified attendance & reflection completion certificates issued at zero cost to families or county caseworkers."
    ],
    pdfFilename: "APWTH_ReadyToSign_MOU_04_DCFS_Family_Services.pdf"
  },
  {
    id: "voa_partner",
    shortLabel: "5. Volunteers of America",
    documentTitle: "Volunteers of America (VOA) Nonprofit Collaboration MOU Request",
    recipientAgency:
      "Volunteers of America (National & Regional Affiliates) — Youth Pathways, Housing & Community Reentry",
    targetFacility:
      "VOA Regional Family Centers, Reentry Hubs & Co-Sponsored Multi-State Online Classrooms",
    scopeBullets: [
      "501(c)(3)-to-501(c)(3) programmatic partnership connecting VOA youth/family participants with APWTH online mentorship, songwriting, and Plan B life skills.",
      "Reciprocal referral pathway for emergency housing stabilization, reentry support, and family wrap-around services.",
      "Optional local host co-sponsorship in multi-state jurisdictions where VOA holds active in-state facilities."
    ],
    pdfFilename: "APWTH_ReadyToSign_MOU_05_Volunteers_of_America.pdf"
  },
  {
    id: "financial_cu",
    shortLabel: "6. Financial Institutions",
    documentTitle: "Financial Institutions, Credit Unions & CDFI Youth Literacy MOU Request",
    recipientAgency:
      "Community Development Financial Institutions (CDFIs), Federal Credit Unions & Youth Financial Literacy Partners",
    targetFacility:
      "Youth Life Skills & Plan B Academy Online Classrooms & Participating Branch Workshops",
    scopeBullets: [
      "Co-delivery of zero-cost FDIC Money Smart youth budgeting, counting-back-change, Plan B savings, and anti-scam education.",
      "Pathway for older teens, young adults, and families to open insured, no-predatory-fee starter savings accounts directly with licensed financial institutions.",
      "Clear legal boundary: APWTH never holds depositor funds or bank credentials; all banking agreements are executed directly with the chartered institution."
    ],
    pdfFilename: "APWTH_ReadyToSign_MOU_06_Financial_Institutions_CDFI.pdf"
  },
  {
    id: "clothing_needs",
    shortLabel: "7. Youth Clothing & Essentials",
    documentTitle: "Youth Clothing, School Uniforms & Interview Attire Partner MOU Request",
    recipientAgency:
      "Community Clothing Closets, Operation School Bell Affiliates, Goodwill Youth Services & 211 Basic Needs Partners",
    targetFacility:
      "Regional Voucher Distribution Points & Confidential Counselor Intake (intake@apwth.org)",
    scopeBullets: [
      "Zero-cost referral vouchers for youth school uniforms, shoes, hygiene kits, backpacks, and job-interview attire.",
      "Dignity-first confidential intake handled strictly through verified parent/guardian or counselor request.",
      "Alignment with Career Readiness & Mock Interview modules in Second Chances Academy."
    ],
    pdfFilename: "APWTH_ReadyToSign_MOU_07_Clothing_and_Youth_Essentials.pdf"
  },
  {
    id: "multistate_bridge",
    shortLabel: "8. Multi-State Provisional MOU",
    documentTitle: "Multi-State Provisional Programmatic & Local Host Co-Sponsorship MOU",
    recipientAgency:
      "Out-of-State Municipal / County Youth Agencies, Public Libraries, Parks & Registered In-State 501(c)(3) Host Partners",
    targetFacility:
      "Multi-State Online Sanctuary Classrooms & Locally Hosted Partner Facilities (Pending State Foreign Qualification)",
    scopeBullets: [
      "Establishes lawful interstate educational collaboration under APWTH's active Federal IRS 501(c)(3) determination (EIN 68-0639086 · UEI VD9SSKVWEF45) while state-specific foreign nonprofit qualification is pending.",
      "APWTH delivers remote online Zoom, Google Meet, and Google Classroom curriculum from California at zero charge, while any physical room or local youth supervision is hosted by the licensed in-state partner agency.",
      "APWTH conducts zero in-state public fundraising/charitable solicitation or permanent office operations in the host state until foreign qualification and state charitable registration are completed."
    ],
    pdfFilename: "APWTH_ReadyToSign_MOU_08_MultiState_Provisional_Bridge.pdf"
  }
];

const INITIAL_MOU_SITES: MOUTargetSite[] = [
  {
    id: "mou-lennox-01",
    siteName: "Lennox Community Park & Lennox Library Outreach Corridor",
    jurisdiction: "Los Angeles County / California (Registered C2906901)",
    agencyPartner: "HHS / LA County Library & Parks",
    currentStatus: "Pending Official MOU",
    formatStatus: "Online Meeting & Executive Appearances (In-Person Pending MOU / TBA)",
    facilitatorStatus: "Founder & Executive Director / Assigned Counselors & Volunteers (TBA)",
    milestoneNote: "Initial Lennox site setup launched on the 14th; Ready-to-Sign MOU PDF prepared."
  },
  {
    id: "mou-multistate-bridge",
    siteName: "Multi-State Provisional Partner Corridors (Out-of-State Expansion)",
    jurisdiction: "Multi-State (Federal 501c3 Active · State Foreign Qual. Pending)",
    agencyPartner: "Local Host 501(c)(3)s, VOA Affiliates, Municipal Parks & HHS",
    currentStatus: "To Be Announced (TBA)",
    formatStatus: "100% Online Remote Delivery + Local Host Agency Co-Sponsorship",
    facilitatorStatus: "Remote Curriculum by APWTH · Local Site Hosted by Licensed In-State Partner",
    milestoneNote: "Operates under Multi-State Provisional MOU Clause until foreign state nonprofit registration is issued."
  },
  {
    id: "mou-dcfs-prop36",
    siteName: "DCFS, Nutrition, Clothing & Financial Literacy Referral Network",
    jurisdiction: "California & Multi-State Participating Agencies",
    agencyPartner: "DCFS, USDA/Food Banks, VOA & Community Credit Unions",
    currentStatus: "Pending Official MOU",
    formatStatus: "By Appointment & Official Counselor Referral Only",
    facilitatorStatus: "Assigned Counselors, College Mentors & Vetted Volunteers (TBA)",
    milestoneNote: "All 8 agency Ready-to-Sign MOU PDFs available for instant download or Zapier dispatch."
  }
];

interface OfficialMOURegistryPanelProps {
  portalContext?: string;
}

export function buildReadyToSignMOUText(params: {
  documentTitle: string;
  recipientAgency: string;
  targetLocationName: string;
  scopeBullets: string[];
  jurisdictionMode: "multistate_provisional" | "california_direct";
  targetStates: string;
  dateFormatted?: string;
}): string {
  const today =
    params.dateFormatted ||
    new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });

  const multiStateSection =
    params.jurisdictionMode === "multistate_provisional"
      ? `4. MULTI-STATE PROVISIONAL AUTHORITY & PENDING FOREIGN QUALIFICATION CLAUSE
• Federal Tax-Exempt Standing: A Place Where There's Hope (TM) (APWTH (TM)) holds active federal tax-exempt recognition under Internal Revenue Code Section 501(c)(3) (EIN: 68-0639086; NPI#: 1770386245; D&B D-U-N-S Registered; SAM.gov Active UEI: VD9SSKVWEF45; CAGE: 4S0Z2; Candid 2026 Platinum Seal) and corporate good standing in California (Entity No. C2906901; CA Attorney General Registry CT 0269575). Multi-City Service: Compton, Watts, Pomona, Paramount, Inglewood, Los Angeles County. Multi-State Online: California (CA), Ohio (OH), Florida (FL), Arizona (AZ), Mississippi (MS).
• Interim Interstate Scope (${params.targetStates || "Participating Multi-State Jurisdictions"}): Where foreign nonprofit corporate qualification or state charitable solicitation registration in a participating state is currently in preparation or pending approval, this Memorandum operates strictly as a Provisional Interstate Educational & Local Host Co-Sponsorship Agreement:
  (a) APWTH (TM) provides zero-cost remote online curriculum, virtual Zoom/Google Meet sanctuary sessions, and digital educational tools originating from its home jurisdiction;
  (b) Any physical facility space, local permit, or on-site youth supervision within the host state remains under the custody and local licensure of the signatory Partner Agency / Host Organization until APWTH (TM) completes foreign qualification in that state ("Pending State Foreign Registration / TBA"); and
  (c) APWTH (TM) shall not conduct in-state public charitable solicitation, establish a permanent physical office, or maintain in-state payroll in that jurisdiction prior to completing applicable state registrations.`
      : `4. CORPORATE & CHARITABLE GOOD STANDING (CALIFORNIA & FEDERAL)
A Place Where There's Hope (TM) (APWTH (TM)) operates as an active Internal Revenue Code Section 501(c)(3) public charity (EIN: 68-0639086; NPI#: 1770386245; D&B D-U-N-S Registered; SAM.gov Active UEI: VD9SSKVWEF45; CAGE: 4S0Z2; Candid 2026 Platinum Seal), incorporated in California (Entity No. C2906901) and registered with the California Attorney General's Registry of Charitable Trusts (CT 0269575). Multi-City Service: Compton, Watts, Pomona, Paramount, Inglewood, Los Angeles County.`;

  return `OFFICIAL READY-TO-SIGN MEMORANDUM OF UNDERSTANDING (MOU) & PARTNERSHIP REQUEST
Organization: A Place Where There's Hope (TM) (APWTH (TM)) — "Searching for a second chance at life (TM)"
Document: ${params.documentTitle}
Date: ${today}

TO: ${params.recipientAgency}
FACILITY / CORRIDOR: ${params.targetLocationName}
JURISDICTION MODE: ${
    params.jurisdictionMode === "multistate_provisional"
      ? `Multi-State Provisional Bridge (${params.targetStates})`
      : "California Registered 501(c)(3) Direct Agreement"
  }

Dear Agency Directors, Administrators, and Authorized Signatories:

On behalf of A Place Where There's Hope (TM) (APWTH (TM)), a federal 501(c)(3) non-profit organization (Est. 2006) operating "Second Chances Academy: Teen Talk, Expressions & Voices" and the "Youth Life Skills & Plan B Academy," we respectfully submit this Ready-to-Sign Memorandum of Understanding (MOU) to establish a zero-cost community partnership, youth referral bridge, and educational collaboration.

1. PURPOSE & RESPECTFUL COMPLIANCE BOUNDARIES
All prospective in-person schedules, facility rooms, and partner locations remain designated as "Pending Official MOU / To Be Announced (TBA)" until mutual written execution of this agreement. Every youth class, mentorship circle, and resource referral is delivered free of charge to youth and families.

2. PROPOSED SCOPE OF COLLABORATION
${params.scopeBullets.map((b) => `• ${b}`).join("\n")}

3. YOUTH PRIVACY, SAFETY & INSURANCE COMMITMENT
A Place Where There's Hope enforces zero-tolerance youth protection standards, encrypted waiting-room screening, strict COPPA/FERPA confidentiality, and zero unauthorized disclosure of youth, family, or Executive Director personal records. Public intake is routed strictly via intake@apwth.org.

${multiStateSection}

5. MUTUAL NON-BINDING FISCAL TERMS & EXECUTION
This MOU establishes a cooperative programmatic and referral framework and does not obligate either party to transfer funds unless separately executed in a written grant or service contract. Either party may modify or terminate this MOU upon thirty (30) days written notice.

================================================================================
READY-TO-SIGN AUTHORIZED EXECUTION BLOCKS
================================================================================

FOR A PLACE WHERE THERE'S HOPE (TM) (APWTH (TM) — 501(c)(3) Non-Profit Organization):

Authorized Signature: ___________________________________________   Date: _______________
Title: Founder & Executive Director, A Place Where There's Hope (TM) (APWTH (TM))
Registry: EIN 68-0639086 | NPI# 1770386245 | D&B Registered | CA C2906901 | CT 0269575 | UEI VD9SSKVWEF45 | CAGE 4S0Z2
Official Intake & Verification Contact: intake@apwth.org | apwth.org


FOR PARTNER AGENCY / HOST INSTITUTION (${params.recipientAgency}):

Authorized Signature: ___________________________________________   Date: _______________
Printed Name & Title: ___________________________________________
Department / State Jurisdiction: ________________________________
Official Agency Contact Email / Phone: __________________________`;
}

export function renderMOUToJsPdfPage(
  doc: jsPDF,
  letterText: string,
  portalContext: string,
  subtitleBadge: string,
  addPageFirst = false
) {
  if (addPageFirst) {
    doc.addPage();
  }

  doc.setFillColor(11, 15, 25);
  doc.rect(0, 0, 210, 40, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(245, 158, 11);
  doc.text("A PLACE WHERE THERE'S HOPE (TM) (APWTH)", 14, 15);

  doc.setFontSize(9);
  doc.setTextColor(16, 185, 129);
  doc.text(
    `Searching for a second chance at life (TM) • ${subtitleBadge}`,
    14,
    22
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `EIN 68-0639086 • NPI# 1770386245 • D&B Registered • CA C2906901 • CT 0269575 • SAM.gov Active (UEI VD9SSKVWEF45)`,
    14,
    29
  );
  doc.text(`Official Intake: intake@apwth.org • apwth.org • ${portalContext}`, 14, 35);

  doc.setTextColor(20, 25, 35);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.2);

  const splitLines = doc.splitTextToSize(letterText, 182);
  let y = 49;
  splitLines.forEach((line: string) => {
    if (y > 278) {
      doc.addPage();
      y = 18;
    }
    doc.text(line, 14, y);
    y += 4.6;
  });
}

export const OfficialMOURegistryPanel: React.FC<OfficialMOURegistryPanelProps> = ({
  portalContext = "Command Agent & Administrative Portal",
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(MOU_TEMPLATE_PRESETS[0].id);
  const [recipientAgency, setRecipientAgency] = useState(MOU_TEMPLATE_PRESETS[0].recipientAgency);
  const [targetLocationName, setTargetLocationName] = useState(MOU_TEMPLATE_PRESETS[0].targetFacility);
  const [jurisdictionMode, setJurisdictionMode] = useState<
    "multistate_provisional" | "california_direct"
  >("multistate_provisional");
  const [targetStates, setTargetStates] = useState(
    "California (CA), Ohio (OH), Florida (FL), Arizona (AZ), Mississippi (MS), Oregon (PDX) & Participating U.S. States"
  );
  const [copied, setCopied] = useState(false);
  const [zapierStatus, setZapierStatus] = useState<{
    loading: boolean;
    ok?: boolean;
    message?: string;
  } | null>(null);

  const activePreset =
    MOU_TEMPLATE_PRESETS.find((p) => p.id === selectedPresetId) || MOU_TEMPLATE_PRESETS[0];

  const handleSelectPreset = (preset: MOUTemplatePreset) => {
    setSelectedPresetId(preset.id);
    setRecipientAgency(preset.recipientAgency);
    setTargetLocationName(preset.targetFacility);
  };

  const formalLetterText = buildReadyToSignMOUText({
    documentTitle: activePreset.documentTitle,
    recipientAgency,
    targetLocationName,
    scopeBullets: activePreset.scopeBullets,
    jurisdictionMode,
    targetStates
  });

  const handleCopyLetter = () => {
    navigator.clipboard.writeText(formalLetterText);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDownloadSingleMOUPdf = () => {
    const doc = new jsPDF();
    renderMOUToJsPdfPage(
      doc,
      formalLetterText,
      portalContext,
      jurisdictionMode === "multistate_provisional"
        ? "Multi-State Provisional 501(c)(3) MOU"
        : "California Registered 501(c)(3) MOU",
      false
    );
    doc.save(activePreset.pdfFilename);
  };

  const handleDownloadAllMOUPacketPdf = () => {
    const doc = new jsPDF();
    MOU_TEMPLATE_PRESETS.forEach((preset, idx) => {
      const text = buildReadyToSignMOUText({
        documentTitle: preset.documentTitle,
        recipientAgency: preset.recipientAgency,
        targetLocationName: preset.targetFacility,
        scopeBullets: preset.scopeBullets,
        jurisdictionMode,
        targetStates
      });
      renderMOUToJsPdfPage(
        doc,
        text,
        portalContext,
        `Packet Agreement ${idx + 1} of ${MOU_TEMPLATE_PRESETS.length} • Multi-State Ready-to-Sign`,
        idx > 0
      );
    });
    doc.save("APWTH_Complete_MultiState_All_8_Agencies_ReadyToSign_MOU_Packet.pdf");
  };

  const handleDispatchToZapier = async (sendAllPacket: boolean) => {
    setZapierStatus({ loading: true });
    try {
      const user = auth.currentUser;
      if (!user) {
        setZapierStatus({
          loading: false,
          ok: false,
          message:
            "Please click Google Sign-In with your Executive Director account first to dispatch MOU packets to Zapier."
        });
        return;
      }
      const idToken = await user.getIdToken();

      const combinedBody = sendAllPacket
        ? MOU_TEMPLATE_PRESETS.map((preset) =>
            buildReadyToSignMOUText({
              documentTitle: preset.documentTitle,
              recipientAgency: preset.recipientAgency,
              targetLocationName: preset.targetFacility,
              scopeBullets: preset.scopeBullets,
              jurisdictionMode,
              targetStates
            })
          ).join("\n\n================================================================================\n\n")
        : formalLetterText;

      const res = await fetch("/api/webhooks/zapier-mou", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify({
          templateId: sendAllPacket ? "all_8_master_packet" : activePreset.id,
          templateTitle: sendAllPacket
            ? "Complete All-8 Agencies & Multi-State Ready-to-Sign MOU Packet"
            : activePreset.documentTitle,
          recipientAgency: sendAllPacket ? "All 8 Partner Agencies & Multi-State Hosts" : recipientAgency,
          targetLocation: targetLocationName,
          jurisdictionMode,
          targetStates,
          letterCount: sendAllPacket ? MOU_TEMPLATE_PRESETS.length : 1,
          letterBody: combinedBody
        })
      });

      const data = await res.json();
      setZapierStatus({
        loading: false,
        ok: Boolean(res.ok && data.success),
        message:
          data.message ||
          (res.ok ? "Dispatched to Zapier!" : "Unable to dispatch to Zapier.")
      });
    } catch (err: any) {
      setZapierStatus({
        loading: false,
        ok: false,
        message: err?.message || "Network error contacting Zapier server proxy."
      });
    }
  };

  return (
    <div className="bg-slate-900/95 border border-amber-500/40 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl">
      {/* Header & Master PDF / Zapier Actions */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-5 border-b border-slate-800 pb-5">
        <div className="space-y-2">
          <APWTHLogo size="sm" showSubtitle={false} />
          <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-semibold flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Ready-to-Sign Executive MOU PDF Suite</span>
            </span>
            <span className="text-slate-600">·</span>
            <span className="inline-flex items-center gap-1 text-cyan-300">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>Multi-State Provisional &amp; Zapier Connected</span>
            </span>
          </div>
          <h3 className="text-lg md:text-xl font-serif font-bold text-white">
            All 8 Agency &amp; Multi-State Ready-to-Sign MOU Request Letters (PDF + Zapier)
          </h3>
          <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
            Download individual ready-to-sign PDFs or the complete <strong>8-Agency Master MOU Packet PDF</strong> with dual signature blocks and a built-in{" "}
            <strong className="text-emerald-300">Multi-State Provisional 501(c)(3) Bridge Clause</strong>{" "}
            covering out-of-state expansion while state-specific foreign qualification is pending.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadAllMOUPacketPdf}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg transition cursor-pointer"
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Download ALL 8 Ready-to-Sign MOUs (PDF Packet)</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadSingleMOUPdf}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Selected MOU (PDF)</span>
          </button>

          <button
            type="button"
            onClick={() => handleDispatchToZapier(true)}
            disabled={zapierStatus?.loading}
            className="px-3.5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            <span>{zapierStatus?.loading ? "Sending to Zapier..." : "Send All 8 to Zapier"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLetter}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-amber-400" />
                <span>Copy Text</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Zapier Feedback Banner */}
      {zapierStatus && !zapierStatus.loading && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
            zapierStatus.ok
              ? "bg-emerald-950/70 border-emerald-500/40 text-emerald-200"
              : "bg-amber-950/70 border-amber-500/40 text-amber-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {zapierStatus.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{zapierStatus.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setZapierStatus(null)}
            className="text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Multi-State Legal Bridge Explanation Box */}
      <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/30 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono uppercase text-cyan-300 font-bold">
              Multi-State 501(c)(3) Interim Bridge (Before Out-of-State Foreign Qualification)
            </div>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              Your IRS 501(c)(3) status (<span className="font-mono text-amber-300">EIN 68-0639086 · UEI VD9SSKVWEF45</span>) is federal. Until foreign nonprofit registration is completed in another state, selecting <strong>Multi-State Provisional Mode</strong> inserts protective language allowing immediate remote/online classes and local-host co-sponsorship while holding off on in-state fundraising or permanent offices in that state.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setJurisdictionMode("multistate_provisional")}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                jurisdictionMode === "multistate_provisional"
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800"
              }`}
            >
              Multi-State Provisional MOU
            </button>
            <button
              type="button"
              onClick={() => setJurisdictionMode("california_direct")}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                jurisdictionMode === "california_direct"
                  ? "bg-amber-500 text-slate-950"
                  : "bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800"
              }`}
            >
              California Direct MOU
            </button>
          </div>
        </div>

        {jurisdictionMode === "multistate_provisional" && (
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              Target Multi-State Expansion Jurisdictions (Included in Clause 4):
            </label>
            <input
              type="text"
              value={targetStates}
              onChange={(e) => setTargetStates(e.target.value)}
              placeholder="E.g., Oregon (PDX), Mississippi, Texas, Nevada, Georgia..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-cyan-400 outline-none"
            />
          </div>
        )}
      </div>

      {/* 8 Ready-to-Sign Agency Template Selector */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-mono uppercase tracking-wider text-amber-300 font-bold flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-400" />
            <span>1. Choose Agency Ready-to-Sign MOU Template (8 Included)</span>
          </h4>
          <button
            type="button"
            onClick={() => handleDispatchToZapier(false)}
            disabled={zapierStatus?.loading}
            className="text-xs font-semibold text-orange-300 hover:text-orange-200 flex items-center gap-1 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Send Current Letter Only to Zapier</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {MOU_TEMPLATE_PRESETS.map((preset) => {
            const isSelected = preset.id === selectedPresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`text-left p-3 rounded-xl border text-xs transition cursor-pointer ${
                  isSelected
                    ? "bg-amber-500/20 border-amber-400 text-amber-200 font-bold"
                    : "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div className="truncate">{preset.shortLabel}</div>
                <div className="text-[10px] font-normal text-slate-400 truncate mt-0.5">
                  Ready-to-Sign PDF
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Customizer & Live Ready-to-Sign Preview */}
      <div className="space-y-3 pt-2 border-t border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              Recipient Department / Partner Agency:
            </label>
            <input
              type="text"
              value={recipientAgency}
              onChange={(e) => setRecipientAgency(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              Target Facilities / Corridors (Pending MOU / TBA):
            </label>
            <input
              type="text"
              value={targetLocationName}
              onChange={(e) => setTargetLocationName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
            />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200 whitespace-pre-line leading-relaxed max-h-96 overflow-y-auto shadow-inner">
          {formalLetterText}
        </div>
      </div>

      {/* Pending / TBA Sites & Multi-State Status Cards */}
      <div className="space-y-3 pt-2 border-t border-slate-800">
        <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>2. Regional &amp; Multi-State Compliance Status (Pending MOU / TBA)</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {INITIAL_MOU_SITES.map((site) => (
            <div
              key={site.id}
              className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                  <span className="text-amber-300 font-bold">{site.currentStatus}</span>
                  <span className="text-slate-400 truncate">{site.jurisdiction}</span>
                </div>
                <h5 className="text-sm font-bold text-white leading-snug">{site.siteName}</h5>
                <p className="text-[11px] text-cyan-300 font-mono">Partner: {site.agencyPartner}</p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-800/80 text-[11px] text-slate-300">
                <div>
                  <strong className="text-slate-400">Format:</strong> {site.formatStatus}
                </div>
                <div>
                  <strong className="text-slate-400">Facilitator:</strong> {site.facilitatorStatus}
                </div>
                <p className="text-[10px] text-amber-200/90 italic pt-1">
                  &ldquo;{site.milestoneNote}&rdquo;
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
