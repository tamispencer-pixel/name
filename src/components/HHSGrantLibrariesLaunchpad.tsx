import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  GraduationCap,
  Briefcase,
  Wrench,
  BookOpen,
  Search,
  ShieldCheck,
  FileSignature,
  Coins,
  Check,
  MapPin,
  ClipboardCheck,
} from "lucide-react";
import { jsPDF } from "jspdf";
import {
  HHS_GRANT_ROOT_CODES,
  HHS_GRANT_PREREQUISITES,
  LA_COUNTY_15_LIBRARIES_HHS,
  POST_HS_THREE_TRACKS,
  type RootCodeCategory,
  type LibraryCorridor,
  type PostHSTrack,
} from "../data/hhsYouthGrantPathwaysData";

const PREREQ_STORAGE_KEY = "apwth_hhs_grant_prereqs_v1";
const LAUNCHPAD_STORAGE_KEY = "apwth_post_hs_tracks_v1";

interface LaunchpadProgressState {
  completedIds: string[];
  awardedIds: string[];
  selectedTrackId: PostHSTrack["id"];
}

interface HHSGrantLibrariesLaunchpadProps {
  mode: "root_codes" | "libraries_15" | "post_hs_tracks";
  isSuper: boolean;
  onOpenMouLetter: () => void;
  onOpenKiosk: () => void;
}

export const HHSGrantLibrariesLaunchpad: React.FC<HHSGrantLibrariesLaunchpadProps> = ({
  mode,
  isSuper,
  onOpenMouLetter,
  onOpenKiosk,
}) => {
  // --- 1. Root Codes & Prerequisites State ---
  const [codeFilter, setCodeFilter] = useState<"all" | RootCodeCategory>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAllBlock, setCopiedAllBlock] = useState(false);

  const [completedPrereqs, setCompletedPrereqs] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(PREREQ_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback to defaults
    }
    return HHS_GRANT_PREREQUISITES.filter((p) => p.defaultCompleted).map((p) => p.id);
  });

  useEffect(() => {
    try {
      localStorage.setItem(PREREQ_STORAGE_KEY, JSON.stringify(completedPrereqs));
    } catch {
      // ignore storage quota errors
    }
  }, [completedPrereqs]);

  // --- 2. 15 LA County Libraries State ---
  const [libraryCorridor, setLibraryCorridor] = useState<LibraryCorridor>("all");
  const [librarySearch, setLibrarySearch] = useState("");
  const [selectedLibraryId, setSelectedLibraryId] = useState<string>(
    LA_COUNTY_15_LIBRARIES_HHS[0].id
  );

  // --- 3. Post-High-School 3-Track Launchpad State ---
  const [launchpadState, setLaunchpadState] = useState<LaunchpadProgressState>(() => {
    try {
      const saved = localStorage.getItem(LAUNCHPAD_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          Array.isArray(parsed.completedIds) &&
          Array.isArray(parsed.awardedIds)
        ) {
          return {
            completedIds: parsed.completedIds,
            awardedIds: parsed.awardedIds,
            selectedTrackId: parsed.selectedTrackId || "trade_school",
          };
        }
      }
    } catch {
      // ignore
    }
    return {
      completedIds: [],
      awardedIds: [],
      selectedTrackId: "trade_school",
    };
  });

  const [tokenToast, setTokenToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LAUNCHPAD_STORAGE_KEY, JSON.stringify(launchpadState));
    } catch {
      // ignore
    }
  }, [launchpadState]);

  const handleCopyText = (id: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleCopyFullGrantCodeBlock = () => {
    const summaryBlock = [
      "A Place Where There's Hope™ (APWTH™) — Searching for a second chance at life™",
      "HHS & LA County Youth Grant Classification Root Codes",
      "----------------------------------------------------------------",
      "IRS 501(c)(3) EIN: 68-0639086 | NPI#: 1770386245 | SAM.gov UEI: VD9SSKVWEF45 | CAGE: 4S0Z2",
      "CA Entity: C2906901 | CA Charitable Trust: CT 0269575 | Service Mark Reg. #02068134",
      "D&B D-U-N-S® Registered | Candid 2026 Platinum Seal | Official Intake: intake@apwth.org",
      "",
      "NAICS Codes: 624110 (Child & Youth Services), 624310 (Vocational/Job Readiness), 611710 (Educational Support), 624190 (Individual & Family Services)",
      "NTEE Codes: O50 (Youth Development), J22 (Job Training), B90 (Educational Services), P30 (Children & Youth Services)",
      "Federal HHS / Workforce ALN (CFDA): 93.550 (Transitional Living), 93.674 (Chafee Transition to Adulthood), 93.556 (Safe & Stable Families), 93.558 (TANF Youth Career), 93.243 (SAMHSA Youth Resilience), 17.259 (WIOA Youth Trade/Job/College)",
      "Multi-City LA County 15-Library × HHS Youth Network (Pending Official MOU / TBA): Lennox, Compton, A C Bilbrew, Paramount, Hawthorne, Woodcrest, View Park, Florence, Graham, Lynwood, Gardena, Lawndale, Carson, East Los Angeles, Diamond Bar.",
      "Post-High-School 3-Track Launchpad: (1) Trade School & Apprenticeships · (2) Get a Job / Direct Employment · (3) Going to College & Financial Aid Bridge.",
    ].join("\n");
    navigator.clipboard?.writeText(summaryBlock).catch(() => {});
    setCopiedAllBlock(true);
    window.setTimeout(() => setCopiedAllBlock(false), 2200);
  };

  const handleExportGrantReadinessPdf = () => {
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const left = 46;
    const width = 520;
    let y = 50;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text("A Place Where There's Hope (APWTH) — HHS Youth Grant Root Codes & Prerequisites", left, y);
    y += 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(
      "Searching for a second chance at life (TM) | 501(c)(3) EIN 68-0639086 | NPI# 1770386245 | UEI VD9SSKVWEF45 | CAGE 4S0Z2",
      left,
      y
    );
    y += 14;
    doc.text(
      "CA C2906901 | CT 0269575 | Service Mark #02068134 | D&B D-U-N-S Registered | Candid 2026 Platinum | intake@apwth.org",
      left,
      y
    );
    y += 22;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("1. HHS Youth Grant Root Codes (NAICS · NTEE · Federal CFDA/ALN)", left, y);
    y += 15;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    for (const item of HHS_GRANT_ROOT_CODES) {
      if (y > 720) {
        doc.addPage();
        y = 50;
      }
      const line = `[${item.categoryLabel}] ${item.code} — ${item.title}: ${item.purpose}`;
      const wrapped = doc.splitTextToSize(line, width);
      doc.text(wrapped, left, y);
      y += wrapped.length * 11.5 + 3;
    }

    y += 12;
    if (y > 680) {
      doc.addPage();
      y = 50;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("2. HHS & LA County Agency Grant Prerequisites Checklist", left, y);
    y += 15;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    for (const p of HHS_GRANT_PREREQUISITES) {
      if (y > 720) {
        doc.addPage();
        y = 50;
      }
      const checked = completedPrereqs.includes(p.id) ? "[READY]" : "[ACTION]";
      const wrapped = doc.splitTextToSize(
        `${checked} ${p.stepNumber}. ${p.title} (${p.authority}) — ${p.statusNote}`,
        width
      );
      doc.text(wrapped, left, y);
      y += wrapped.length * 11.5 + 4;
    }

    y += 12;
    if (y > 680) {
      doc.addPage();
      y = 50;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("3. 15 LA County Libraries × HHS Youth Network (Pending Official MOU / TBA)", left, y);
    y += 15;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    for (const lib of LA_COUNTY_15_LIBRARIES_HHS) {
      if (y > 720) {
        doc.addPage();
        y = 50;
      }
      const wrapped = doc.splitTextToSize(
        `${lib.branchNumber}. ${lib.name} (${lib.city}) — ${lib.youthLaunchpadFocus} [${lib.status}]`,
        width
      );
      doc.text(wrapped, left, y);
      y += wrapped.length * 11.5 + 3;
    }

    y += 12;
    if (y > 680) {
      doc.addPage();
      y = 50;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("4. Post-High-School 3-Track Youth Launchpad", left, y);
    y += 15;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    for (const track of POST_HS_THREE_TRACKS) {
      if (y > 720) {
        doc.addPage();
        y = 50;
      }
      const wrapped = doc.splitTextToSize(
        `${track.trackNumber}: ${track.title} (${track.fundingCodeMatch}) — ${track.subtitle}`,
        width
      );
      doc.text(wrapped, left, y);
      y += wrapped.length * 11.5 + 5;
    }

    doc.save("APWTH_HHS_Grant_Root_Codes_15_Libraries_Launchpad.pdf");
  };

  const togglePrerequisite = (id: string) => {
    setCompletedPrereqs((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleMilestone = (milestoneId: string, title: string, reward: number) => {
    setLaunchpadState((prev) => {
      const isDone = prev.completedIds.includes(milestoneId);
      const nextCompleted = isDone
        ? prev.completedIds.filter((id) => id !== milestoneId)
        : [...prev.completedIds, milestoneId];

      let nextAwarded = prev.awardedIds;
      if (!isDone && !prev.awardedIds.includes(milestoneId)) {
        nextAwarded = [...prev.awardedIds, milestoneId];
        window.dispatchEvent(
          new CustomEvent("earn-little-tokens", {
            detail: {
              amount: reward,
              reason: `Post-HS Launchpad: ${title}`,
            },
          })
        );
        setTokenToast(`+${reward} Little Tokens earned for "${title}"`);
        window.setTimeout(() => setTokenToast(null), 3200);
      }

      return {
        ...prev,
        completedIds: nextCompleted,
        awardedIds: nextAwarded,
      };
    });
  };

  const filteredCodes = useMemo(
    () =>
      codeFilter === "all"
        ? HHS_GRANT_ROOT_CODES
        : HHS_GRANT_ROOT_CODES.filter((c) => c.category === codeFilter),
    [codeFilter]
  );

  const filteredLibraries = useMemo(() => {
    const q = librarySearch.trim().toLowerCase();
    return LA_COUNTY_15_LIBRARIES_HHS.filter((lib) => {
      const corridorMatch = libraryCorridor === "all" || lib.corridor === libraryCorridor;
      if (!corridorMatch) return false;
      if (!q) return true;
      return (
        lib.name.toLowerCase().includes(q) ||
        lib.city.toLowerCase().includes(q) ||
        lib.hhsProgramAlignment.toLowerCase().includes(q) ||
        lib.youthLaunchpadFocus.toLowerCase().includes(q)
      );
    });
  }, [libraryCorridor, librarySearch]);

  const selectedLibrary =
    LA_COUNTY_15_LIBRARIES_HHS.find((lib) => lib.id === selectedLibraryId) ||
    LA_COUNTY_15_LIBRARIES_HHS[0];

  const activeTrack =
    POST_HS_THREE_TRACKS.find((t) => t.id === launchpadState.selectedTrackId) ||
    POST_HS_THREE_TRACKS[0];

  const prereqPct = Math.round(
    (completedPrereqs.length / HHS_GRANT_PREREQUISITES.length) * 100
  );

  const totalMilestones = POST_HS_THREE_TRACKS.reduce(
    (acc, t) => acc + t.milestones.length,
    0
  );

  // =========================================================================
  // VIEW A: HHS GRANT ROOT CODES & AGENCY PARTNERSHIP PREREQUISITES
  // =========================================================================
  if (mode === "root_codes") {
    return (
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
              Department of Health &amp; Human Services (HHS) · Youth Grant Readiness Toolkit
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
              HHS Grant Root Codes &amp; Agency Partnership Prerequisites
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Verified federal, state, and LA County classification codes required to apply for HHS youth grants and formalize partnerships across the 15 LA County Libraries and post-high-school youth pathways.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyFullGrantCodeBlock}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
            >
              {copiedAllBlock ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Copied Grant Code Block</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-amber-300" />
                  <span>Copy All Root Codes</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExportGrantReadinessPdf}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export Grant Packet PDF</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: `All Root Codes (${HHS_GRANT_ROOT_CODES.length})` },
              { id: "entity", label: "Entity IDs (EIN / NPI / UEI)" },
              { id: "naics", label: "NAICS Youth & Workforce" },
              { id: "ntee", label: "NTEE Nonprofit Codes" },
              { id: "cfda_aln", label: "Federal HHS CFDA / ALN" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCodeFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                codeFilter === tab.id
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Root Codes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCodes.map((item) => (
            <div
              key={item.id}
              className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    {item.categoryLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(item.id, item.copyValue)}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-300 hover:text-amber-200 cursor-pointer"
                    title={`Copy ${item.copyValue}`}
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="text-lg font-mono font-bold text-white tabular-nums">
                  {item.code}
                </div>
                <div className="text-sm font-semibold text-emerald-300 leading-snug">
                  {item.title}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.purpose}</p>
              </div>

              <div className="pt-2 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
                {item.agencyOrRegistry}
              </div>
            </div>
          ))}
        </div>

        {/* Interactive HHS & LA County Grant Prerequisites Checklist */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-mono uppercase font-semibold">
                <ClipboardCheck className="w-4 h-4" />
                <span>Department of Health &amp; Human Services Grant &amp; Partnership Prerequisites</span>
              </div>
              <h4 className="text-lg font-serif font-bold text-white">
                8-Step HHS Youth Grant &amp; Library Partnership Compliance Checklist
              </h4>
              <p className="text-xs text-slate-400">
                Track every required federal, California, and LA County prerequisite before submitting youth grant proposals or executing library MOUs. Progress saves automatically in your browser.
              </p>
            </div>

            <div className="shrink-0 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 min-w-[180px]">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-400">Readiness</span>
                <span className="font-mono font-bold text-emerald-400 tabular-nums">
                  {completedPrereqs.length}/{HHS_GRANT_PREREQUISITES.length} ({prereqPct}%)
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${prereqPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {HHS_GRANT_PREREQUISITES.map((prereq) => {
              const checked = completedPrereqs.includes(prereq.id);
              return (
                <div
                  key={prereq.id}
                  className={`p-4 rounded-xl border transition ${
                    checked
                      ? "bg-emerald-950/20 border-emerald-500/40"
                      : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => togglePrerequisite(prereq.id)}
                      aria-label={`Mark prerequisite ${prereq.title} as ${
                        checked ? "incomplete" : "complete"
                      }`}
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition cursor-pointer ${
                        checked
                          ? "bg-emerald-500 border-emerald-400 text-slate-950"
                          : "bg-slate-900 border-slate-600 text-transparent hover:border-amber-400"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </button>

                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-amber-300 font-semibold tabular-nums">
                          Step {prereq.stepNumber} · {prereq.authority}
                        </span>
                        <a
                          href={prereq.portalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-sky-300 hover:text-sky-200 underline underline-offset-2"
                        >
                          <span>{prereq.portalLabel}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      <div
                        className={`text-sm font-semibold leading-snug ${
                          checked ? "text-emerald-200" : "text-white"
                        }`}
                      >
                        {prereq.title}
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {prereq.description}
                      </p>

                      <div className="text-[11px] font-mono text-slate-400 pt-1">
                        Status: {prereq.statusNote}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Official MOU &amp; facility letters remain clearly marked{" "}
                <strong className="text-slate-200">Pending Official MOU / TBA</strong> until mutually signed by agency leadership.
              </span>
            </div>

            {isSuper ? (
              <button
                type="button"
                onClick={onOpenMouLetter}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <FileSignature className="w-4 h-4" />
                <span>Open Official HHS / Library MOU Letter</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenKiosk}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                <span>Youth &amp; Partner Intake Kiosk</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW B: 15 LA COUNTY LIBRARIES × HHS YOUTH NETWORK
  // =========================================================================
  if (mode === "libraries_15") {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-slate-900/90 border border-sky-500/30 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-sky-300 font-semibold">
              15 LA County Libraries × Department of Health &amp; Human Services (HHS) Youth Initiative
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
              15 LA County Library Partner Branches for Post-High-School Youth
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Coordinated across APWTH&apos;s multi-city Los Angeles County footprint (Lennox, Compton, Watts/Willowbrook, Paramount, Inglewood/Hawthorne, South LA, Southeast Gateway, East LA, and Pomona Valley). Lennox community outreach initiated on the 14th; physical branch meeting rooms remain{" "}
              <strong className="text-amber-300">Pending Official MOU / TBA</strong> while online Zoom &amp; Google Meet cohorts run live now.
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs space-y-1.5 shrink-0 min-w-[230px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Target Branches:</span>
              <span className="font-mono font-bold text-white tabular-nums">15 LA County Libraries</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">HHS Grant Codes:</span>
              <span className="font-mono text-emerald-300">NAICS 624110 · ALN 93.550</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Facility Status:</span>
              <span className="font-mono text-amber-300">Pending MOU / TBA</span>
            </div>
          </div>
        </div>

        {/* Search & Corridor Filters */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: "All 15 Libraries" },
                { id: "south_bay_lennox", label: "Lennox / South Bay (6)" },
                { id: "compton_watts", label: "Compton / Watts (4)" },
                { id: "southeast_gateway", label: "Paramount / Gateway (3)" },
                { id: "east_pomona", label: "East LA / Pomona (2)" },
              ] as const
            ).map((cor) => (
              <button
                key={cor.id}
                type="button"
                onClick={() => setLibraryCorridor(cor.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  libraryCorridor === cor.id
                    ? "bg-sky-600 text-white"
                    : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
                }`}
              >
                {cor.label}
              </button>
            ))}
          </div>

          <div className="relative md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={librarySearch}
              onChange={(e) => setLibrarySearch(e.target.value)}
              placeholder="Search branch, city, or track..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-sky-400 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 outline-none"
            />
          </div>
        </div>

        {/* Selected Library Focus Detail Banner */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-sky-300 font-bold">
                Branch #{selectedLibrary.branchNumber} of 15
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300">{selectedLibrary.corridorLabel}</span>
              <span className="text-slate-600">·</span>
              <span className="text-amber-300 font-semibold">{selectedLibrary.status}</span>
            </div>
            <h4 className="text-lg font-serif font-bold text-white">
              {selectedLibrary.name} — {selectedLibrary.city}
            </h4>
            <p className="text-xs text-slate-300">
              <strong className="text-slate-100">Address:</strong> {selectedLibrary.addressNote}{" "}
              · <strong className="text-slate-100">HHS Alignment:</strong>{" "}
              {selectedLibrary.hhsProgramAlignment}
            </p>
            <p className="text-xs text-emerald-300">
              <strong className="text-emerald-200">Post-High-School Youth Focus:</strong>{" "}
              {selectedLibrary.youthLaunchpadFocus}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="https://lacountylibrary.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-400" />
              <span>LA County Library Portal</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
            <button
              type="button"
              onClick={isSuper ? onOpenMouLetter : onOpenKiosk}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <FileSignature className="w-3.5 h-3.5" />
              <span>{isSuper ? "Prepare Branch MOU Letter" : "Join Youth Waitlist / Intake"}</span>
            </button>
          </div>
        </div>

        {/* 15 Library Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLibraries.map((lib) => {
            const isSelected = lib.id === selectedLibrary.id;
            return (
              <button
                key={lib.id}
                type="button"
                onClick={() => setSelectedLibraryId(lib.id)}
                className={`text-left p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? "bg-slate-900 border-sky-400 ring-1 ring-sky-400/30"
                    : "bg-slate-950/85 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-sky-300 font-bold tabular-nums">
                      LA County Library #{lib.branchNumber}
                    </span>
                    <span
                      className={
                        lib.isFlagshipOutreach
                          ? "text-emerald-300 font-semibold"
                          : "text-amber-300/90"
                      }
                    >
                      {lib.isFlagshipOutreach ? "Flagship · Pending MOU" : "Pending MOU / TBA"}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-white leading-snug">{lib.name}</div>

                  <div className="text-xs text-slate-400 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                    <span>{lib.addressNote}</span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {lib.hhsProgramAlignment}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-800/90 text-[11px] text-emerald-300 font-medium">
                  {lib.youthLaunchpadFocus}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW C: POST-HIGH-SCHOOL 3-TRACK LAUNCHPAD (TRADE · JOB · COLLEGE)
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-semibold">
            Right Out of High School · 3 Proven Next-Step Pathways (HHS × 15 LA County Libraries)
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
            Post-High-School 3-Track Youth Launchpad
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            As soon as a student graduates high school, APWTH&apos;s HHS &amp; Library Youth network guides them immediately into{" "}
            <strong className="text-amber-300">Track 1: Trade School</strong>,{" "}
            <strong className="text-emerald-300">Track 2: Get a Job</strong>, or{" "}
            <strong className="text-sky-300">Track 3: Going to College</strong>. Check off readiness milestones below to earn{" "}
            <strong className="text-amber-200">+15 Little Tokens</strong> per step.
          </p>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs shrink-0 min-w-[210px] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Steps Completed:</span>
            <span className="font-mono font-bold text-emerald-400 tabular-nums">
              {launchpadState.completedIds.length} / {totalMilestones}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Tokens Earned:</span>
            <span className="font-mono font-bold text-amber-300 tabular-nums flex items-center gap-1">
              <Coins className="w-3.5 h-3.5" />
              {launchpadState.awardedIds.length * 15}
            </span>
          </div>
        </div>
      </div>

      {tokenToast && (
        <div className="bg-amber-500/15 border border-amber-400/50 rounded-xl px-4 py-3 text-xs text-amber-200 font-semibold flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{tokenToast}</span>
        </div>
      )}

      {/* 3-Track Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {POST_HS_THREE_TRACKS.map((track) => {
          const isSelected = track.id === activeTrack.id;
          const trackDone = track.milestones.filter((m) =>
            launchpadState.completedIds.includes(m.id)
          ).length;

          const Icon =
            track.id === "trade_school"
              ? Wrench
              : track.id === "get_a_job"
              ? Briefcase
              : GraduationCap;

          const activeBorder =
            track.accentColor === "amber"
              ? "border-amber-400 bg-slate-900 ring-1 ring-amber-400/30"
              : track.accentColor === "emerald"
              ? "border-emerald-400 bg-slate-900 ring-1 ring-emerald-400/30"
              : "border-sky-400 bg-slate-900 ring-1 ring-sky-400/30";

          const iconColor =
            track.accentColor === "amber"
              ? "text-amber-300"
              : track.accentColor === "emerald"
              ? "text-emerald-300"
              : "text-sky-300";

          return (
            <button
              key={track.id}
              type="button"
              onClick={() =>
                setLaunchpadState((prev) => ({ ...prev, selectedTrackId: track.id }))
              }
              className={`text-left p-5 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-3 ${
                isSelected
                  ? activeBorder
                  : "bg-slate-950/90 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-[11px] font-mono uppercase font-bold ${iconColor}`}>
                    {track.trackNumber}
                  </span>
                  <Icon className={`w-5 h-5 ${iconColor}`} />
                </div>
                <div className="text-base font-serif font-bold text-white leading-snug">
                  {track.shortTitle}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{track.subtitle}</p>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400">Readiness Progress</span>
                <span className="text-white font-bold tabular-nums">
                  {trackDone}/{track.milestones.length} steps
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Track Detailed Action Plan */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1.5">
            <div className="text-xs font-mono text-amber-300 font-semibold">
              {activeTrack.trackNumber} · {activeTrack.fundingCodeMatch}
            </div>
            <h4 className="text-xl font-serif font-bold text-white">{activeTrack.title}</h4>
            <p className="text-xs text-slate-300">{activeTrack.immediateTimeline}</p>
          </div>

          <button
            type="button"
            onClick={onOpenKiosk}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer shrink-0"
          >
            Enroll in This Post-HS Track
          </button>
        </div>

        {/* Key Pathways + Official Free Portals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <h5 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Included Zero-Cost Youth Pathways
            </h5>
            <ul className="space-y-2">
              {activeTrack.keyPathways.map((pathway, idx) => (
                <li
                  key={idx}
                  className="text-xs text-slate-200 flex items-start gap-2 bg-slate-900/70 border border-slate-800/80 rounded-xl p-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{pathway}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h5 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
              Official California &amp; Federal Partner Portals
            </h5>
            <div className="space-y-2.5">
              {activeTrack.officialResources.map((res, idx) => (
                <a
                  key={idx}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-400/50 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{res.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  </div>
                  <div className="text-[11px] font-mono text-emerald-300 mt-1">
                    {res.costNote}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Graduation Readiness Checklist */}
        <div className="space-y-3 pt-2 border-t border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h5 className="text-sm font-serif font-bold text-white">
              Graduation Readiness Checklist ({activeTrack.shortTitle})
            </h5>
            <span className="text-[11px] font-mono text-amber-300">
              Each completed milestone earns +15 Little Tokens
            </span>
          </div>

          <div className="space-y-2.5">
            {activeTrack.milestones.map((m) => {
              const isDone = launchpadState.completedIds.includes(m.id);
              const isAwarded = launchpadState.awardedIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleMilestone(m.id, m.title, m.tokenReward)}
                  className={`w-full text-left p-4 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                    isDone
                      ? "bg-emerald-950/25 border-emerald-500/40"
                      : "bg-slate-900/70 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                      isDone
                        ? "bg-emerald-500 border-emerald-400 text-slate-950"
                        : "bg-slate-950 border-slate-600 text-transparent"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-xs sm:text-sm font-semibold ${
                          isDone ? "text-emerald-200 line-through" : "text-white"
                        }`}
                      >
                        {m.title}
                      </span>
                      <span className="text-[11px] font-mono text-amber-300 shrink-0">
                        {isAwarded ? "Earned +15 Tokens" : `+${m.tokenReward} Tokens`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{m.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
