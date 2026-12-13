import React from "react";
import { ArrowLeft, Lock, FileText, ShieldCheck, Mail, Globe } from "lucide-react";
import {
  BRAND_IDENTITY,
  AppleDeveloperIcon,
  GoogleDeveloperIcon,
  DnBIcon,
  CandidPlatinumSeal,
} from "./BrandSocialAndCredentials";
import { OFFICIAL_INTAKE_EMAIL } from "../data/classMeetingData";

interface LegalDocumentViewProps {
  mode: "privacy" | "terms";
  onSwitchMode: (mode: "privacy" | "terms") => void;
  onBack: () => void;
}

export const LegalDocumentView: React.FC<LegalDocumentViewProps> = ({
  mode,
  onSwitchMode,
  onBack,
}) => {
  const isPrivacy = mode === "privacy";

  return (
    <article className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Top Navigation & Document Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-amber-400" />
          <span>Back to Main Portal</span>
        </button>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() => onSwitchMode("privacy")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              isPrivacy
                ? "bg-amber-500 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Privacy Policy</span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode("terms")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              !isPrivacy
                ? "bg-amber-500 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Terms &amp; Conditions</span>
          </button>
        </div>
      </div>

      {/* Institutional Document Header */}
      <header className="space-y-4">
        <div className="text-xs font-mono tracking-wider uppercase text-amber-400">
          {BRAND_IDENTITY.orgNameWithAcronym} · Effective 2006–2026
        </div>
        <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight text-balance">
          {isPrivacy ? "Privacy Policy" : "Terms & Conditions"}
        </h2>
        <p className="text-sm font-serif italic text-amber-200/90">
          {BRAND_IDENTITY.tagline}
        </p>

        {/* Verified Nonprofit Credentials Bar */}
        <div className="pt-3 border-t border-slate-800/80 space-y-2 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px]">
            <span className="text-amber-300 font-semibold">
              NPI# {BRAND_IDENTITY.npi}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>D&amp;B · D-U-N-S&reg; Registered</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>SAM.gov Active</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>Candid 2026 Platinum Seal</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>EIN {BRAND_IDENTITY.ein}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>
              CA {BRAND_IDENTITY.caEntity} · {BRAND_IDENTITY.caCharitableTrust}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <CandidPlatinumSeal />
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white font-medium">
              <AppleDeveloperIcon className="w-4 h-4" />
              <span>Apple Developer</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white font-medium">
              <GoogleDeveloperIcon className="w-5 h-4" />
              <span>Google Developer</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white font-medium">
              <DnBIcon className="w-7 h-4" />
              <span>D&amp;B Registered</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Editorial Body */}
      <div className="space-y-8 text-sm text-slate-300 leading-relaxed max-w-3xl">
        {isPrivacy ? (
          <>
            <section className="space-y-2.5">
              <h3 className="text-lg font-serif font-bold text-white">
                1. Organizational Scope &amp; Multi-City / Multi-State Commitment
              </h3>
              <p>
                {BRAND_IDENTITY.orgNameWithAcronym} is a 501(c)(3) nonprofit organization (EIN {BRAND_IDENTITY.ein}, NPI# {BRAND_IDENTITY.npi}, California Entity {BRAND_IDENTITY.caEntity}, California Registry of Charitable Trusts {BRAND_IDENTITY.caCharitableTrust}) serving communities through Multi-City Service in {BRAND_IDENTITY.multiCityService}, and Multi-State Online programming across {BRAND_IDENTITY.multiStateOnline}. We are committed to safeguarding the dignity, safety, and personal privacy of every youth participant, parent, guardian, counselor, partner agency, and visitor who uses our digital portal at {BRAND_IDENTITY.websiteDisplay}.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-slate-800/80">
              <h3 className="text-lg font-serif font-bold text-white">
                2. Youth Privacy &amp; COPPA / FERPA Alignment
              </h3>
              <p>
                Protecting children, teens, and young adults is foundational to our mission. Participation by minors in counseling referrals, structured life skills classes, court diversion modules, or online sanctuary rooms requires verified parent/guardian authorization or assigned county/school counselor referral. We do not knowingly collect unnecessary personal information from children under 13 without verifiable parental or institutional guardian consent, and we never publicly display minor contact details, addresses, or private disclosures.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-slate-800/80">
              <h3 className="text-lg font-serif font-bold text-white">
                3. Information We Collect &amp; How It Is Used
              </h3>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong className="text-white">Local Browser Preferences:</strong> Personal reflection journals, study notes, Little Tokens milestones, and video playback progress (&ldquo;Continue Watching&rdquo;) are saved locally on your own device via browser storage so you can pick up where you left off without creating an account.
                </li>
                <li>
                  <strong className="text-white">Voluntary Program Inquiries &amp; Referrals:</strong> When a parent, guardian, adult learner, or agency counselor submits an intake form or emails <span className="font-mono text-amber-300">{OFFICIAL_INTAKE_EMAIL}</span>, that information is used solely to coordinate free classes, community resources, or partner referrals.
                </li>
                <li>
                  <strong className="text-white">Authorized Staff &amp; Executive Authentication:</strong> Administrative and Google Workspace tools are strictly gated to verified executive credentials using encrypted authentication tokens. We never store private OAuth tokens in public browser pages or expose server secrets to visitors.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-slate-800/80">
              <h3 className="text-lg font-serif font-bold text-white">
                4. Zero Sale of Data &amp; Strict Confidentiality
              </h3>
              <p>
                {BRAND_IDENTITY.orgNameWithAcronym} does <strong className="text-white">not</strong> sell, rent, trade, or monetize personal data to advertisers, data brokers, or third-party marketers. Our portal enforces search engine de-indexing (<code className="text-amber-300 font-mono text-xs">noindex, nofollow</code>) and role-based access controls so confidential participant records remain private.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-slate-800/80">
              <h3 className="text-lg font-serif font-bold text-white">
                5. Mandatory Safety Reporting &amp; Fraud Protection
              </h3>
              <p>
                To maintain a safe sanctuary, automated threat filters monitor inputs for predatory solicitation, child exploitation, explicit/lewd abuse, harassment, or financial scams. Confirmed safety violations or mandated-reporter disclosures involving imminent harm to a minor are preserved with technical metadata and escalated immediately to appropriate child welfare (DCFS) or law enforcement authorities.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-slate-800/80">
              <h3 className="text-lg font-serif font-bold text-white">
                6. Third-Party Links, Social Media &amp; Official Contact
              </h3>
              <p>
                Our portal links to official {BRAND_IDENTITY.orgNameWithAcronym} social media channels (YouTube, Facebook, X/Twitter, LinkedIn, Instagram, Pinterest) as well as public government and community resources (such as Grants.gov, ProPublica, USDA, HHS, Parks &amp; Recreation, 211, and Zoom/Google Meet). External websites operate under their own privacy practices. {BRAND_IDENTITY.antiImposterNotice}
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-2.5">
              <h3 className="text-lg font-serif font-bold text-white">
                1. Acceptance of Terms
              </h3>
              <p>
                By accessing or using this web application, online curriculum, media library, or related services operated by {BRAND_IDENTITY.orgNameWithAcronym} (&ldquo;{BRAND_IDENTITY.tagline}&rdquo;), you agree to abide by these Terms &amp; Conditions and our Privacy Policy. If you do not agree with these terms, please discontinue use of the portal.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-slate-800/80">
              <h3 className="text-lg font-serif font-bold text-white">
                2. Copyright, Trademarks &amp; Intellectual Property
              </h3>
              <p className="text-white font-medium">
                {BRAND_IDENTITY.copyrightFull}
              </p>
              <p>
                All original written curricula, syllabi, Fruits of the Spirit reflections, Second Chances Academy materials, Plan B life-skills modules, branding, logos, audio/visual media, and organizational names — including <strong className="text-amber-300">{BRAND_IDENTITY.orgNameWithAcronym}</strong> and the tagline <strong className="text-amber-300">{BRAND_IDENTITY.tagline}</strong> — are protected by copyright and trademark rights. You may view and print personal study notes for non-commercial personal or authorized classroom learning, but you may not copy, scrape, redistribute, resell, or misrepresent our materials or identity without prior written permission from {BRAND_IDENTITY.orgName}.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-slate-800/80">
              <h3 className="text-lg font-serif font-bold text-white">
                3. Non-Affiliation &amp; Anti-Imposter Notice
              </h3>
              <p className="p-4 rounded-xl bg-slate-900 border border-amber-500/30 text-amber-100">
                {BRAND_IDENTITY.antiImposterNotice}
              </p>
              <p>
                Always verify official communications against our published identifiers: EIN {BRAND_IDENTITY.ein}, NPI# {BRAND_IDENTITY.npi}, CA Entity {BRAND_IDENTITY.caEntity}, CA Charitable Trusts {BRAND_IDENTITY.caCharitableTrust}, SAM.gov Active (UEI {BRAND_IDENTITY.uei} / CAGE {BRAND_IDENTITY.cage}), D&amp;B · D-U-N-S&reg; Registered, Candid 2026 Platinum Seal, and official domain <span className="font-mono text-amber-300">{BRAND_IDENTITY.websiteDisplay}</span>.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-slate-800/80">
              <h3 className="text-lg font-serif font-bold text-white">
                4. Zero-Tolerance Code of Conduct
              </h3>
              <p>
                This platform is a respectful, safe educational environment for boys, girls, teens, young adults, and families. Users are strictly prohibited from submitting predatory, lewd, abusive, harassing, discriminatory, fraudulent, or malicious content, or attempting unauthorized access to protected administrative portals. Violations result in immediate session termination and security reporting.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-slate-800/80">
              <h3 className="text-lg font-serif font-bold text-white">
                5. Educational &amp; Multi-State Service Disclaimer
              </h3>
              <p>
                Programs offered through Multi-City Service ({BRAND_IDENTITY.multiCityService}) and Multi-State Online classes ({BRAND_IDENTITY.multiStateOnline}) are provided for educational, mentorship, and life-skills enrichment purposes free of charge. Online reflections, media, and resource directories do not replace emergency medical care, licensed clinical psychotherapy, or legal counsel. In an immediate emergency, dial 911; for 24/7 crisis support, dial or text 988. Prospective physical partner venues remain &ldquo;Pending Official MOU / TBA&rdquo; until mutually executed in writing.
              </p>
            </section>
          </>
        )}

        {/* Official Contact & Legal Footer Card */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Official Compliance &amp; Privacy Contact</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a
              href={`mailto:${OFFICIAL_INTAKE_EMAIL}`}
              className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-mono underline underline-offset-4"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{OFFICIAL_INTAKE_EMAIL}</span>
            </a>
            <a
              href={BRAND_IDENTITY.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 font-mono underline underline-offset-4"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{BRAND_IDENTITY.websiteDisplay}</span>
            </a>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {BRAND_IDENTITY.copyrightFull}
          </p>
        </div>
      </div>
    </article>
  );
};
