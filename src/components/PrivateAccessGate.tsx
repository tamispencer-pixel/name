import React from "react";
import { Lock, ShieldAlert, ArrowLeft, LogIn, ShieldCheck } from "lucide-react";
import { isSuperAdmin } from "../lib/authRoles";

interface PrivateAccessGateProps {
  currentUser: any;
  onRequireAuth?: () => void;
  onReturnPublic?: () => void;
  sectionTitle?: string;
  sectionDescription?: string;
  children: React.ReactNode;
}

export const PrivateAccessGate: React.FC<PrivateAccessGateProps> = ({
  currentUser,
  onRequireAuth,
  onReturnPublic,
  sectionTitle = "Confidential Executive & Participant Records",
  sectionDescription = "This module contains privileged participant disclosures, counseling files, or organizational Google Workspace operations.",
  children,
}) => {
  if (isSuperAdmin(currentUser)) {
    return <>{children}</>;
  }

  const isSignedInUnauthorized = Boolean(currentUser);

  return (
    <div className="max-w-3xl mx-auto my-8 bg-slate-900/95 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6 text-center">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg">
        {isSignedInUnauthorized ? (
          <ShieldAlert className="w-8 h-8 text-rose-400" />
        ) : (
          <Lock className="w-8 h-8 text-amber-400" />
        )}
      </div>

      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-300">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Strict Youth Privacy & 501(c)(3) Confidentiality Gate
        </span>

        <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
          {sectionTitle}
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
          {sectionDescription}
        </p>
      </div>

      <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 sm:p-5 text-left space-y-2 max-w-xl mx-auto">
        <p className="text-xs font-bold text-amber-300 uppercase tracking-wider font-mono">
          Confidentiality & Public Access Policy
        </p>
        <ul className="text-xs text-slate-400 space-y-1.5 leading-relaxed list-disc list-inside">
          <li>
            Public visitors and participants may browse curricula, view community maps, track Little Tokens, and submit public intake inquiries.
          </li>
          <li>
            Participant names, addresses, phone numbers, housing vouchers, uploaded files, and staff Google Workspace tools are strictly locked to the verified{" "}
            <strong className="text-slate-200">Founder &amp; Executive Director</strong> account.
          </li>
          <li>
            Public program questions and referrals can be sent anytime to{" "}
            <a
              href="mailto:intake@apwth.org"
              className="text-amber-400 hover:text-amber-300 underline font-semibold"
            >
              intake@apwth.org
            </a>
            .
          </li>
        </ul>
      </div>

      {isSignedInUnauthorized && (
        <div className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-3 max-w-xl mx-auto text-xs text-rose-200">
          Your signed-in session does not hold Executive Director clearance for private participant or staff Workspace tools.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {onRequireAuth && (
          <button
            type="button"
            onClick={onRequireAuth}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs shadow-lg transition cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Executive Director Sign-In</span>
          </button>
        )}

        {onReturnPublic && (
          <button
            type="button"
            onClick={onReturnPublic}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Public Portal &amp; Intake</span>
          </button>
        )}
      </div>
    </div>
  );
};
