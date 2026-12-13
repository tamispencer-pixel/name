import React, { useState, useEffect } from "react";
import {
  Video,
  Clock,
  ShieldCheck,
  Lock,
  CheckCircle2,
  FileCheck,
  Calendar,
  ExternalLink,
  Copy,
  Check,
  GraduationCap,
  ClipboardList,
  Mail,
  X,
} from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, OperationType, handleFirestoreError } from "../lib/firebase";
import { inspectContentSafety } from "../lib/safetyThreatGuard";
import {
  SCHEDULED_LIVE_CLASSES,
  GOOGLE_CLASSROOM_CODES,
  TUESDAY_MEET_URL,
  ZOOM_JOIN_URL,
  ZOOM_DOWNLOAD_URL,
  ZOOM_MEETING_CHANNELS,
  PUBLIC_ENROLLMENT_FORM_URL,
  OFFICIAL_INTAKE_EMAIL,
} from "../data/classMeetingData";
import { isSuperAdmin } from "../lib/authRoles";
import { APWTHLogo } from "./APWTHLogo";
import { PrivateAccessGate } from "./PrivateAccessGate";

interface ClassMeetingPortalProps {
  currentUser: any;
  onRequireAuth: () => void;
}

export function ClassMeetingPortal({
  currentUser,
  onRequireAuth,
}: ClassMeetingPortalProps) {
  const [activeTab, setActiveTab] = useState<"online_referrals" | "approval_gate">(
    "online_referrals"
  );
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [isEnrollmentModalOpen, setIsEnrollmentModalOpen] = useState(false);
  const [isSubmittingEnrollment, setIsSubmittingEnrollment] = useState(false);
  const [enrollmentSuccessRef, setEnrollmentSuccessRef] = useState<string | null>(null);
  const [enrollmentError, setEnrollmentError] = useState<string | null>(null);
  const [enrollForm, setEnrollForm] = useState({
    applicantName: "",
    preferredNickname: "",
    age: "16",
    contactPhone: "",
    cohortSelection: "Tuesday 6:00 PM PST Youth Circle (Zoom & Meet)",
    lifeStage: "Teen (Ages 14–17)",
    notes: "",
  });

  useEffect(() => {
    const handleOpenEnrollment = () => {
      setActiveTab("online_referrals");
      setIsEnrollmentModalOpen(true);
    };
    window.addEventListener("open-public-enrollment", handleOpenEnrollment);
    return () => window.removeEventListener("open-public-enrollment", handleOpenEnrollment);
  }, []);

  const handleSubmitPublicEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrollmentError(null);
    if (!enrollForm.applicantName.trim()) {
      setEnrollmentError("Please enter your name or preferred participant name.");
      return;
    }

    const safety = inspectContentSafety(
      `${enrollForm.applicantName} ${enrollForm.preferredNickname} ${enrollForm.notes}`,
      "public_enrollment_form"
    );
    if (!safety.safe) {
      setEnrollmentError("Submission blocked by Youth Safety & Compliance Shield.");
      return;
    }

    setIsSubmittingEnrollment(true);
    const refCode = `APWTH-ENR-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      await addDoc(collection(db, "public_intakes"), {
        intakeRefId: refCode,
        applicantName: enrollForm.applicantName.trim().slice(0, 100),
        preferredNickname: enrollForm.preferredNickname.trim().slice(0, 60),
        age: (enrollForm.age || "16").toString().slice(0, 12),
        contactPhone: enrollForm.contactPhone.trim().slice(0, 30),
        hubSite: enrollForm.cohortSelection.slice(0, 150),
        isPregnantOrTeenMom: false,
        housingStatus: "community_enrollment",
        emergencyRequested: false,
        notes: `${enrollForm.lifeStage} | ${enrollForm.notes.trim() || "Public Online Enrollment"}`.slice(0, 1000),
        status: "pending",
        submittedAt: serverTimestamp(),
        userId: currentUser?.uid || "public-enrollment",
      });
      setEnrollmentSuccessRef(refCode);
      setEnrollForm({
        applicantName: "",
        preferredNickname: "",
        age: "16",
        contactPhone: "",
        cohortSelection: "Tuesday 6:00 PM PST Youth Circle (Zoom & Meet)",
        lifeStage: "Teen (Ages 14–17)",
        notes: "",
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, "public_intakes");
      } catch {
        setEnrollmentError(`Could not submit right now. Please email ${OFFICIAL_INTAKE_EMAIL} directly.`);
      }
    } finally {
      setIsSubmittingEnrollment(false);
    }
  };

  const isSuper = isSuperAdmin(currentUser);

  // Confidential two-tier referral dossiers — populated ONLY for verified Executive Director session
  const [registrations, setRegistrations] = useState<
    Array<{
      id: string;
      studentName: string;
      studentAge: number;
      parentName: string;
      programRequested: string;
      counselorStatus: string;
      parentSigned: boolean;
      directorApproved: boolean;
      approvedAt?: string;
      notes?: string;
    }>
  >(() =>
    isSuper
      ? [
          {
            id: "REF-2026-8801",
            studentName: "Protected Referral #8801",
            studentAge: 14,
            parentName: "Verified Parent / Guardian on File",
            programRequested: "DCFS / Prop 36 Counselor Referral Coordination",
            counselorStatus: "Assigned County Counselor Referral Verified",
            parentSigned: true,
            directorApproved: true,
            approvedAt: "2026-10-02T09:00:00Z",
            notes:
              "Referral documentation verified by Executive Director. Online session access active.",
          },
          {
            id: "REF-2026-8802",
            studentName: "Protected Referral #8802",
            studentAge: 16,
            parentName: "Verified Parent / Guardian on File",
            programRequested:
              "Expectant & Parenting Teen Counselor Referral (By Appointment)",
            counselorStatus: "Pending Assigned Case Counselor / Volunteer Match (TBA)",
            parentSigned: true,
            directorApproved: false,
            notes:
              "Awaiting Executive Director sign-off and assigned counselor appointment.",
          },
        ]
      : []
  );

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleDirectorApprove = (regId: string) => {
    if (!isSuper) {
      setStatusBanner(
        "Notice: Only the verified Executive Director may approve program referrals."
      );
      setTimeout(() => setStatusBanner(null), 4000);
      return;
    }
    setRegistrations((prev) =>
      prev.map((r) =>
        r.id === regId
          ? { ...r, directorApproved: true, approvedAt: new Date().toISOString() }
          : r
      )
    );
    setStatusBanner(`Referral ${regId} approved by Executive Director.`);
    setTimeout(() => setStatusBanner(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Brand & Compliance Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border-2 border-amber-500/30 p-6 md:p-8 shadow-2xl">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <APWTHLogo size="sm" showSubtitle={false} />

            <h2 className="text-2xl md:text-3xl font-serif font-bold text-slate-100 tracking-tight">
              Online Sessions, Google Classroom &amp; Public Enrollment
            </h2>

            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed font-light">
              Join our live <strong className="text-sky-300 font-semibold">Zoom Sanctuary</strong> and{" "}
              <strong className="text-amber-300 font-semibold">Tuesday 6:00 PM PST Google Meet</strong> circles, enroll via our official public registration form, or join any of our 6 accredited{" "}
              <strong className="text-emerald-300 font-semibold">Google Classroom</strong> learning cohorts. Private Zoom passcodes and host details are never posted publicly and are delivered solely to verified registrants via{" "}
              <strong className="text-amber-200">{OFFICIAL_INTAKE_EMAIL}</strong>.
            </p>
          </div>

          <div className="bg-slate-950/90 p-4 rounded-2xl border border-slate-800 text-xs shrink-0 w-full lg:w-80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-mono uppercase text-[10px]">
                Live Sessions:
              </span>
              <span className="font-mono text-amber-400 font-bold">
                Tuesdays · 6:00 PM PST
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-mono uppercase text-[10px]">
                Public Intake Email:
              </span>
              <a
                href={`mailto:${OFFICIAL_INTAKE_EMAIL}`}
                className="font-mono text-emerald-400 font-bold hover:underline"
              >
                {OFFICIAL_INTAKE_EMAIL}
              </a>
            </div>
            <div className="pt-1 flex flex-col gap-2">
              <a
                href={ZOOM_JOIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition"
              >
                <Video className="w-4 h-4" />
                <span>Join via Zoom Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={TUESDAY_MEET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition"
              >
                <Video className="w-4 h-4" />
                <span>Join Tuesday 6 PM PST Google Meet</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setEnrollmentSuccessRef(null);
                  setEnrollmentError(null);
                  setIsEnrollmentModalOpen(true);
                }}
                className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Open Public Enrollment Form</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab("online_referrals")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeTab === "online_referrals"
                ? "bg-amber-500 text-slate-950 font-bold shadow-lg"
                : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Zoom, Tuesday 6 PM Meet, Classrooms &amp; Enrollment</span>
          </button>

          <button
            onClick={() => setActiveTab("approval_gate")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeTab === "approval_gate"
                ? "bg-amber-500 text-slate-950 font-bold shadow-lg"
                : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Lock className="w-4 h-4 text-rose-400" />
            <span>Executive Director Approval Gate (Private)</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="p-3.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-bold flex items-center justify-between">
          <span>{statusBanner}</span>
          <button onClick={() => setStatusBanner(null)} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: PUBLIC ZOOM, GOOGLE CLASSROOM CODES, MEET & SCHEDULE */}
      {activeTab === "online_referrals" && (
        <div className="space-y-6">
          {/* Zoom Protected Video Sanctuary Hub */}
          <div className="bg-slate-900/90 border border-sky-500/30 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <Video className="w-5 h-5 text-sky-400" />
                  <span>Zoom Youth &amp; Mentorship Video Sanctuary</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Waiting-room protected Zoom links for enrolled youth, parents, and counselor-referred participants. To keep private details safe, verified Meeting IDs are emailed exclusively after enrollment.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={ZOOM_JOIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition"
                >
                  <Video className="w-4 h-4" />
                  <span>Join Zoom Meeting</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={ZOOM_DOWNLOAD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition"
                >
                  <span>Download Zoom App</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ZOOM_MEETING_CHANNELS.map((room) => (
                <div
                  key={room.id}
                  className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="text-xs font-mono text-sky-300 font-semibold">
                      {room.schedule}
                    </div>
                    <h4 className="text-sm font-bold text-slate-100">{room.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{room.accessPolicy}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
                    <a
                      href={room.joinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-300 hover:text-sky-200 font-semibold underline inline-flex items-center gap-1"
                    >
                      <span>Open Zoom Join Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={`mailto:${OFFICIAL_INTAKE_EMAIL}?subject=Zoom%20Meeting%20Passcode%20Verification`}
                      className="text-amber-300 hover:text-amber-200 font-mono text-[11px] hover:underline"
                    >
                      Request Passcode via {OFFICIAL_INTAKE_EMAIL}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6 Official Google Classroom Cohorts */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-emerald-400" />
                  <span>Official Google Classroom Class Codes (6 Active Cohorts)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Copy any class code below or open Google Classroom directly. Questions? Email{" "}
                  <a
                    href={`mailto:${OFFICIAL_INTAKE_EMAIL}`}
                    className="text-amber-300 hover:underline font-mono"
                  >
                    {OFFICIAL_INTAKE_EMAIL}
                  </a>
                  .
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEnrollmentSuccessRef(null);
                  setEnrollmentError(null);
                  setIsEnrollmentModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Submit Enrollment Form</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {GOOGLE_CLASSROOM_CODES.map((cls) => (
                <div
                  key={cls.code}
                  className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 hover:border-amber-500/40 transition flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/40 font-mono text-xs font-bold text-amber-300 tracking-wider">
                        Code: {cls.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(cls.code)}
                        className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-300 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedCode === cls.code ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-300">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <h4 className="text-sm font-bold text-slate-100 leading-snug">
                      {cls.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{cls.focus}</p>
                  </div>

                  <a
                    href={cls.joinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 rounded-xl bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-amber-300 border border-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <span>Open Classroom</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Live Session & Referral Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SCHEDULED_LIVE_CLASSES.map((cls) => (
              <div
                key={cls.id}
                className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 flex flex-col justify-between space-y-5 shadow-xl"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {cls.dayOfWeek}
                    </span>
                    <span className="text-[11px] font-mono text-emerald-300 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-700/50">
                      Ages {cls.minAge}–{cls.maxAge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-100 font-serif leading-snug">
                    {cls.title}
                  </h3>

                  <p className="text-xs text-slate-300 font-light leading-relaxed">
                    {cls.description}
                  </p>

                  <div className="p-3.5 bg-slate-950/90 rounded-2xl border border-slate-800/80 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>
                        <strong>Schedule:</strong> {cls.timeSlot}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <Video className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>
                        <strong>Format:</strong> {cls.locationMode}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                      <strong>Instructor / Facilitator:</strong> {cls.leadInstructor}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-semibold">
                      Session &amp; Referral Highlights:
                    </span>
                    <ul className="space-y-1">
                      {cls.agendaItems.map((item, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-slate-300 flex items-start gap-2"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-amber-300">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-400" />
                    <span>{OFFICIAL_INTAKE_EMAIL}</span>
                  </span>
                  <div className="flex items-center gap-3">
                    <a
                      href={cls.zoomFallbackUrl || ZOOM_JOIN_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-400 hover:text-sky-300 underline flex items-center gap-1"
                    >
                      <span>Zoom</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {cls.meetingLinkUrl === PUBLIC_ENROLLMENT_FORM_URL ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEnrollmentSuccessRef(null);
                          setEnrollmentError(null);
                          setIsEnrollmentModalOpen(true);
                        }}
                        className="text-emerald-400 hover:text-emerald-300 underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Enrollment Form</span>
                      </button>
                    ) : (
                      <a
                        href={cls.meetingLinkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-400 hover:text-emerald-300 underline flex items-center gap-1"
                      >
                        <span>Google Meet</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CONFIDENTIAL TWO-TIER EXECUTIVE DIRECTOR APPROVAL GATE */}
      {activeTab === "approval_gate" && (
        <PrivateAccessGate
          currentUser={currentUser}
          onRequireAuth={onRequireAuth}
          onReturnPublic={() => setActiveTab("online_referrals")}
          sectionTitle="Confidential Participant Referral & Approval Gate"
          sectionDescription="Individual participant referral dossiers, guardianship confirmations, and case notes are strictly locked to the verified Founder & Executive Director account."
        >
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 md:p-8 space-y-6 shadow-xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-400" />
                  <h3 className="text-xl font-bold text-slate-100 font-serif">
                    Two-Tier Parent, Counselor &amp; Executive Director Approval Gate
                  </h3>
                </div>
                <p className="text-xs text-slate-300 max-w-2xl">
                  &ldquo;Nothing is confirmed until a parent, legal guardian, or assigned case counselor submits verified referral documentation, AND it receives final signed authorization from the Executive Director.&rdquo;
                </p>
              </div>

              <div className="px-4 py-2 bg-amber-950/50 border border-amber-500/40 rounded-xl text-xs text-amber-300 font-mono">
                Sign-Off Authority: Founder &amp; Executive Director
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-sky-950/30 border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold text-sky-200 flex items-center gap-2">
                  <Video className="w-4 h-4 text-sky-400" />
                  <span>Private Zoom Host &amp; Waiting-Room Controls (Executive Director Only)</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Launch authenticated Zoom host sessions or manage private waiting-room participant admissions. Public visitors never see private host links or room passcodes.
                </p>
              </div>
              <a
                href="https://zoom.us/meeting"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 shrink-0 transition"
              >
                <span>Open Zoom Host Console</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="space-y-3">
              {registrations.map((reg) => (
                <div
                  key={reg.id}
                  className="p-5 bg-slate-950 rounded-2xl border border-slate-800 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-amber-400 font-bold">
                        {reg.id}
                      </span>
                      <span className="text-sm font-bold text-slate-100">
                        {reg.studentName} (Age {reg.studentAge})
                      </span>
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] font-mono">
                        Guardian: {reg.parentName}
                      </span>
                    </div>

                    <div className="text-xs text-cyan-300 font-semibold">
                      Referral Track: {reg.programRequested}
                    </div>
                    <div className="text-[11px] text-emerald-300 font-mono">
                      Facilitator Status: {reg.counselorStatus}
                    </div>

                    {reg.notes && (
                      <div className="text-[11px] text-slate-400 italic">
                        Note: {reg.notes}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="px-3 py-1.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-1.5">
                      <FileCheck className="w-3.5 h-3.5" />
                      <span>Tier 1: Parent / Counselor Signed</span>
                    </div>

                    {reg.directorApproved ? (
                      <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 text-xs font-bold flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-amber-400" />
                        <span>Tier 2: Approved by Executive Director</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleDirectorApprove(reg.id)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition shadow-md cursor-pointer"
                      >
                        Approve Now
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </PrivateAccessGate>
      )}

      {/* IN-APP PUBLIC ENROLLMENT & REFERRAL MODAL (Replaces broken forms.gle dynamic link) */}
      {isEnrollmentModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsEnrollmentModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-serif font-bold text-white">
                  Public Online Enrollment &amp; Session Request
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Submit confidentially to join Zoom, Tuesday 6:00 PM PST Google Meet, or Google Classroom cohorts. All responses are strictly private to the Executive Director.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEnrollmentModalOpen(false)}
                aria-label="Close enrollment modal"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {enrollmentSuccessRef ? (
              <div className="p-5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-3 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-emerald-200">
                  Enrollment Submitted Safely
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Reference ID: <strong className="font-mono text-amber-300">{enrollmentSuccessRef}</strong>. Private Zoom passcodes and session confirmations are coordinated strictly via{" "}
                  <a href={`mailto:${OFFICIAL_INTAKE_EMAIL}`} className="text-amber-300 underline">
                    {OFFICIAL_INTAKE_EMAIL}
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => setIsEnrollmentModalOpen(false)}
                  className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitPublicEnrollment} className="space-y-4">
                {enrollmentError && (
                  <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
                    {enrollmentError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={enrollForm.applicantName}
                      onChange={(e) => setEnrollForm({ ...enrollForm, applicantName: e.target.value })}
                      placeholder="Participant or guardian name"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:border-amber-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Preferred Name
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={enrollForm.preferredNickname}
                      onChange={(e) => setEnrollForm({ ...enrollForm, preferredNickname: e.target.value })}
                      placeholder="Optional"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:border-amber-400 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Age / Stage *
                    </label>
                    <select
                      value={enrollForm.lifeStage}
                      onChange={(e) => setEnrollForm({ ...enrollForm, lifeStage: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:border-amber-400 outline-none"
                    >
                      <option value="Early Youth (Ages 10–13)">Early Youth (Ages 10–13)</option>
                      <option value="Teen (Ages 14–17)">Teen (Ages 14–17)</option>
                      <option value="Young Adult (Ages 18–24)">Young Adult (Ages 18–24)</option>
                      <option value="Parent / Guardian / Counselor">Parent / Guardian / Counselor</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Phone or Callback Number
                    </label>
                    <input
                      type="text"
                      maxLength={30}
                      value={enrollForm.contactPhone}
                      onChange={(e) => setEnrollForm({ ...enrollForm, contactPhone: e.target.value })}
                      placeholder="(555) 000-0000"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:border-amber-400 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Program / Cohort Selection
                  </label>
                  <select
                    value={enrollForm.cohortSelection}
                    onChange={(e) => setEnrollForm({ ...enrollForm, cohortSelection: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:border-amber-400 outline-none"
                  >
                    <option value="Tuesday 6:00 PM PST Youth Circle (Zoom & Meet)">
                      Tuesday 6:00 PM PST Youth Circle (Zoom &amp; Meet)
                    </option>
                    <option value="Google Classroom — Orientation (wpib6oan)">
                      Google Classroom — Orientation (wpib6oan)
                    </option>
                    <option value="Google Classroom — Plan B Life Skills (fbro7cr3)">
                      Google Classroom — Plan B Life Skills (fbro7cr3)
                    </option>
                    <option value="Google Classroom — Teen Talk & Voices (3caihxo7)">
                      Google Classroom — Teen Talk &amp; Voices (3caihxo7)
                    </option>
                    <option value="Counselor / DCFS / Prop 36 Referral">
                      Counselor / DCFS / Prop 36 Referral (By Appointment)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Goals or Referral Notes
                  </label>
                  <textarea
                    rows={3}
                    maxLength={800}
                    value={enrollForm.notes}
                    onChange={(e) => setEnrollForm({ ...enrollForm, notes: e.target.value })}
                    placeholder="Share preferred Zoom or Google Classroom questions, or counselor referral notes..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:border-amber-400 outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800">
                  <a
                    href={`mailto:${OFFICIAL_INTAKE_EMAIL}?subject=Public%20Enrollment%20Inquiry`}
                    className="text-xs text-amber-300 hover:underline font-mono"
                  >
                    Or email {OFFICIAL_INTAKE_EMAIL}
                  </a>
                  <button
                    type="submit"
                    disabled={isSubmittingEnrollment}
                    className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    {isSubmittingEnrollment ? "Submitting..." : "Submit Enrollment"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
