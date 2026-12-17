import React from "react";
import { ShieldCheck } from "lucide-react";

export const SERVICE_MARK_REG_NUMBER = "02068134";
export const SERVICE_MARK_PDF_URL =
  "/assets/aistudio/Program_Service_Mark_Registration_Output_-_02068134__1__-_Copy_e309db26.pdf";

interface APWTHLogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  showSubtitle?: boolean;
  subtitleText?: string;
  showComplianceBadge?: boolean;
  showTaglineUnderneath?: boolean;
}

export const APWTHLogo: React.FC<APWTHLogoProps> = ({
  size = "md",
  showText = true,
  showSubtitle = true,
  subtitleText = "Second Chances Academy: Teen Talk",
  showComplianceBadge = true,
  showTaglineUnderneath = false,
}) => {
  const dimensions =
    size === "sm"
      ? "w-11 h-11"
      : size === "lg"
      ? "w-20 h-20"
      : "w-16 h-16";

  const tmStampSize =
    size === "sm"
      ? "text-[9px] -top-1 -right-2.5"
      : size === "lg"
      ? "text-[12px] -top-1.5 -right-3.5"
      : "text-[10px] -top-1 -right-3";

  return (
    <div className="inline-flex items-center gap-3.5 select-none">
      {/* Official APWTH Brand & Registered Service Mark Emblem (#02068134) */}
      <div className="flex flex-col items-center shrink-0">
        <a
          href={SERVICE_MARK_PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          title={`Verified Service Mark Registration #${SERVICE_MARK_REG_NUMBER} — Click to view official registration document`}
          aria-label={`A Place Where There's Hope™ Verified Service Mark Registration #${SERVICE_MARK_REG_NUMBER}`}
          className={`${dimensions} group relative rounded-2xl bg-gradient-to-br from-amber-500 via-amber-400 to-cyan-500 p-[2px] shadow-lg shadow-amber-500/20 hover:shadow-amber-400/40 transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300`}
        >
          <div className="w-full h-full rounded-[14px] bg-[#dfb05c] flex items-center justify-center relative overflow-hidden">
            <img
              src="/assets/aistudio/Logo_and_Tagline_ced57d21.jpg"
              alt="A Place Where There's Hope™ (APWTH™) Official Logo — Searching for a second chance at life™"
              className="w-full h-full object-contain"
            />
          </div>

          {/* Clean Letter-Only Superscript TM Mark (No Black Background Ink) */}
          <sup
            aria-hidden="true"
            className={`absolute ${tmStampSize} bg-transparent text-amber-300 font-serif font-bold leading-none tracking-tight pointer-events-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.55)]`}
          >
            TM
          </sup>
        </a>

        {showTaglineUnderneath && (
          <div className="mt-1.5 flex flex-col items-center text-center max-w-[165px] space-y-0.5">
            <span className="text-[10px] font-serif italic text-amber-200/95 leading-tight">
              Searching for a second chance at life™
            </span>
            <a
              href={SERVICE_MARK_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[9.5px] font-mono text-emerald-300 hover:text-emerald-200 underline underline-offset-2 leading-tight transition-colors"
              title="Open Official Service Mark Registration #02068134 PDF"
            >
              <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
              <span>Service Mark #{SERVICE_MARK_REG_NUMBER}</span>
            </a>
          </div>
        )}
      </div>

      {/* Official Company Typography */}
      {showText && (
        <div className="text-left leading-tight">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`font-serif font-bold tracking-tight text-white ${
                size === "sm"
                  ? "text-base"
                  : size === "lg"
                  ? "text-2xl sm:text-3xl"
                  : "text-xl sm:text-2xl"
              }`}
            >
              A Place Where There&apos;s Hope™ (APWTH™)
            </span>
            {showComplianceBadge && (
              <a
                href={SERVICE_MARK_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-emerald-300 hover:text-emerald-200 font-semibold underline-offset-2 hover:underline"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Verified Service Mark #{SERVICE_MARK_REG_NUMBER}</span>
              </a>
            )}
          </div>
          {showSubtitle && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
              <span className="text-xs sm:text-sm font-semibold text-amber-300">
                {subtitleText}
              </span>
              <span className="text-[11px] font-serif italic text-amber-200/80">
                Searching for a second chance at life™
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
