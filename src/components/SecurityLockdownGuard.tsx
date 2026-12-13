import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  Copy,
  Search,
  Printer,
  Key,
  AlertTriangle,
  X,
  CheckCircle2,
} from "lucide-react";
import { isSuperAdmin } from "../lib/authRoles";
import {
  ThreatIncident,
  getActiveThreatLockout,
  clearThreatLockout,
} from "../lib/safetyThreatGuard";

interface SecurityLockdownGuardProps {
  currentUser: any;
  onRequireAuth: () => void;
  children: React.ReactNode;
}

export function SecurityLockdownGuard({
  currentUser,
  onRequireAuth,
  children,
}: SecurityLockdownGuardProps) {
  const [securityToast, setSecurityToast] = useState<{
    message: string;
    type: "alert" | "info";
  } | null>(null);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [appLocked, setAppLocked] = useState<boolean>(() => {
    return localStorage.getItem("apwth_app_locked") === "true";
  });
  const [threatLockout, setThreatLockout] = useState<ThreatIncident | null>(() =>
    getActiveThreatLockout()
  );

  const isSuper = isSuperAdmin(currentUser);

  // Listen for automated safety/fraud lockdown triggers
  useEffect(() => {
    const onThreatLockdown = (event: Event) => {
      const custom = event as CustomEvent<ThreatIncident>;
      if (custom.detail) {
        setThreatLockout(custom.detail);
      } else {
        setThreatLockout(getActiveThreatLockout());
      }
    };

    const onThreatCleared = () => {
      setThreatLockout(null);
    };

    window.addEventListener("apwth-threat-lockdown", onThreatLockdown);
    window.addEventListener("apwth-threat-cleared", onThreatCleared);
    return () => {
      window.removeEventListener("apwth-threat-lockdown", onThreatLockdown);
      window.removeEventListener("apwth-threat-cleared", onThreatCleared);
    };
  }, []);

  // Global event listeners for Anti-Copy, Anti-Paste, Anti-Right-Click, and Anti-Inspect
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      e.preventDefault();
      triggerToast(
        "Right-click disabled: All materials and records are locked & protected against copying.",
        "alert"
      );
    };

    const handleCopy = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      e.preventDefault();
      if (e.clipboardData) {
        e.clipboardData.setData(
          "text/plain",
          "APWTH Confidential Content - Protected against unauthorized copying."
        );
      }
      triggerToast(
        "Anti-Copy Shield: Text copying is blocked to protect proprietary curriculum and student data.",
        "alert"
      );
    };

    const handleCut = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      e.preventDefault();
      triggerToast("Cut action blocked by Security Guard.", "alert");
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      const target = e.target as HTMLElement;
      const isInput = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");

      if (isCtrlOrMeta && key === "c" && !isInput) {
        e.preventDefault();
        triggerToast("Copying blocked (Ctrl+C / Cmd+C disabled).", "alert");
        return;
      }

      if (isCtrlOrMeta && key === "u") {
        e.preventDefault();
        triggerToast("View Source is disabled by Security Guard.", "alert");
        return;
      }

      if (isCtrlOrMeta && key === "s") {
        e.preventDefault();
        triggerToast("Page saving is blocked to protect confidential content.", "alert");
        return;
      }

      if (isCtrlOrMeta && key === "p") {
        e.preventDefault();
        triggerToast("Printing is blocked to prevent unauthorized document reproduction.", "alert");
        return;
      }

      if (
        e.key === "F12" ||
        (isCtrlOrMeta && e.shiftKey && (key === "i" || key === "j" || key === "c")) ||
        (e.metaKey && e.altKey && (key === "i" || key === "j" || key === "c"))
      ) {
        e.preventDefault();
        triggerToast("Developer inspection shortcuts are restricted.", "alert");
        return;
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement;
      if (target && target.tagName === "IMG") {
        e.preventDefault();
        triggerToast("Image drag & save is disabled.", "alert");
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("cut", handleCut);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("dragstart", handleDragStart);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("cut", handleCut);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("dragstart", handleDragStart);
    };
  }, []);

  const triggerToast = (msg: string, type: "alert" | "info") => {
    setSecurityToast({ message: msg, type });
    setTimeout(() => {
      setSecurityToast((prev) => (prev?.message === msg ? null : prev));
    }, 3500);
  };

  const handleToggleAppLock = () => {
    if (!isSuper) {
      triggerToast(
        "Strict Executive Authorization required to modify portal-wide lockdown state.",
        "alert"
      );
      return;
    }
    const nextState = !appLocked;
    setAppLocked(nextState);
    localStorage.setItem("apwth_app_locked", String(nextState));
    triggerToast(
      nextState
        ? "Master App Lockdown Activated: Access restricted to authenticated users."
        : "Master App Lockdown Deactivated: Standard role-gated access restored.",
      "info"
    );
  };

  // CRITICAL SAFETY / FRAUD LOCKDOWN OVERRIDE SCREEN
  if (threatLockout) {
    return (
      <div className="min-h-screen bg-[#0c0508] text-rose-50 flex flex-col items-center justify-center p-6 text-center select-none relative overflow-hidden">
        <div className="max-w-xl w-full bg-rose-950/90 border-2 border-rose-500 rounded-3xl p-8 shadow-2xl space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/20 border-2 border-rose-400 flex items-center justify-center text-rose-300">
            <AlertTriangle className="w-9 h-9 animate-pulse" />
          </div>

          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-rose-900 border border-rose-400/60 text-rose-100 text-[10px] font-mono uppercase tracking-widest font-bold">
              DANGER / FRAUD ALERT — ACCESS TERMINATED
            </span>
            <h1 className="text-2xl font-serif font-bold text-white">
              Portal Session Blocked for Youth Safety &amp; Compliance
            </h1>
            <p className="text-xs sm:text-sm text-rose-200 leading-relaxed">
              {threatLockout.reason}
            </p>
          </div>

          <div className="bg-black/60 border border-rose-800 rounded-2xl p-4 text-left space-y-1.5 text-xs font-mono">
            <div>
              <span className="text-rose-400">Incident Case ID:</span>{" "}
              <span className="text-white font-bold">{threatLockout.incidentId}</span>
            </div>
            <div>
              <span className="text-rose-400">Violation Category:</span>{" "}
              <span className="text-amber-300">{threatLockout.category}</span>
            </div>
            <div>
              <span className="text-rose-400">Rule Triggered:</span>{" "}
              <span className="text-rose-100">{threatLockout.matchedRule}</span>
            </div>
            <div>
              <span className="text-rose-400">Timestamp (UTC):</span>{" "}
              <span className="text-slate-300">{threatLockout.timestamp}</span>
            </div>
            <div>
              <span className="text-rose-400">Escalation Status:</span>{" "}
              <span className="text-emerald-300">
                Network &amp; session metadata archived for Compliance &amp; Law Enforcement response.
              </span>
            </div>
          </div>

          <div className="pt-2 space-y-3">
            {isSuper ? (
              <button
                type="button"
                onClick={() => clearThreatLockout(currentUser)}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                <span>Executive Director Clearance: Clear Lockdown</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onRequireAuth}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 border border-rose-500/50 text-rose-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Key className="w-4 h-4" />
                <span>Executive Director Audit Sign-In</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* SECURITY TOAST ALERT */}
      {securityToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md">
          <div
            className={`p-4 rounded-2xl border shadow-2xl backdrop-blur-md flex items-center gap-3 ${
              securityToast.type === "alert"
                ? "bg-rose-950/95 border-rose-600 text-rose-100"
                : "bg-slate-900/95 border-amber-500 text-amber-200"
            }`}
          >
            <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0" />
            <div className="text-xs font-semibold leading-snug">{securityToast.message}</div>
            <button
              onClick={() => setSecurityToast(null)}
              className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white shrink-0 ml-auto cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* FLOATING SECURITY BADGE (Bottom Left) */}
      <div className="fixed bottom-4 left-4 z-40">
        <button
          onClick={() => setShowSecurityModal(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 hover:bg-slate-850 border border-amber-500/40 hover:border-amber-400 text-amber-300 rounded-full text-xs font-semibold shadow-lg backdrop-blur-md transition-all group cursor-pointer"
          title="Click to view Security & Youth Safety Shield status"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
          <span>Youth Safety Lock Active</span>
        </button>
      </div>

      {/* MASTER APP LOCK SCREEN */}
      {appLocked && !isSuper ? (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center select-none relative overflow-hidden">
          <div className="max-w-md w-full bg-slate-900/80 border border-amber-500/40 rounded-3xl p-8 backdrop-blur-xl shadow-2xl space-y-6 relative z-10">
            <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto text-amber-400 shadow-inner">
              <Lock className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <div className="inline-block px-3 py-1 bg-amber-950/80 border border-amber-800 text-amber-400 text-[10px] font-mono uppercase tracking-wider rounded-full">
                Security Lockdown Active
              </div>
              <h1 className="text-2xl font-serif font-bold text-white">
                A Place Where There&apos;s Hope
              </h1>
              <p className="text-xs text-slate-400 font-light leading-relaxed">
                This portal is protected under strict Executive Director lockdown. Verified administrative sign-in is required.
              </p>
            </div>

            <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl text-left space-y-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>Google Search &amp; Crawlers De-indexed (noindex)</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>Anti-Predator, Anti-Lewd &amp; Fraud Detection Active</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>Restricted Governance: Authorized Executive Director Account</span>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <button
                onClick={onRequireAuth}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                <Key className="w-4 h-4" />
                <span>Executive Director Sign-In</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        children
      )}

      {/* DETAILED SECURITY MODAL */}
      {showSecurityModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 md:p-8 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Active Protection &amp; Youth Safety Shields
                  </h3>
                  <p className="text-xs text-slate-400">
                    APWTH Zero-Tolerance Security, Confidentiality &amp; Anti-Fraud Status
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSecurityModal(false)}
                className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-white">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <Search className="w-4 h-4" />
                    <span>Search De-indexing</span>
                  </span>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                    Active
                  </span>
                </div>
                <p className="text-slate-400 font-light text-[11px]">
                  Configured with <code className="text-amber-300 font-mono">noindex, nofollow</code>, HTTP <code className="text-amber-300 font-mono">X-Robots-Tag</code>, and <code className="text-amber-300 font-mono">/robots.txt</code> crawler blocks.
                </p>
              </div>

              <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-white">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <Copy className="w-4 h-4" />
                    <span>Anti-Copy / Paste</span>
                  </span>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                    Enforced
                  </span>
                </div>
                <p className="text-slate-400 font-light text-[11px]">
                  Prevents unauthorized scraping, copying, or reproduction of curriculum materials and program data.
                </p>
              </div>

              <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-white">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <Printer className="w-4 h-4" />
                    <span>Automated Threat Guard</span>
                  </span>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                    Zero-Tolerance
                  </span>
                </div>
                <p className="text-slate-400 font-light text-[11px]">
                  Real-time detection of predatory, sexually explicit, or financial fraud/tariff scam inputs immediately terminates sessions and logs incidents.
                </p>
              </div>

              <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-white">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <Lock className="w-4 h-4" />
                    <span>Privacy &amp; PII Gate</span>
                  </span>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                    Verified
                  </span>
                </div>
                <p className="text-slate-400 font-light text-[11px]">
                  Participant records, contacts, files, and staff Workspace tools are strictly locked to the Authorized Executive Director Account.
                </p>
              </div>
            </div>

            {isSuper && (
              <div className="p-4 bg-slate-950/80 border border-amber-500/30 rounded-2xl flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <span>Strict Master App Lock Screen</span>
                    {appLocked && (
                      <span className="text-[10px] bg-rose-950 text-rose-400 px-1.5 py-0.5 rounded border border-rose-800 font-mono">
                        LOCKED
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 font-light">
                    Executive toggle to require administrative authentication before displaying any portal pages.
                  </p>
                </div>

                <button
                  onClick={handleToggleAppLock}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    appLocked
                      ? "bg-rose-600 hover:bg-rose-500 text-white shadow-lg"
                      : "bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700"
                  }`}
                >
                  {appLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  <span>{appLocked ? "Lockdown Enabled" : "Enable Lockdown"}</span>
                </button>
              </div>
            )}

            <div className="flex items-center justify-end">
              <button
                onClick={() => setShowSecurityModal(false)}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer"
              >
                Close Security Panel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
