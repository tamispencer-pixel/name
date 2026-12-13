import React from "react";
import { ShieldCheck } from "lucide-react";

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
  subtitleText = "Second Chances Academy: Teen Talk, Expressions & Voices",
  showComplianceBadge = true,
  showTaglineUnderneath = false,
}) => {
  const dimensions =
    size === "sm"
      ? "w-11 h-11"
      : size === "lg"
      ? "w-20 h-20"
      : "w-14 h-14";

  return (
    <div className="inline-flex items-center gap-3.5 select-none">
      {/* Official APWTH Emblem: Stylus Holding a Tripod with tagline underneath "Searching for a second chance at life?" */}
      <div className="flex flex-col items-center shrink-0">
        <div
          className={`${dimensions} relative rounded-2xl bg-gradient-to-br from-amber-500 via-amber-400 to-cyan-500 p-[2px] shadow-lg shadow-amber-500/20`}
        >
          <div className="w-full h-full rounded-[14px] bg-[#dfb05c] flex items-center justify-center relative overflow-hidden">
            <img
              src="/assets/aistudio/Logo_and_Tagline_ced57d21.jpg"
              alt="A Place Where There's Hope™ (APWTH™) — Searching for a second chance at life™"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
        {showTaglineUnderneath && (
          <span className="mt-1 text-[10px] font-serif italic text-amber-200/90 text-center max-w-[155px] leading-tight">
            Searching for a second chance at life™
          </span>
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
              <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Multi-State 501(c)(3) Compliant</span>
              </span>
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
