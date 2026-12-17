import React, { useState } from "react";
import { ShieldCheck, Globe, Lock, FileText, ExternalLink } from "lucide-react";
import {
  ZOOM_JOIN_URL,
  TUESDAY_MEET_URL,
  OFFICIAL_INTAKE_EMAIL,
} from "../data/classMeetingData";

export const BRAND_IDENTITY = {
  orgName: "A Place Where There's Hope™",
  orgNameWithAcronym: "A Place Where There's Hope™ (APWTH™)",
  acronym: "APWTH™",
  tagline: "Searching for a second chance at life™",
  websiteUrl: "https://apwth.org",
  websiteDisplay: "apwth.org",
  ein: "68-0639086",
  npi: "1770386245",
  serviceMarkReg: "02068134",
  serviceMarkPdfUrl:
    "/assets/aistudio/Program_Service_Mark_Registration_Output_-_02068134__1__-_Copy_e309db26.pdf",
  caEntity: "C2906901",
  caCharitableTrust: "CT 0269575",
  uei: "VD9SSKVWEF45",
  cage: "4S0Z2",
  multiCityService:
    "Compton, Watts, Pomona, Paramount, Inglewood, Los Angeles County",
  multiStateOnline:
    "California (CA), Ohio (OH), Florida (FL), Arizona (AZ), Mississippi (MS)",
  copyrightFull:
    "© 2006–2026 A Place Where There's Hope™ (APWTH™). All rights reserved. The organization name and logo are its brand marks. Original written and visual materials are protected by copyright. A link or mention of another organization does not imply affiliation, endorsement, or sponsorship unless A Place Where There's Hope™ specifically says so. Searching for a second chance at life™",
  antiImposterNotice:
    "A Place Where There's Hope™ (APWTH™) is not affiliated with any other organization or entity using the same name or acronym. A link or mention of another organization does not imply affiliation, endorsement, or sponsorship unless A Place Where There's Hope™ specifically says so. Please beware of imposters and fraud.",
} as const;

export interface SocialLinkItem {
  id: "youtube" | "facebook" | "twitter" | "linkedin" | "instagram" | "pinterest";
  label: string;
  href: string;
  buttonClass: string;
}

export const OFFICIAL_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "youtube",
    label: "YouTube",
    href: "https://www.youtube.com/@walflower7",
    buttonClass:
      "bg-[#FF0000] hover:bg-[#D90000] border-[#FF4D4D]/60 text-white shadow-sm shadow-[#FF0000]/25",
  },
  {
    id: "facebook",
    label: "Facebook",
    href: "https://facebook.com/apwth147",
    buttonClass:
      "bg-[#1877F2] hover:bg-[#1464D0] border-[#60A5FA]/50 text-white shadow-sm shadow-[#1877F2]/25",
  },
  {
    id: "twitter",
    label: "X (Twitter)",
    href: "https://www.twitter.com/@a_place70374",
    buttonClass:
      "bg-[#000000] hover:bg-[#1C1C1E] border-slate-500/80 text-white shadow-sm shadow-black/40",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/aplacewherethereshope",
    buttonClass:
      "bg-[#0A66C2] hover:bg-[#08529C] border-[#38BDF8]/40 text-white shadow-sm shadow-[#0A66C2]/25",
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://instagram.com/aplacewherethereshope",
    buttonClass:
      "bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:brightness-110 border-[#F472B6]/50 text-white shadow-sm shadow-[#DD2A7B]/25",
  },
  {
    id: "pinterest",
    label: "Pinterest",
    href: "https://www.pinterest.com/app",
    buttonClass:
      "bg-[#E60023] hover:bg-[#C4001D] border-[#FB7185]/50 text-white shadow-sm shadow-[#E60023]/25",
  },
];

export const SocialBrandIcon: React.FC<{
  id: SocialLinkItem["id"];
  className?: string;
}> = ({ id, className = "w-4 h-4" }) => {
  switch (id) {
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      );
    case "twitter":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
        </svg>
      );
    case "pinterest":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z" />
        </svg>
      );
  }
};

/** Official Apple Developer icon mark (crisp Apple emblem + Developer badge styling) */
export const AppleDeveloperIcon: React.FC<{ className?: string }> = ({
  className = "w-4 h-4",
}) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.68-.82 1.14-1.97 1.01-3.11-.98.04-2.16.65-2.86 1.47-.62.72-1.17 1.89-1.02 3.01 1.09.08 2.2-.55 2.87-1.37z" />
  </svg>
);

/** Official Google Developers 4-color chevron bracket mark (< >) */
export const GoogleDeveloperIcon: React.FC<{ className?: string }> = ({
  className = "w-5 h-4",
}) => (
  <svg viewBox="0 0 36 24" className={className} fill="none" aria-hidden="true">
    {/* Left chevron upper leg - Blue */}
    <path
      d="M12.6 4.2L4.2 11.4C3.6 11.9 3.6 12.8 4.2 13.3L6.4 15.1L15.4 7.4C16.1 6.8 16.1 5.6 15.4 4.9L14.5 4.2C14 3.7 13.1 3.7 12.6 4.2Z"
      fill="#4285F4"
    />
    {/* Left chevron lower leg - Red */}
    <path
      d="M4.2 10.7C3.5 11.3 3.5 12.4 4.2 13L12.6 20.1C13.2 20.6 14.1 20.6 14.7 20L15.5 19.2C16.1 18.6 16.1 17.5 15.4 16.9L7.4 10.1L4.2 10.7Z"
      fill="#EA4335"
    />
    {/* Right chevron upper leg - Yellow */}
    <path
      d="M23.4 4.2L31.8 11.4C32.4 11.9 32.4 12.8 31.8 13.3L29.6 15.1L20.6 7.4C19.9 6.8 19.9 5.6 20.6 4.9L21.5 4.2C22 3.7 22.9 3.7 23.4 4.2Z"
      fill="#FBBC04"
    />
    {/* Right chevron lower leg - Green */}
    <path
      d="M31.8 10.7C32.5 11.3 32.5 12.4 31.8 13L23.4 20.1C22.8 20.6 21.9 20.6 21.3 20L20.5 19.2C19.9 18.6 19.9 17.5 20.6 16.9L28.6 10.1L31.8 10.7Z"
      fill="#34A853"
    />
  </svg>
);

/** Clean D&B (Dun & Bradstreet) Geometric Monogram Mark */
export const DnBIcon: React.FC<{ className?: string }> = ({
  className = "w-7 h-4",
}) => (
  <svg viewBox="0 0 44 20" className={className} fill="none" aria-hidden="true">
    <rect x="0.5" y="0.5" width="43" height="19" rx="4" fill="#0072CE" stroke="#38BDF8" strokeOpacity="0.45" />
    <text
      x="22"
      y="13.5"
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily="system-ui, -apple-system, sans-serif"
      fontSize="10.5"
      fontWeight="800"
      letterSpacing="0.4"
    >
      D&amp;B
    </text>
  </svg>
);

/** Candid Platinum 2026 Seal Mark */
export const CandidPlatinumSeal: React.FC = () => {
  const [megaphoneErr, setMegaphoneErr] = useState(false);
  const [planeErr, setPlaneErr] = useState(false);

  return (
    <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/90 shadow-sm">
      <div className="flex flex-col items-center justify-center px-2 py-1 rounded-lg bg-gradient-to-b from-slate-100 via-slate-200 to-slate-300 text-slate-950 leading-none border border-white/60">
        <span className="text-[8px] font-bold tracking-wider uppercase text-slate-700">
          Platinum
        </span>
        <span className="text-[11px] font-black tracking-tight text-slate-950">
          2026
        </span>
        <span className="text-[7px] font-semibold uppercase tracking-wide text-slate-700">
          Candid Seal
        </span>
      </div>
      <div className="text-left leading-tight">
        <div className="text-xs font-semibold text-white">Candid Seal</div>
        <div className="text-[11px] text-slate-300 font-mono">Platinum 2026</div>
      </div>
      <div className="flex items-center gap-1.5 pl-2 border-l border-slate-800">
        {!megaphoneErr ? (
          <img
            src="https://cdn.candid.org/images/nonprofit-profiles/benefits/megaphone.svg"
            alt="Candid Nonprofit Outreach Recognition"
            referrerPolicy="no-referrer"
            onError={() => setMegaphoneErr(true)}
            className="w-5 h-5 object-contain opacity-90"
          />
        ) : (
          <span className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center text-[10px] text-amber-300 font-bold">
            C
          </span>
        )}
        {!planeErr ? (
          <img
            src="https://cdn.candid.org/images/nonprofit-profiles/benefits/plane.svg"
            alt="Candid Nonprofit Impact Distribution"
            referrerPolicy="no-referrer"
            onError={() => setPlaneErr(true)}
            className="w-5 h-5 object-contain opacity-90"
          />
        ) : (
          <span className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center text-[10px] text-sky-300 font-bold">
            P
          </span>
        )}
      </div>
    </div>
  );
};

interface TopSocialUtilityBarProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onAdminSignIn: () => void;
  isAdminSignedIn: boolean;
}

/**
 * Full-width top-of-page Follow Us social media button-icon bar + institutional links
 */
export const TopSocialUtilityBar: React.FC<TopSocialUtilityBarProps> = ({
  onOpenPrivacy,
  onOpenTerms,
  onAdminSignIn,
  isAdminSignedIn,
}) => {
  return (
    <div className="w-full bg-slate-950 border-b border-slate-800/90 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        {/* Left: Follow Us + 6 Official Social Media Button Icons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold tracking-wide text-amber-300 whitespace-nowrap shrink-0 mr-1">
            Follow Us:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {OFFICIAL_SOCIAL_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow ${BRAND_IDENTITY.orgNameWithAcronym} on ${item.label}`}
                title={`${item.label} — ${BRAND_IDENTITY.orgNameWithAcronym}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 ${item.buttonClass}`}
              >
                <SocialBrandIcon id={item.id} className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{item.label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Right: Trademarked Tagline + Quick Official Links */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
          <span className="hidden lg:inline font-serif italic text-amber-200/90 whitespace-nowrap shrink-0">
            {BRAND_IDENTITY.tagline}
          </span>
          <span className="hidden lg:inline text-slate-700" aria-hidden="true">
            ·
          </span>
          <a
            href={BRAND_IDENTITY.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 font-mono"
          >
            {BRAND_IDENTITY.websiteDisplay}
          </a>
          <span className="text-slate-700" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="text-slate-300 hover:text-white underline-offset-4 hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Privacy Policy
          </button>
          <span className="text-slate-700" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={onOpenTerms}
            className="text-slate-300 hover:text-white underline-offset-4 hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Terms &amp; Conditions
          </button>
          <span className="text-slate-700" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={onAdminSignIn}
            className="text-amber-300 hover:text-amber-200 font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isAdminSignedIn ? "Admin Portal" : "Admin Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
};

interface OrganizationCredentialsFooterProps {
  onOpenSafetyModal: () => void;
  onOpenEnrollment: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onAdminSignIn: () => void;
  isAdminSignedIn: boolean;
}

export const OrganizationCredentialsFooter: React.FC<
  OrganizationCredentialsFooterProps
> = ({
  onOpenSafetyModal,
  onOpenEnrollment,
  onOpenPrivacy,
  onOpenTerms,
  onAdminSignIn,
  isAdminSignedIn,
}) => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800/90 py-10 px-6 text-slate-300 text-xs">
      <div className="max-w-7xl mx-auto space-y-7">
        {/* Row 1: Youth Sanctuary Shield & Official Intake Quick Actions */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold text-white flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>
                  Safe, Uplifting Refuge for Boys, Girls, Teens &amp; Young Adults
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-emerald-300 font-semibold">
                  Zero-Tolerance Youth Sanctuary Shield
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed max-w-3xl">
                This portal is actively safeguarded under SSL encryption and automated threat monitoring. Any predatory solicitation, sex-offender activity, lewd or explicit conduct, harassment, or financial scam attempt triggers immediate danger/fraud alerts, session termination, IP &amp; device metadata preservation, and escalation to appropriate law enforcement authorities.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={`mailto:${OFFICIAL_INTAKE_EMAIL}`}
              className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-amber-400/40 text-amber-200 font-mono text-[11px] font-semibold transition whitespace-nowrap"
            >
              {OFFICIAL_INTAKE_EMAIL}
            </a>
            <a
              href={ZOOM_JOIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-sky-400/40 text-sky-200 font-mono text-[11px] font-semibold transition whitespace-nowrap"
            >
              Join Zoom Sanctuary
            </a>
            <a
              href={TUESDAY_MEET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-emerald-400/40 text-emerald-200 font-mono text-[11px] font-semibold transition whitespace-nowrap"
            >
              Tuesdays 6 PM PST Meet
            </a>
            <button
              type="button"
              onClick={onOpenEnrollment}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] transition cursor-pointer whitespace-nowrap"
            >
              Enrollment Form
            </button>
          </div>
        </div>

        {/* Row 2: Brand Identity, Verified Nonprofit Credentials & Official Developer Approvals */}
        <div className="space-y-4 pt-2 border-t border-slate-900">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-base font-serif font-bold text-white">
                {BRAND_IDENTITY.orgNameWithAcronym}
              </div>
              <div className="text-xs font-serif italic text-amber-300">
                {BRAND_IDENTITY.tagline}
              </div>
            </div>

            {/* Official Candid Platinum 2026 Seal + Apple & Google Developer Approved Icons */}
            <div className="flex flex-wrap items-center gap-3">
              <CandidPlatinumSeal />

              {/* Apple Developer Approved */}
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/90 text-white">
                <AppleDeveloperIcon className="w-4 h-4 text-white shrink-0" />
                <div className="text-left leading-tight">
                  <div className="text-[11px] font-semibold text-white whitespace-nowrap">
                    Apple Developer
                  </div>
                  <div className="text-[10px] text-slate-400 whitespace-nowrap">
                    Approved Organization
                  </div>
                </div>
              </div>

              {/* Google Developer Approved */}
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/90 text-white">
                <GoogleDeveloperIcon className="w-5 h-4 shrink-0" />
                <div className="text-left leading-tight">
                  <div className="text-[11px] font-semibold text-white whitespace-nowrap">
                    Google Developer
                  </div>
                  <div className="text-[10px] text-slate-400 whitespace-nowrap">
                    Approved Organization
                  </div>
                </div>
              </div>

              {/* D&B Registered */}
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/90 text-white">
                <DnBIcon className="w-7 h-4 shrink-0" />
                <div className="text-left leading-tight">
                  <div className="text-[11px] font-semibold text-white whitespace-nowrap">
                    D&amp;B · D-U-N-S&reg; Registered
                  </div>
                  <div className="text-[10px] text-slate-400 whitespace-nowrap">
                    Verified Nonprofit Profile
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Unboxed Registry Identifiers Line (Service Mark, NPI, D&B, SAM.gov, Candid, Apple, Google, EIN, CA/CT) */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11px] font-mono text-slate-300 leading-relaxed">
            <a
              href={BRAND_IDENTITY.serviceMarkPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 hover:text-emerald-200 font-semibold underline underline-offset-4"
              title="Open Official Service Mark Registration #02068134 PDF"
            >
              Service Mark Reg. #{BRAND_IDENTITY.serviceMarkReg} (Verified)
            </a>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-amber-300 font-semibold">
              NPI# {BRAND_IDENTITY.npi}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>D&amp;B · D-U-N-S&reg; Registered</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>SAM.gov Active</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>Candid 2026 Platinum Seal</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>Apple Developer</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>Google Developer</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-emerald-300 font-semibold">
              EIN {BRAND_IDENTITY.ein}
            </span>
          </div>

          {/* Multi-City Service & Multi-State Online Footprint */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-300 leading-relaxed">
            <span className="font-mono text-slate-400">
              CA {BRAND_IDENTITY.caEntity} · {BRAND_IDENTITY.caCharitableTrust}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>
              <strong className="text-white font-semibold">
                Multi-City Service:
              </strong>{" "}
              {BRAND_IDENTITY.multiCityService}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>
              <strong className="text-white font-semibold">
                Multi-State Online:
              </strong>{" "}
              {BRAND_IDENTITY.multiStateOnline}
            </span>
          </div>
        </div>

        {/* Row 3: Follow Us Social Media Button Icons + Legal / Official Navigation Links */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-4 border-t border-slate-900">
          {/* Social Media Button Icons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-amber-300 mr-1">
              Connect With Us:
            </span>
            {OFFICIAL_SOCIAL_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${item.label} — ${BRAND_IDENTITY.orgNameWithAcronym}`}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap ${item.buttonClass}`}
              >
                <SocialBrandIcon id={item.id} className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </a>
            ))}
          </div>

          {/* Legal & Administrative Links */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="text-slate-200 hover:text-amber-300 font-medium underline underline-offset-4 cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Privacy Policy</span>
            </button>
            <span aria-hidden="true" className="text-slate-700">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenTerms}
              className="text-slate-200 hover:text-amber-300 font-medium underline underline-offset-4 cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>Terms &amp; Conditions</span>
            </button>
            <span aria-hidden="true" className="text-slate-700">
              ·
            </span>
            <a
              href={BRAND_IDENTITY.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-200 hover:text-amber-300 font-mono flex items-center gap-1 whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>{BRAND_IDENTITY.websiteDisplay}</span>
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </a>
            <span aria-hidden="true" className="text-slate-700">
              ·
            </span>
            <button
              type="button"
              onClick={onAdminSignIn}
              className="text-amber-300 hover:text-amber-200 font-semibold cursor-pointer whitespace-nowrap"
            >
              {isAdminSignedIn ? "Admin Portal" : "Admin Sign In"}
            </button>
          </div>
        </div>

        {/* Row 4: Copyright, Brand Marks, Anti-Imposter Disclaimer & Crisis Hotline */}
        <div className="space-y-3 pt-4 border-t border-slate-900 text-[11px] leading-relaxed">
          <p className="text-slate-300">{BRAND_IDENTITY.copyrightFull}</p>
          <p className="text-amber-200/90 bg-slate-900/70 border border-amber-500/25 rounded-xl p-3.5">
            {BRAND_IDENTITY.antiImposterNotice}
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-slate-400">
            <button
              type="button"
              onClick={onOpenSafetyModal}
              className="text-emerald-400 hover:text-emerald-300 font-medium underline underline-offset-4 flex items-center gap-1.5 cursor-pointer self-start"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Zero-Tolerance Safety, COPPA &amp; Authority Reporting Policy</span>
            </button>
            <span className="font-mono text-slate-400">
              24/7 Crisis Support: Dial 988 or Text HOME to 741741
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
