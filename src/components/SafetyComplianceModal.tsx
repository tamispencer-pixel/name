import React from "react";
import { ShieldCheck, AlertCircle, Lock, FileText, Globe, Mail } from "lucide-react";
import { SAFETY_POLICIES } from "../data/categoriesData";

interface SafetyComplianceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SafetyComplianceModal({ isOpen, onClose }: SafetyComplianceModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl p-6 sm:p-8 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                Youth Sanctuary Safety, Zero-Tolerance Fraud &amp; Legal Compliance
              </h3>
              <p className="text-xs text-slate-400">
                A Place Where There&apos;s Hope™ (APWTH™) · Searching for a second chance at life™
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-full bg-slate-800 text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* 24/7 Emergency Hotlines Grid */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" />
            <span>Immediate 24/7 Crisis &amp; Support Hotlines:</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SAFETY_POLICIES.emergencyHotlines.map((hl, i) => (
              <div
                key={i}
                className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{hl.name}</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">{hl.number}</span>
                </div>
                <p className="text-[11px] text-slate-400">{hl.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Zero-Tolerance Youth Protection & Anti-Predator / Anti-Fraud Policy */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>Zero-Tolerance Youth Protection, Anti-Lewd &amp; Fraud Enforcement:</span>
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
            {SAFETY_POLICIES.youthProtection}
          </p>
        </div>

        {/* Mandated Reporting */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>Mandated Reporter &amp; Authority Escalation Protocol:</span>
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            {SAFETY_POLICIES.mandatedReporting}
          </p>
        </div>

        {/* GoDaddy Custom Domain SSL & Portal Confidentiality Notice */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>Portal Security &amp; GoDaddy SSL Hosting Compliance:</span>
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            {(SAFETY_POLICIES as any).portalSecurityArchitecture}
          </p>
        </div>

        {/* Official Public Intake Email */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs">
          <span className="text-slate-300 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-amber-400" />
            <span>Official Program Intake &amp; Safety Reports:</span>
          </span>
          <a
            href="mailto:intake@apwth.org"
            className="font-mono font-bold text-amber-300 hover:text-amber-200 underline"
          >
            intake@apwth.org
          </a>
        </div>

        {/* Copyrights, EIN & Notarized IP Registration */}
        <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500 leading-relaxed">
          {SAFETY_POLICIES.copyrightDisclaimer}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            I Understand &amp; Agree
          </button>
        </div>
      </div>
    </div>
  );
}
