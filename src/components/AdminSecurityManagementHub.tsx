import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Key,
  Users,
  FileSpreadsheet,
  Clock,
  Send,
  AlertTriangle,
  Lock,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Download,
  Database,
  Mail,
  FileText,
  Eye,
  Sliders,
  Sparkles,
  Server,
  Zap,
  Info,
  Building
} from "lucide-react";
import { isSuperAdmin, getUserRole, isStaffMember, UserRole } from "../lib/authRoles";
import { db, OperationType, handleFirestoreError } from "../lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { CommunityInquiry } from "../types";
import { APWTHLogo } from "./APWTHLogo";
import { OfficialMOURegistryPanel } from "./OfficialMOURegistryPanel";
import { PrivateAccessGate } from "./PrivateAccessGate";

interface AdminSecurityManagementHubProps {
  currentUser: any;
  onRequireAuth: () => void;
}

export function AdminSecurityManagementHub({
  currentUser,
  onRequireAuth
}: AdminSecurityManagementHubProps) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "mou_compliance" | "ip_notary" | "locks" | "intakes" | "incidents" | "roles" | "zapier" | "scheduler" | "apis_connections"
  >("overview");
  const [inquiries, setInquiries] = useState<CommunityInquiry[]>([]);
  const [threatIncidents, setThreatIncidents] = useState<any[]>([]);
  const [isLoadingInquiries, setIsLoadingInquiries] = useState(false);
  const [zapierTestStatus, setZapierTestStatus] = useState<{ loading: boolean; result?: any; error?: string } | null>(null);
  const [schedulerTestStatus, setSchedulerTestStatus] = useState<{ loading: boolean; result?: any; error?: string } | null>(null);
  const [showExportWarning, setShowExportWarning] = useState(false);
  const [antiCopyTestText, setAntiCopyTestText] = useState("");
  const [lockdownStatusInfo, setLockdownStatusInfo] = useState<any>(null);
  const [integrationsStatusInfo, setIntegrationsStatusInfo] = useState<any>(null);

  const isSuper = isSuperAdmin(currentUser);
  const userRole = getUserRole(currentUser);
  const isStaff = isStaffMember(currentUser);

  useEffect(() => {
    if (!isSuper) return;
    fetch("/api/security/status")
      .then((res) => res.json())
      .then((data) => setLockdownStatusInfo(data))
      .catch((err) => console.log("Security status fetch error:", err));

    (async () => {
      try {
        const idToken =
          currentUser && typeof currentUser.getIdToken === "function"
            ? await currentUser.getIdToken()
            : "";
        if (!idToken) return;
        const res = await fetch("/api/security/incidents", {
          headers: { Authorization: `Bearer ${idToken}` }
        });
        const data = await res.json();
        if (Array.isArray(data.incidents)) setThreatIncidents(data.incidents);
      } catch {
        // Ignore transient error
      }
    })();

    fetch("/api/integrations/status")
      .then((res) => res.json())
      .then((data) => setIntegrationsStatusInfo(data))
      .catch(() => {});
  }, [isSuper, currentUser]);

  // Load confidential inquiries strictly when verified superAdmin
  useEffect(() => {
    if (isSuper) {
      loadInquiries();
    } else {
      setInquiries([]);
    }
  }, [currentUser, isSuper]);

  const loadInquiries = async () => {
    if (!isSuper) return;
    setIsLoadingInquiries(true);
    try {
      const snap = await getDocs(collection(db, "community_inquiries"));
      const list: CommunityInquiry[] = [];
      snap.forEach((d) => list.push(d.data() as CommunityInquiry));
      setInquiries(list);
    } catch (e: any) {
      try {
        handleFirestoreError(e, OperationType.LIST, "community_inquiries");
      } catch (structuredErr) {
        console.warn("Unable to load community_inquiries:", structuredErr);
      }
    } finally {
      setIsLoadingInquiries(false);
    }
  };

  const handleTestZapierProxy = async () => {
    setZapierTestStatus({ loading: true });
    try {
      // Send synthetic fake data
      const fakeInquiry = {
        id: `test-${Date.now()}`,
        category: "childcare",
        programName: "SYNTHETIC TEST INQUIRY",
        applicantName: "Test Jane Doe",
        contactEmail: "test-eval@apwth.org",
        contactPhone: "(555) 019-2831",
        childAge: "16",
        subsidyNeeded: true,
        specialRequests: "Automated security integration verification test with fake data.",
        status: "pending",
        submittedAt: new Date().toISOString(),
        userId: "test-actor"
      };

      const res = await fetch("/api/webhooks/zapier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fakeInquiry)
      });
      const data = await res.json();
      setZapierTestStatus({ loading: false, result: data });
    } catch (err: any) {
      setZapierTestStatus({ loading: false, error: err.message || "Failed to reach server proxy." });
    }
  };

  const handleTestSchedulerReport = async () => {
    setSchedulerTestStatus({ loading: true });
    try {
      const idToken =
        currentUser && typeof currentUser.getIdToken === "function"
          ? await currentUser.getIdToken()
          : "";
      const res = await fetch("/api/reports/daily-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {})
        }
      });
      const data = await res.json();
      setSchedulerTestStatus({ loading: false, result: data });
    } catch (err: any) {
      setSchedulerTestStatus({ loading: false, error: err.message || "Failed to trigger report endpoint." });
    }
  };

  const handleExecuteExport = () => {
    setShowExportWarning(false);
    
    // Generate sanitized CSV
    const rows = [
      ["Inquiry ID", "Program Name", "Category", "Applicant Name", "Contact Email", "Contact Phone", "Child Age", "Subsidy Needed", "Submitted At", "Status"]
    ];

    inquiries.forEach((item) => {
      rows.push([
        item.id,
        `"${item.programName.replace(/"/g, '""')}"`,
        item.category,
        `"${item.applicantName.replace(/"/g, '""')}"`,
        item.contactEmail,
        item.contactPhone,
        item.childAge,
        item.subsidyNeeded ? "Yes" : "No",
        item.submittedAt,
        item.status
      ]);
    });

    const csvContent = "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `APWTH_Confidential_Intakes_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <PrivateAccessGate
      currentUser={currentUser}
      onRequireAuth={onRequireAuth}
      sectionTitle="Restricted Executive Director Governance & Confidentiality Portal"
      sectionDescription="Administrative compliance controls, participant inquiries, notarized intellectual property documentation, and threat incident logs are strictly restricted to the verified Executive Director account."
    >
      <div className="space-y-6">
        {/* Header Banner */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <ShieldAlert className="w-48 h-48 text-amber-400" />
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start sm:items-center gap-4">
            <APWTHLogo size="md" showText={false} />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                  Multi-State 501(c)(3) Governance • Private & Confidential
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                  Executive Director Oversight
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-serif font-bold text-white">
                APWTH Admin Governance, Legal Compliance & HHS MOU Portal
              </h2>
              <p className="text-xs md:text-sm text-slate-300 max-w-2xl font-light mt-0.5">
                Official HHS / Public Library / Regional Parks MOU Request Letter Generator, Pending/TBA Multi-State Site Compliance Registry, Role-Based Access Controls, and Privacy Auditing.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!currentUser ? (
              <button
                onClick={onRequireAuth}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
              >
                <Key className="w-4 h-4" />
                <span>Staff Sign-In</span>
              </button>
            ) : (
              <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-right">
                <div className="text-[10px] text-slate-400 font-mono">Authenticated User</div>
                <div className="text-xs text-amber-300 font-semibold truncate max-w-[200px]">
                  {currentUser.email}
                </div>
                <div className="flex items-center justify-end gap-1 mt-0.5">
                  <span className={`text-[10px] font-mono font-bold uppercase px-1.5 py-0.2 rounded ${
                    isSuper ? "bg-amber-950 text-amber-400 border border-amber-800" : "bg-slate-800 text-slate-300"
                  }`}>
                    {userRole}
                  </span>
                  {isSuper && (
                    <span className="text-[10px] text-emerald-400 font-mono">Verified SuperAdmin</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800/80 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "overview" ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            Governance & MOU Overview
          </button>
          <button
            onClick={() => setActiveTab("mou_compliance")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "mou_compliance" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "text-emerald-400 hover:bg-slate-800"
            }`}
          >
            📜 HHS & Library MOU Letter / TBA Sites
          </button>
          <button
            onClick={() => setActiveTab("locks")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "locks" ? "bg-rose-500/20 text-rose-300 border border-rose-500/40" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            Search & Copy Locks
          </button>
          <button
            onClick={() => setActiveTab("intakes")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "intakes" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            Intake Review ({inquiries.length})
          </button>
          <button
            onClick={() => setActiveTab("ip_notary")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "ip_notary" ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "text-amber-300/80 hover:bg-slate-800"
            }`}
          >
            Notarized IP &amp; Registry IDs
          </button>
          <button
            onClick={() => setActiveTab("incidents")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "incidents" ? "bg-rose-500/20 text-rose-300 border border-rose-500/40" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            Safety Incidents ({threatIncidents.length})
          </button>
          <button
            onClick={() => setActiveTab("roles")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "roles" ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            Role Hierarchy
          </button>
          <button
            onClick={() => setActiveTab("zapier")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "zapier" ? "bg-orange-500/20 text-orange-300 border border-orange-500/40" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            Zapier Server Proxy
          </button>
          <button
            onClick={() => setActiveTab("scheduler")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "scheduler" ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            Daily 6 PM Scheduler
          </button>
          <button
            onClick={() => setActiveTab("apis_connections")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "apis_connections" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "text-emerald-400 hover:bg-slate-800"
            }`}
          >
            APIs &amp; Signing Readiness
          </button>
        </div>
      </div>

      {/* TAB: SEARCH & ANTI-COPY LOCKS */}
      {activeTab === "locks" && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-rose-400" />
                <h3 className="text-lg font-bold text-white">Search Engine Lockdown & Anti-Copy Guard</h3>
              </div>
              <p className="text-xs text-slate-400 font-light mt-0.5">
                All platform pages, APIs, and curriculum assets are de-indexed from Google Search and shielded from copying or scraping.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-mono font-bold rounded-xl flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>All Shields Active</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Box 1: Google Search Blocking */}
            <div className="p-5 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-amber-400 uppercase">
                  1. Google Search & Web Indexing
                </span>
                <span className="text-[10px] font-mono bg-rose-950 text-rose-300 px-2 py-0.5 rounded border border-rose-800">
                  BLOCKED / DE-INDEXED
                </span>
              </div>
              <p className="text-xs text-slate-300 font-light leading-relaxed">
                Search engine crawlers (Googlebot, Bingbot, Applebot) are blocked from discovering, indexing, caching, or archiving any part of this application.
              </p>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1.5 font-mono text-[11px]">
                <div className="text-slate-400"><strong>Robots Directive:</strong> <code className="text-amber-300">/robots.txt (Disallow: /)</code></div>
                <div className="text-slate-400"><strong>HTML Meta Tags:</strong> <code className="text-emerald-300">noindex, nofollow, noarchive, nosnippet</code></div>
                <div className="text-slate-400"><strong>HTTP Header:</strong> <code className="text-cyan-300">X-Robots-Tag: noindex, nofollow</code></div>
                <div className="text-slate-400"><strong>Cache Control:</strong> <code className="text-purple-300">no-store, no-cache, must-revalidate</code></div>
              </div>
            </div>

            {/* Box 2: Anti-Copy & Anti-Paste Guard */}
            <div className="p-5 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-amber-400 uppercase">
                  2. Anti-Copy & Scraping Shield
                </span>
                <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                  ENFORCED
                </span>
              </div>
              <p className="text-xs text-slate-300 font-light leading-relaxed">
                Prevents unauthorized visitors from copying or stealing curriculum, redemptive stories, or student records.
              </p>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1.5 font-mono text-[11px]">
                <div className="text-slate-400"><strong>Right-Click Menu:</strong> <span className="text-rose-400 font-semibold">Disabled (Blocked globally)</span></div>
                <div className="text-slate-400"><strong>Copy / Cut (Ctrl+C):</strong> <span className="text-rose-400 font-semibold">Intercepted & Blocked</span></div>
                <div className="text-slate-400"><strong>View Source (Ctrl+U):</strong> <span className="text-rose-400 font-semibold">Blocked</span></div>
                <div className="text-slate-400"><strong>Print Shield (Ctrl+P):</strong> <span className="text-rose-400 font-semibold">Page blanks out</span></div>
              </div>
            </div>
          </div>

          {/* Live Protection Testing Sandbox */}
          <div className="p-5 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-4">
            <h4 className="text-xs font-bold text-white uppercase font-mono flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Live Anti-Copy Protection Sandbox</span>
            </h4>
            <p className="text-xs text-slate-400 font-light">
              Try highlighting the protected text below or right-clicking anywhere in this interface to see the security alert in real-time.
            </p>

            <div className="p-4 bg-slate-900/90 border border-amber-500/40 rounded-xl space-y-2">
              <div className="text-xs font-serif font-bold text-amber-300">
                APWTH Protected Youth Curriculum Sample:
              </div>
              <div className="text-xs text-slate-300 select-none">
                "Second Chances Academy: Teen Talk, Expressions & Voices empowers young people with love, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control. Through accountability, guided mentorship, and unwavering community support, every young person possesses the inherent dignity to lead, rebuild, and thrive."
              </div>
              <div className="text-[10px] font-mono text-slate-500 pt-1">
                (Attempting right-click or copy on this paragraph triggers the Security Toast Guard.)
              </div>
            </div>

            {lockdownStatusInfo && (
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono">
                <span className="text-emerald-400 font-bold">Backend Security Status:</span>
                <pre className="text-slate-300 text-[11px] mt-1 overflow-x-auto">
                  {JSON.stringify(lockdownStatusInfo, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: HHS & LIBRARY MOU LETTER / PENDING TBA SITES */}
      {activeTab === "mou_compliance" && (
        <OfficialMOURegistryPanel portalContext="Admin Governance Portal" />
      )}

      {/* TAB: APIS, TOKENS & SIGNING READINESS */}
      {activeTab === "apis_connections" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-emerald-500/30 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Server className="w-5 h-5 text-emerald-400" />
                  <span>Executive API, Zapier &amp; Multi-State MOU Signing Readiness</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Download all 8 Ready-to-Sign Agency &amp; Multi-State Provisional MOU PDFs below, or dispatch them directly to your Zapier workflow.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-mono font-bold border flex items-center gap-1.5 ${
                    integrationsStatusInfo?.services?.zapierWebhook?.connected
                      ? "bg-emerald-950/80 border-emerald-700 text-emerald-300"
                      : "bg-orange-950/80 border-orange-700 text-orange-300"
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>
                    {integrationsStatusInfo?.services?.zapierWebhook?.connected
                      ? "Zapier Connected"
                      : "Zapier Secret Pending"}
                  </span>
                </span>
              </div>
            </div>

            {/* Zapier Connection Banner */}
            <div className="p-4 rounded-xl bg-slate-950 border border-orange-500/40 space-y-2 text-xs">
              <div className="font-mono text-orange-300 font-bold uppercase flex items-center gap-2">
                <Zap className="w-4 h-4" />
                <span>Zapier MOU &amp; Intake Automation Setup (`ZAPIER_WEBHOOK_URL`)</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                {integrationsStatusInfo?.services?.zapierWebhook?.connected
                  ? "Your server-side Zapier Catch Hook is connected! Use 'Send All 8 to Zapier' or 'Send Current Letter Only to Zapier' below to push Ready-to-Sign MOU packets directly into your Zap."
                  : "All 8 Ready-to-Sign MOU PDFs work immediately right now! To also push MOU packets into Zapier automatically, copy your Zapier 'Webhooks by Zapier -> Catch Hook' URL and add it in AI Studio Settings > Secrets as ZAPIER_WEBHOOK_URL."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="font-mono text-amber-300 font-bold uppercase">
                  Executive Signer Identifiers (Embedded in All 8 PDFs)
                </div>
                <div className="text-slate-300 space-y-1 font-mono text-[11px]">
                  <div>Organization: A Place Where There&apos;s Hope™ (APWTH™)</div>
                  <div>Tagline: Searching for a second chance at life™</div>
                  <div>Federal 501(c)(3) EIN: 68-0639086 · NPI#: 1770386245</div>
                  <div>D&amp;B · D-U-N-S&reg; Registered · SAM.gov Active · Candid 2026 Platinum Seal</div>
                  <div>Apple Developer · Google Developer Approved</div>
                  <div>CA Entity: C2906901 · CA Charitable Trusts: CT 0269575</div>
                  <div>Federal UEI: VD9SSKVWEF45 · CAGE: 4S0Z2 · Intake: intake@apwth.org</div>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="font-mono text-cyan-300 font-bold uppercase">
                  Multi-City &amp; Multi-State Provisional 501(c)(3) Footprint
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Multi-City Service: Compton, Watts, Pomona, Paramount, Inglewood, Los Angeles County. Multi-State Online: California (CA), Ohio (OH), Florida (FL), Arizona (AZ), Mississippi (MS), plus Oregon (PDX) and participating U.S. jurisdictions via the Multi-State Provisional Authority Clause embedded in every MOU PDF below.
                </p>
              </div>
            </div>

            {integrationsStatusInfo ? (
              <details className="rounded-xl bg-slate-950 border border-slate-800 p-3">
                <summary className="text-xs font-mono text-emerald-300 cursor-pointer font-semibold">
                  View Live Server Integration Diagnostics JSON
                </summary>
                <pre className="mt-2 text-[11px] font-mono text-emerald-200 overflow-x-auto">
                  {JSON.stringify(integrationsStatusInfo, null, 2)}
                </pre>
              </details>
            ) : (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
                Loading server integration status...
              </div>
            )}
          </div>

          <OfficialMOURegistryPanel portalContext="Admin APIs & Signing Readiness Desk" />
        </div>
      )}

      {/* TAB 1: OVERVIEW & STATUS */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Super Administrator Status */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-amber-400 font-bold">Executive Governance</span>
                <ShieldCheck className="w-5 h-5 text-amber-400" />
              </div>
              <div className="text-sm font-semibold text-white">
                Founder & Executive Director (Protected Account)
              </div>
              <p className="text-xs text-slate-400 font-light">
                Personal names and private credentials are shielded across the platform. Only the verified Executive Director account or provisioned Firebase custom claims receive superAdmin authorization.
              </p>
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400">Current Session:</span>
                <span className={isSuper ? "text-emerald-400 font-semibold" : "text-amber-400"}>
                  {isSuper ? "Authorized Executive Director" : "Standard Client / Visitor"}
                </span>
              </div>
            </div>

          {/* Card 2: Firestore & Storage Rules Hardening */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-emerald-400 font-bold">Rules Hardening</span>
              <Lock className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-sm font-semibold text-white">
              Firestore & Storage Rules Active
            </div>
            <p className="text-xs text-slate-400 font-light">
              Public visitors may only create pending inquiries with strict field whitelisting and length limits. All reading, listing, and deletions require verified staff or superAdmin roles.
            </p>
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">Public Self-Register:</span>
              <span className="text-emerald-400 font-semibold">Disabled (Staff only)</span>
            </div>
          </div>

          {/* Card 3: Server Secret Integration */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-orange-400 font-bold">Secret Management</span>
              <Server className="w-5 h-5 text-orange-400" />
            </div>
            <div className="text-sm font-semibold text-white">
              No Client Secrets Exposed
            </div>
            <p className="text-xs text-slate-400 font-light">
              All webhooks, Gemini API keys, and cron scheduler secrets are encapsulated on the server-side via environment variables.
            </p>
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">Zapier Proxy:</span>
              <span className="text-cyan-400 font-semibold">/api/webhooks/zapier</span>
            </div>
          </div>

            {/* Card 4: HHS Lennox Youth & Regional Parks MOU Status */}
            <div className="md:col-span-3 bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/40 rounded-2xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-emerald-500/20 text-emerald-300 rounded-lg border border-emerald-500/30">
                    <Building className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-mono uppercase text-emerald-300 font-bold">
                    Multi-State HHS, Public Library & Regional Parks Compliance Status
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Lennox Outreach Initiated on the 14th • Facility Rooms Pending MOU / TBA
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1 text-xs">
                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Primary Session Format:</span>
                  <span className="text-emerald-400 font-bold font-mono text-sm">Founder (Online Meeting)</span>
                  <span className="text-slate-500 block text-[10px]">By Appointment Only</span>
                </div>
                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Lennox Library & Parks:</span>
                  <span className="text-amber-400 font-bold font-mono text-sm">Pending Official MOU</span>
                  <span className="text-slate-500 block text-[10px]">Started on 14th • Schedule TBA</span>
                </div>
                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Tutoring & Special Needs:</span>
                  <span className="text-cyan-400 font-bold font-mono text-sm">By Referral Only (TBA)</span>
                  <span className="text-slate-500 block text-[10px]">Assigned Counselors / Volunteers</span>
                </div>
                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Multi-State Expansion:</span>
                  <span className="text-purple-400 font-bold font-mono text-sm">CA • MS • Multi-State</span>
                  <span className="text-slate-500 block text-[10px]">Pending HHS / Agency MOUs</span>
                </div>
              </div>
            </div>

            {/* Card 5: Mandatory Two-Tier Executive Director Approval Desk */}
            <div className="md:col-span-3 bg-slate-950 border border-amber-500/40 rounded-2xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-amber-500/20 text-amber-300 rounded-lg border border-amber-500/30">
                    <Lock className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-mono uppercase text-amber-300 font-bold">
                    Two-Tier Child Program Protection & Executive Director Approval Gate
                  </span>
                </div>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded border border-emerald-800">
                  Executive Authority: Founder & Executive Director
                </span>
              </div>

              <p className="text-xs text-slate-300 font-light leading-relaxed">
                Strict Legal & Privacy Enforcement: No child or teenager is confirmed for court programs, DCFS services, Prop 36 accountability, or regional park/library appearances without verified parent/guardian documentation, assigned counselor referral, AND final authorization by the Founder & Executive Director. Specialized clinical, ADHD, and parenting teen services are coordinated by referral through assigned county counselors, qualified volunteers, or university student mentors.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">DCFS & Prop 36 Court Desk:</span>
                  <span className="text-emerald-400 font-bold">Assigned Counselor Referral & Verification</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">ADHD / Tutoring / Special Needs:</span>
                  <span className="text-cyan-400 font-bold">Pending — Counselor / Volunteer / College Mentor (TBA)</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Expectant & Parenting Youth:</span>
                  <span className="text-rose-400 font-bold">By Official Counselor & Parent Referral (Pending / TBA)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Official MOU Request Letter Generator & Pending Site Registry directly attached to Admin Portal */}
          <OfficialMOURegistryPanel portalContext="Admin Governance Portal" />
        </div>
      )}

      {/* TAB 2: INTAKE REVIEW & EXPORT */}
      {activeTab === "intakes" && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-lg font-bold text-white">Incoming Community Inquiries</h3>
              <p className="text-xs text-slate-400 font-light">
                Confidential youth and childcare intake submissions. Restricted strictly to authorized staff.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={loadInquiries}
                disabled={isLoadingInquiries}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingInquiries ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
              {isSuper && (
                <button
                  onClick={() => setShowExportWarning(true)}
                  className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>
          </div>

          {!isStaff ? (
            <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-850 space-y-3">
              <Lock className="w-8 h-8 text-amber-400 mx-auto" />
              <h4 className="text-sm font-bold text-slate-200">Staff Authorization Required</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Only authenticated administrators, assigned counselors, and the Founder & Executive Director may inspect confidential applicant records.
              </p>
              <button
                onClick={onRequireAuth}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 shadow-sm"
              >
                <Key className="w-4 h-4" />
                <span>Sign In as Staff</span>
              </button>
            </div>
          ) : inquiries.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No pending community inquiries logged yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Applicant</th>
                    <th className="py-2.5 px-3">Program / Referral</th>
                    <th className="py-2.5 px-3">Contact</th>
                    <th className="py-2.5 px-3">Subsidy</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {inquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                        {new Date(inq.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-200">
                        {inq.applicantName}
                        {inq.childAge && (
                          <div className="text-[10px] text-slate-400 font-normal">Age: {inq.childAge}</div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-300 max-w-[200px] truncate">
                        {inq.programName}
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-400">
                        <div>{inq.contactEmail}</div>
                        <div>{inq.contactPhone}</div>
                      </td>
                      <td className="py-3 px-3">
                        {inq.subsidyNeeded ? (
                          <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800">
                            Requested
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500">None</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/60">
                          {inq.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ROLE HIERARCHY */}
      {activeTab === "roles" && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white">APWTH Role Hierarchy & Authority Boundaries</h3>
            <p className="text-xs text-slate-400 font-light">
              Defined authorization levels enforced in Firebase custom claims and Firestore security rules.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800">
                  superAdmin
                </span>
                <span className="text-xs font-semibold text-white">Super Administrator (Founder & Executive Director)</span>
              </div>
              <p className="text-xs text-slate-400">
                Full authority to manage staff roles, configure cloud secrets, review security audit logs, export confidential CSVs, and delete records.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded bg-indigo-950 text-indigo-400 border border-indigo-800">
                  administrator
                </span>
                <span className="text-xs font-semibold text-white">Executive Administrator</span>
              </div>
              <p className="text-xs text-slate-400">
                Authorized to review community inquiries, approve court hours, manage public resources, and generate operational summaries.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                  counselor
                </span>
                <span className="text-xs font-semibold text-white">Youth & Family Counselor</span>
              </div>
              <p className="text-xs text-slate-400">
                Access to evaluate student reflection journals, assist with court academy exercises, and submit new community referral listings.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 rounded bg-purple-950 text-purple-400 border border-purple-800">
                  courtViewer
                </span>
                <span className="text-xs font-semibold text-white">Court Officer / Verification Viewer</span>
              </div>
              <p className="text-xs text-slate-400">
                Strictly scoped read-only access to verify student module completion certificates and signed hour records. Cannot dump entire client databases.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ZAPIER SERVER PROXY & SECRET REPLACEMENT */}
      {activeTab === "zapier" && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-orange-400" />
            <h3 className="text-lg font-bold text-white">Zapier Webhook Server-Side Security Proxy</h3>
          </div>
          <p className="text-xs text-slate-400 font-light">
            All webhook addresses are strictly kept server-side via the <code className="text-amber-300 font-mono">ZAPIER_WEBHOOK_URL</code> secret. The browser never receives the webhook URL.
          </p>

          <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3">
            <h4 className="text-xs font-bold text-amber-400 uppercase font-mono">
              Admin Configuration Instructions:
            </h4>
            <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1.5">
              <li>Open your Zapier dashboard and generate a new <strong>Catch Hook</strong> trigger.</li>
              <li>Copy your private Webhook URL.</li>
              <li>In Google AI Studio, open the <strong>Settings / Secrets</strong> panel.</li>
              <li>Add the secret named <code className="text-amber-300 font-mono">ZAPIER_WEBHOOK_URL</code> and paste your private URL.</li>
              <li>Disable and delete any old exposed webhooks in your Zapier dashboard.</li>
            </ol>
          </div>

          <div className="pt-2">
            <button
              onClick={handleTestZapierProxy}
              disabled={zapierTestStatus?.loading}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
            >
              <Zap className="w-4 h-4" />
              <span>{zapierTestStatus?.loading ? "Testing Server Proxy..." : "Send Synthetic Test via Server Proxy"}</span>
            </button>

            {zapierTestStatus?.result && (
              <div className="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono space-y-1">
                <div className="text-emerald-400 font-bold">Server Proxy Response:</div>
                <pre className="text-slate-300 overflow-x-auto text-[11px]">
                  {JSON.stringify(zapierTestStatus.result, null, 2)}
                </pre>
              </div>
            )}
            {zapierTestStatus?.error && (
              <div className="mt-3 p-3 bg-rose-950/60 border border-rose-800 rounded-xl text-xs text-rose-300">
                {zapierTestStatus.error}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: DAILY 6 PM SCHEDULER */}
      {activeTab === "scheduler" && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-bold text-white">Daily 6:00 PM PST Operations Report Scheduler</h3>
          </div>
          <p className="text-xs text-slate-400 font-light">
            Cloud Run containers scale down when idle. The daily 6:00 PM PST executive summary is decoupled from in-memory timers and triggered via Google Cloud Scheduler.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2 text-xs">
              <div className="font-mono text-cyan-400 font-bold uppercase">Google Cloud Scheduler Setup:</div>
              <div className="text-slate-300 space-y-1">
                <div><strong>Schedule:</strong> <code className="text-amber-300 font-mono">0 18 * * *</code> (6:00 PM Daily)</div>
                <div><strong>Timezone:</strong> <code className="text-amber-300 font-mono">America/Los_Angeles</code></div>
                <div><strong>Target:</strong> HTTP POST to <code className="text-amber-300 font-mono">/api/reports/daily-summary</code></div>
                <div><strong>Auth:</strong> Bearer Token matching <code className="text-amber-300 font-mono">CRON_SECRET</code></div>
              </div>
            </div>

            <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2 text-xs">
              <div className="font-mono text-amber-400 font-bold uppercase">External Delivery Status:</div>
              <p className="text-slate-300 font-light">
                Reports are compiled server-side. Direct email transmission requires active, authenticated Gmail OAuth credentials.
              </p>
              <div className="text-[11px] text-slate-400">
                Target Recipient: <span className="text-slate-200 font-mono">Founder & Executive Director (Protected Account)</span>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleTestSchedulerReport}
              disabled={schedulerTestStatus?.loading}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
            >
              <Clock className="w-4 h-4" />
              <span>{schedulerTestStatus?.loading ? "Generating Report..." : "Trigger Test Daily Summary Report"}</span>
            </button>

            {schedulerTestStatus?.result && (
              <div className="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono space-y-1">
                <div className="text-cyan-400 font-bold">Generated Summary Report:</div>
                <pre className="text-slate-300 overflow-x-auto text-[11px]">
                  {JSON.stringify(schedulerTestStatus.result, null, 2)}
                </pre>
              </div>
            )}
            {schedulerTestStatus?.error && (
              <div className="mt-3 p-3 bg-rose-950/60 border border-rose-800 rounded-xl text-xs text-rose-300">
                {schedulerTestStatus.error}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: NOTARIZED INTELLECTUAL PROPERTY & LEGAL REGISTRY PACKET */}
      {activeTab === "ip_notary" && (
        <div className="bg-slate-900/60 border border-amber-500/30 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-serif font-bold text-white">
                Notarized Intellectual Property &amp; 501(c)(3) Corporate Registry
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Verified federal &amp; California charitable identifiers and California Jurat notarization packet (Restricted Executive View).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="/assets/aistudio/Program_Service_Mark_Registration_Output_-_02068134__1__-_Copy_e309db26.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shrink-0"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Service Mark #02068134 PDF</span>
              </a>
              <a
                href="/assets/aistudio/INTELLECTUAL_PROPERTY_PROTECTION_NOTARY_PACKET_a30c0bfd.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Open Full Notary Packet PDF</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
              <div className="text-slate-400 font-mono text-[10px]">ORGANIZATION &amp; TAGLINE</div>
              <div className="text-white font-bold mt-0.5">A Place Where There&apos;s Hope™ (APWTH™)</div>
              <div className="text-[11px] font-serif italic text-amber-200 mt-0.5">Searching for a second chance at life™</div>
            </div>
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
              <div className="text-slate-400 font-mono text-[10px]">FEDERAL EIN · NPI#</div>
              <div className="text-emerald-400 font-mono font-bold mt-0.5">EIN 68-0639086 · NPI# 1770386245</div>
            </div>
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
              <div className="text-slate-400 font-mono text-[10px]">D&amp;B · SAM.GOV · CANDID SEAL</div>
              <div className="text-cyan-400 font-mono font-bold mt-0.5">D&amp;B · D-U-N-S&reg; Registered · SAM.gov Active · Candid 2026 Platinum</div>
            </div>
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
              <div className="text-slate-400 font-mono text-[10px]">CALIFORNIA CORPORATE &amp; CHARITABLE REGISTRY</div>
              <div className="text-amber-300 font-mono font-bold mt-0.5">CA C2906901 · CT 0269575</div>
            </div>
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
              <div className="text-slate-400 font-mono text-[10px]">DEVELOPER APPROVALS &amp; UEI / CAGE</div>
              <div className="text-purple-300 font-mono font-bold mt-0.5">Apple Developer · Google Developer · UEI VD9SSKVWEF45 / 4S0Z2</div>
            </div>
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
              <div className="text-slate-400 font-mono text-[10px]">CA JURAT NOTARIZATION</div>
              <div className="text-slate-200 font-semibold mt-0.5">
                Nov 19, 2026 • Mayra Dominguez (#2518361, Exp Apr 26, 2029)
              </div>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 h-[520px]">
            <iframe
              src="/assets/aistudio/INTELLECTUAL_PROPERTY_PROTECTION_NOTARY_PACKET_a30c0bfd.pdf"
              title="Intellectual Property Protection Notary Packet"
              className="w-full h-full"
            />
          </div>
        </div>
      )}

      {/* TAB: AUTOMATED SAFETY & FRAUD THREAT INCIDENTS */}
      {activeTab === "incidents" && (
        <div className="bg-slate-900/60 border border-rose-500/30 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-400" />
                <span>Automated Safety &amp; Fraud Incident Ledger</span>
              </h3>
              <p className="text-xs text-slate-400">
                Real-time server log of flagged predatory, explicit, or financial scam attempts for compliance &amp; authority reporting.
              </p>
            </div>
          </div>
          {threatIncidents.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-slate-950/60 rounded-xl border border-slate-800">
              Zero active threat incidents recorded during this server uptime window.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {threatIncidents.map((inc) => (
                <div
                  key={inc.incidentId}
                  className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/50 text-xs font-mono space-y-1"
                >
                  <div className="flex items-center justify-between text-rose-300 font-bold">
                    <span>{inc.incidentId} — {inc.category}</span>
                    <span>{inc.timestamp}</span>
                  </div>
                  <div className="text-slate-300">Rule: {inc.matchedRule} | Source: {inc.source}</div>
                  <div className="text-slate-400">IP: {inc.ipAddress}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CONFIDENTIAL EXPORT WARNING MODAL */}
      {showExportWarning && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-400">
              <AlertTriangle className="w-7 h-7" />
              <h4 className="text-base font-bold text-white">CONFIDENTIAL YOUTH RECORD NOTICE</h4>
            </div>

            <div className="p-3.5 bg-amber-950/40 border border-amber-800/60 rounded-xl text-xs text-amber-200/90 leading-relaxed font-light space-y-2">
              <p>
                <strong>LEGAL COMPLIANCE WARNING:</strong> This export contains personally identifiable information (PII) of youth participants and families subject to COPPA, FERPA, and California Title 22 privacy regulations.
              </p>
              <p>
                <strong>Security Notice:</strong> The exported CSV file is not password-protected. The downloading Executive Director is personally responsible for storing this file on an encrypted, compliant drive and deleting it when no longer needed.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowExportWarning(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteExport}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
              >
                I Understand &amp; Download CSV
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </PrivateAccessGate>
  );
}
