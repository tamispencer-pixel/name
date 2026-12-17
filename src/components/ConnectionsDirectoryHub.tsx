import React, { useState, useEffect } from "react";
import {
  Plug,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Search,
  RefreshCw,
  Building2,
  Landmark,
  HeartHandshake,
  Utensils,
  TreePine,
  Shirt,
  FileSignature,
  Tv,
  Music,
  BookOpen,
  Video,
  Coins,
  MapPin,
  ShieldCheck,
  KeyRound,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Zap,
  Lock
} from "lucide-react";
import {
  ZOOM_JOIN_URL,
  TUESDAY_MEET_URL,
  GOOGLE_CLASSROOM_CODES,
  OFFICIAL_INTAKE_EMAIL
} from "../data/classMeetingData";
import { APWTHLogo } from "./APWTHLogo";
import { isSuperAdmin } from "../lib/authRoles";
import { OfficialMOURegistryPanel } from "./OfficialMOURegistryPanel";

interface ConnectionsDirectoryHubProps {
  currentUser: any;
  accessToken: string | null;
  onRequireAuth: () => void;
  onNavigateTab: (tab: string) => void;
  onOpenEnrollment: () => void;
}

interface IntegrationStatusResponse {
  timestamp: string;
  appDomain: string;
  services: {
    geminiAI: { connected: boolean; model: string; note: string };
    zapierWebhook: {
      connected: boolean;
      endpoint: string;
      mouEndpoint?: string;
      setupHint?: string;
    };
    dailyScheduler: { connected: boolean; endpoint: string };
    grantsGovPublicApi: { connected: boolean; cost: string; endpoint: string };
    proPublicaNonprofitApi: { connected: boolean; cost: string; endpoint: string };
  };
}

interface GrantHit {
  id: string;
  number: string;
  title: string;
  agency: string;
  agencyCode: string;
  status: string;
  openDate: string;
  closeDate: string;
  cfdaList: string[];
  url: string;
}

interface NonprofitHit {
  ein: string;
  rawEin: string;
  name: string;
  city: string;
  state: string;
  subsectionCode: number | null;
  profileUrl: string;
}

type AgencyCategory =
  | "all"
  | "parks"
  | "food"
  | "hhs"
  | "dcfs"
  | "voa"
  | "grants"
  | "financial"
  | "clothing";

interface AgencyPortal {
  id: string;
  category: Exclude<AgencyCategory, "all">;
  categoryLabel: string;
  name: string;
  description: string;
  url: string;
  cost: string;
  connectionType: string;
  needsSignature: boolean;
}

const EXTERNAL_AGENCY_PORTALS: AgencyPortal[] = [
  {
    id: "parks-lacounty",
    category: "parks",
    categoryLabel: "Parks & Recreation",
    name: "LA County Department of Parks & Recreation — Youth Programs",
    description:
      "After-school recreation, regional teen centers, sports leagues, and facility permit / MOU coordination for youth programming.",
    url: "https://parks.lacounty.gov/",
    cost: "Free Public Portal",
    connectionType: "Facility Permit & MOU Coordination",
    needsSignature: true
  },
  {
    id: "parks-cityla",
    category: "parks",
    categoryLabel: "Parks & Recreation",
    name: "City of Los Angeles Recreation & Parks (Youth & Teen Centers)",
    description:
      "Youth sports, Safe Summer Parks, camp scholarships, and municipal community center partnership requests.",
    url: "https://www.laparks.org/",
    cost: "Free Public Portal",
    connectionType: "Public Portal & Facility Request",
    needsSignature: true
  },
  {
    id: "food-usda-fns",
    category: "food",
    categoryLabel: "Department of Food & Nutrition",
    name: "USDA Food & Nutrition Service (FNS) — Youth & Community Meals",
    description:
      "Summer Food Service Program, Child and Adult Care Food Program (CACFP), and SNAP / nutrition education partnerships.",
    url: "https://www.fns.usda.gov/",
    cost: "Free Federal Portal",
    connectionType: "Agency Application & Sponsor Agreement",
    needsSignature: true
  },
  {
    id: "food-getcalfresh",
    category: "food",
    categoryLabel: "Department of Food & Nutrition",
    name: "CalFresh & LA Regional Food Bank Pantry Network",
    description:
      "Immediate zero-cost family food assistance, grocery distributions, and nutrition benefits intake referrals.",
    url: "https://www.lafoodbank.org/",
    cost: "Free Referral & Pantry Access",
    connectionType: "Direct Referral & Partner Agency",
    needsSignature: false
  },
  {
    id: "hhs-federal",
    category: "hhs",
    categoryLabel: "Health & Human Services",
    name: "U.S. Department of Health & Human Services (HHS)",
    description:
      "Federal youth resilience, behavioral health, family stabilization grants, and SAMHSA community support directories.",
    url: "https://www.hhs.gov/",
    cost: "Free Public & Grants Portal",
    connectionType: "Federal Grants & Agency Portal",
    needsSignature: true
  },
  {
    id: "hhs-county-dpss",
    category: "hhs",
    categoryLabel: "Health & Human Services",
    name: "County Health & Human Services / DPSS Youth & Family Support",
    description:
      "County health services, Lennox corridor community outreach coordination, and family benefits navigation.",
    url: "https://dpss.lacounty.gov/",
    cost: "Free County Portal",
    connectionType: "Pending Official MOU (TBA)",
    needsSignature: true
  },
  {
    id: "dcfs-lacounty",
    category: "dcfs",
    categoryLabel: "Dept. of Children & Family Services",
    name: "LA County DCFS — Transition Age Youth & Family Preservation",
    description:
      "Assigned county social worker referrals, Independent Living Program (ILP) support, and supervised youth mentorship.",
    url: "https://dcfs.lacounty.gov/",
    cost: "Free Public Portal",
    connectionType: "Assigned Counselor Referral & MOU",
    needsSignature: true
  },
  {
    id: "dcfs-cdss",
    category: "dcfs",
    categoryLabel: "Dept. of Children & Family Services",
    name: "California Department of Social Services (CDSS) — Youth & Childcare",
    description:
      "Statewide foster youth resources, childcare subsidy directories, and multi-county compliance guidelines.",
    url: "https://www.cdss.ca.gov/",
    cost: "Free State Portal",
    connectionType: "State Compliance & Referral Directory",
    needsSignature: false
  },
  {
    id: "voa-national",
    category: "voa",
    categoryLabel: "Volunteers of America",
    name: "Volunteers of America (VOA) — Youth, Housing & Reentry",
    description:
      "National nonprofit collaboration for youth housing stability, mentoring, veterans families, and community recovery.",
    url: "https://www.voa.org/",
    cost: "Free Partner Lookup",
    connectionType: "501(c)(3) Nonprofit MOU Partner",
    needsSignature: true
  },
  {
    id: "voa-la",
    category: "voa",
    categoryLabel: "Volunteers of America",
    name: "Volunteers of America Los Angeles (VOALA)",
    description:
      "Regional Los Angeles family shelter navigation, youth pathways, Head Start, and community reentry referral partner.",
    url: "https://voala.org/",
    cost: "Free Local Portal",
    connectionType: "Regional Referral & Collaboration",
    needsSignature: true
  },
  {
    id: "fin-fdic",
    category: "financial",
    categoryLabel: "Financial Institutions",
    name: "FDIC Money Smart — Youth & Young Adult Financial Literacy",
    description:
      "Free official FDIC banking, budgeting, savings, and anti-fraud curriculum integrated with Plan B Life Skills.",
    url: "https://www.fdic.gov/resources/consumers/money-smart/index.html",
    cost: "100% Free Curriculum & Tools",
    connectionType: "Open Public Financial Education",
    needsSignature: false
  },
  {
    id: "fin-credit-unions",
    category: "financial",
    categoryLabel: "Financial Institutions",
    name: "MyCreditUnion.gov & CDFI Nonprofit Banking Locator",
    description:
      "Find federally insured community credit unions and low-fee nonprofit / youth starter savings accounts (no broker fees).",
    url: "https://mycreditunion.gov/",
    cost: "Free Official Locator",
    connectionType: "Institution Account Opening (Requires Signature)",
    needsSignature: true
  },
  {
    id: "grants-sam",
    category: "grants",
    categoryLabel: "Grants & Funding",
    name: "SAM.gov & Grants.gov Nonprofit Entity Portal",
    description:
      "Federal grant eligibility & registration portal. Uses APWTH EIN 68-0639086, UEI VD9SSKVWEF45, and CAGE 4S0Z2.",
    url: "https://sam.gov/",
    cost: "100% Free Federal Registration",
    connectionType: "Live Search Below · Filing Requires Authorized Signer",
    needsSignature: true
  },
  {
    id: "grants-ca",
    category: "grants",
    categoryLabel: "Grants & Funding",
    name: "California Grants Portal (grants.ca.gov)",
    description:
      "State of California zero-cost aggregator for youth development, nutrition, recreation, and nonprofit infrastructure grants.",
    url: "https://www.grants.ca.gov/",
    cost: "Free State Portal",
    connectionType: "Open Discovery · Submission Requires 501(c)(3) Signer",
    needsSignature: true
  },
  {
    id: "clothing-211",
    category: "clothing",
    categoryLabel: "Clothing & Youth Essentials",
    name: "211 LA / Statewide Clothing, School Uniforms & Basic Needs",
    description:
      "Free real-time directory for youth school uniforms, interview attire, hygiene kits, and emergency family essentials.",
    url: "https://211la.org/",
    cost: "100% Free Referral Network",
    connectionType: "Open Referral & Community Intake",
    needsSignature: false
  },
  {
    id: "clothing-assistance",
    category: "clothing",
    categoryLabel: "Clothing & Youth Essentials",
    name: "Assistance League Operation School Bell & Goodwill Youth Vouchers",
    description:
      "Partner community clothing closets providing new school clothing, shoes, backpacks, and interview outfits for youth.",
    url: "https://www.assistanceleague.org/",
    cost: "Free via Partner Referral",
    connectionType: "School / Counselor Clothing Voucher",
    needsSignature: true
  }
];

export const ConnectionsDirectoryHub: React.FC<ConnectionsDirectoryHubProps> = ({
  currentUser,
  accessToken,
  onRequireAuth,
  onNavigateTab,
  onOpenEnrollment
}) => {
  const [statusData, setStatusData] = useState<IntegrationStatusResponse | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);

  const [agencyFilter, setAgencyFilter] = useState<AgencyCategory>("all");

  // Live Grants.gov Search State
  const [grantKeyword, setGrantKeyword] = useState("youth mentorship nutrition");
  const [grantResults, setGrantResults] = useState<GrantHit[]>([]);
  const [grantHitCount, setGrantHitCount] = useState<number>(0);
  const [isSearchingGrants, setIsSearchingGrants] = useState(false);
  const [grantError, setGrantError] = useState<string | null>(null);

  // Live ProPublica Nonprofit Search State
  const [nonprofitQuery, setNonprofitQuery] = useState("Volunteers of America");
  const [nonprofitResults, setNonprofitResults] = useState<NonprofitHit[]>([]);
  const [nonprofitTotal, setNonprofitTotal] = useState<number>(0);
  const [isSearchingNonprofits, setIsSearchingNonprofits] = useState(false);
  const [nonprofitError, setNonprofitError] = useState<string | null>(null);

  const fetchIntegrationStatus = async () => {
    setIsLoadingStatus(true);
    try {
      const res = await fetch("/api/integrations/status");
      if (res.ok) {
        const data = await res.json();
        setStatusData(data);
      }
    } catch {
      // Ignore transient load error
    } finally {
      setIsLoadingStatus(false);
    }
  };

  const runGrantSearch = async (overrideKeyword?: string) => {
    const kw = (overrideKeyword ?? grantKeyword).trim();
    if (!kw) return;
    if (overrideKeyword) setGrantKeyword(overrideKeyword);
    setIsSearchingGrants(true);
    setGrantError(null);
    try {
      const res = await fetch("/api/integrations/grants-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: kw, rows: 6 })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to fetch Grants.gov opportunities");
      setGrantResults(Array.isArray(data.results) ? data.results : []);
      setGrantHitCount(Number(data.hitCount || 0));
    } catch (err: any) {
      setGrantError(err.message || "Grants.gov search error");
    } finally {
      setIsSearchingGrants(false);
    }
  };

  const runNonprofitSearch = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? nonprofitQuery).trim();
    if (!q) return;
    if (overrideQuery) setNonprofitQuery(overrideQuery);
    setIsSearchingNonprofits(true);
    setNonprofitError(null);
    try {
      const res = await fetch(
        `/api/integrations/nonprofits-search?q=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to query ProPublica Nonprofit API");
      setNonprofitResults(Array.isArray(data.results) ? data.results : []);
      setNonprofitTotal(Number(data.totalResults || 0));
    } catch (err: any) {
      setNonprofitError(err.message || "Nonprofit directory error");
    } finally {
      setIsSearchingNonprofits(false);
    }
  };

  useEffect(() => {
    fetchIntegrationStatus();
    runGrantSearch("youth mentorship nutrition");
    runNonprofitSearch("Volunteers of America");
  }, []);

  const filteredAgencies =
    agencyFilter === "all"
      ? EXTERNAL_AGENCY_PORTALS
      : EXTERNAL_AGENCY_PORTALS.filter((a) => a.category === agencyFilter);

  const internalAppModules = [
    {
      id: "videos",
      title: "Videos & Continue Watching",
      subtitle: "Explorer Taxonomy, Video Classes & Saved Progress",
      icon: Tv,
      accent: "text-amber-400",
      actionLabel: "Open Videos",
      onClick: () => onNavigateTab("cinema")
    },
    {
      id: "music",
      title: "Music Studio & Songwriting",
      subtitle: "Lyric Drafting, Inspiration Prompts & Spoken Expression",
      icon: Music,
      accent: "text-purple-400",
      actionLabel: "Open Music",
      onClick: () => onNavigateTab("music")
    },
    {
      id: "writings",
      title: "Writings, Syllabus & Reflections",
      subtitle: "Curriculum Library, Phonics, Encyclopedias & Journals",
      icon: BookOpen,
      accent: "text-indigo-400",
      actionLabel: "Open Library",
      onClick: () => onNavigateTab("educational_library")
    },
    {
      id: "classes",
      title: "Classes, Zoom, Meet & Classroom",
      subtitle: "Tuesday 6 PM PST Live Sanctuary + 6 Classrooms",
      icon: Video,
      accent: "text-emerald-400",
      actionLabel: "Open Classes",
      onClick: () => onNavigateTab("class_meeting")
    },
    {
      id: "tokens",
      title: "Little Tokens & Leaderboard",
      subtitle: "Youth Life Skills Milestones & Recognition Board",
      icon: Coins,
      accent: "text-yellow-400",
      actionLabel: "Open Leaderboard",
      onClick: () => onNavigateTab("leaderboard")
    },
    {
      id: "maps",
      title: "Parks, Libraries & Google Maps",
      subtitle: "Regional Sites, Directions & Outreach Pins",
      icon: MapPin,
      accent: "text-sky-400",
      actionLabel: "Open Map",
      onClick: () => onNavigateTab("maps")
    },
    {
      id: "community",
      title: "Community & Childcare Hub",
      subtitle: "Youth Programs, Family Assistance & Intakes",
      icon: HeartHandshake,
      accent: "text-emerald-300",
      actionLabel: "Open Community",
      onClick: () => onNavigateTab("community")
    },
    {
      id: "workspace",
      title: "Google Workspace Suite",
      subtitle: "Docs, Slides, Calendar, Sheets, Tasks, Meet & Forms",
      icon: Sparkles,
      accent: "text-blue-400",
      actionLabel: "Open Workspace",
      onClick: () => onNavigateTab("workspace_suite")
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <APWTHLogo size="md" showText={false} />
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                Zero-Cost Public APIs · Cross-App Integration · Multi-State 501(c)(3)
              </div>
              <h2 className="text-2xl font-serif font-bold text-white">
                APIs, Agency Connections, Funding &amp; Signing Center
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                Unified command directory connecting your videos, music, writings, classes, Zoom/Meet, Little Tokens, and Google Workspace with free public portals for Parks &amp; Recreation, Food &amp; Nutrition, HHS, DCFS, Volunteers of America, Financial Institutions, Grants, and Clothing.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!currentUser ? (
              <button
                type="button"
                onClick={onRequireAuth}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Sign In to Connect Google APIs</span>
              </button>
            ) : (
              <div className="px-3.5 py-2 rounded-xl bg-slate-950 border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="font-mono">
                  Signed in: {currentUser.email} {accessToken ? "(OAuth Active)" : ""}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={fetchIntegrationStatus}
              className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingStatus ? "animate-spin" : ""}`} />
              <span>Refresh Status</span>
            </button>
          </div>
        </div>
      </section>

      {/* 1. Live System & API Status Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-mono uppercase tracking-wider text-amber-300 font-bold flex items-center gap-2">
            <Plug className="w-4 h-4" />
            <span>1. Live API, Token &amp; Integration Status (Free of Charge)</span>
          </h3>
          <span className="text-xs text-slate-400">
            Server secrets stay safely off the browser
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Firebase Auth & Firestore */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Firebase Auth &amp; Firestore DB</span>
              <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Connected
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Handles sign-in, youth inquiry security rules, and confidential counselor records.
            </p>
          </div>

          {/* Google Workspace OAuth */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Google Workspace OAuth (10 APIs)</span>
              {accessToken ? (
                <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Token Active
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onRequireAuth}
                  className="text-[11px] font-mono text-amber-300 hover:underline cursor-pointer"
                >
                  Sign In Required
                </button>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Gmail, Drive, Docs, Slides, Calendar, Sheets, Tasks, Meet, Forms &amp; Classroom.
            </p>
          </div>

          {/* Google Maps Platform */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Google Maps &amp; Places Explorer</span>
              <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Connected
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Maps Lennox Library, regional parks, and youth referral locations with directions.
            </p>
          </div>

          {/* Gemini Server AI */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Server AI Proxy (gemini-4-hydrogen)</span>
              <span
                className={`text-[11px] font-mono flex items-center gap-1 ${
                  statusData?.services.geminiAI.connected ? "text-emerald-400" : "text-amber-300"
                }`}
              >
                {statusData?.services.geminiAI.connected ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Active
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5" /> Fallback Ready
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Powers Turn to Talk chat, audio transcription, devotionals, and music prompts.
            </p>
          </div>

          {/* Grants.gov Public API */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Grants.gov Public Search API</span>
              <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Free · Live
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Zero-cost federal grant discovery with no paid API token required.
            </p>
          </div>

          {/* ProPublica Nonprofit API */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">ProPublica 501(c)(3) Nonprofit API</span>
              <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Free · Live
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Live IRS EIN &amp; Form 990 verification for VOA, Food Banks, and community partners.
            </p>
          </div>

          {/* Zapier Automation Proxy */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-orange-500/30 space-y-2 md:col-span-2 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-orange-400" />
                <span>Zapier Webhook Proxy (Ready-to-Sign MOU Packets &amp; Youth Intakes)</span>
              </span>
              <span
                className={`text-[11px] font-mono flex items-center gap-1 ${
                  statusData?.services.zapierWebhook.connected ? "text-emerald-400" : "text-orange-300"
                }`}
              >
                {statusData?.services.zapierWebhook.connected ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Connected via Server Secret
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5" /> Add ZAPIER_WEBHOOK_URL in Settings &gt; Secrets
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {statusData?.services.zapierWebhook.setupHint ||
                "Paste your Zapier Catch Hook URL into AI Studio Settings > Secrets as ZAPIER_WEBHOOK_URL to automate MOU packet routing and intake notifications."}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Unified Cross-App Connections */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-mono uppercase tracking-wider text-cyan-300 font-bold">
            2. Cross-App Connections (Videos · Music · Writings · Classes · Tokens)
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <a
              href={ZOOM_JOIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-sky-300 font-semibold"
            >
              Zoom Sanctuary Link
            </a>
            <a
              href={TUESDAY_MEET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-emerald-300 font-semibold"
            >
              Tuesday 6 PM Meet
            </a>
            <button
              type="button"
              onClick={onOpenEnrollment}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer"
            >
              Public Enrollment Form
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {internalAppModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={mod.onClick}
                className="text-left p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-400/50 transition flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Icon className={`w-5 h-5 ${mod.accent}`} />
                    <ArrowRight className="w-4 h-4 text-slate-500" />
                  </div>
                  <h4 className="text-sm font-bold text-white">{mod.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{mod.subtitle}</p>
                </div>
                <span className="text-[11px] font-semibold text-amber-300">{mod.actionLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Direct 6 Google Classroom Course Bridges */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono uppercase text-slate-300 font-semibold flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-amber-400" />
              <span>Connected Google Classrooms (6 Free Tracks)</span>
            </span>
            <span className="text-slate-400">Intake: {OFFICIAL_INTAKE_EMAIL}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {GOOGLE_CLASSROOM_CODES.map((cls) => (
              <a
                key={cls.code}
                href={cls.joinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-400 flex items-center justify-between gap-2 text-xs transition"
              >
                <span className="text-slate-200 truncate">{cls.title}</span>
                <span className="font-mono text-amber-300 font-bold shrink-0">{cls.code}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 2B. Quick Bridge: HHS Grant Root Codes, 15 LA County Libraries & Post-High-School 3-Track Launchpad */}
      <section className="bg-slate-900/90 border border-amber-500/30 rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-semibold">
            HHS Youth Grant Root Codes · 15 LA County Libraries · Post-High-School Launchpad
          </div>
          <h3 className="text-base sm:text-lg font-serif font-bold text-white">
            NAICS 624110 / 624310 / 611710 · NTEE O50 / J22 / B90 · ALN 93.550 / 93.674 / 17.259
          </h3>
          <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
            Access copy-ready HHS grant root codes, the 8-step county &amp; federal prerequisites checklist, all 15 LA County Library partner branches (Pending Official MOU / TBA), and the 3-Track Post-High-School Launchpad (Trade School · Get a Job · Going to College).
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab("hhs_youth")}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition cursor-pointer shrink-0 self-start lg:self-center"
        >
          <span>Open HHS Root Codes, 15 Libraries &amp; Launchpad</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* 3. Live Free Public APIs (Grants.gov & ProPublica 501c3 Explorer) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live Grants.gov Finder */}
        <div className="bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono uppercase text-emerald-400 font-bold">
                3A. Live Free Public API · Grants.gov Search2
              </div>
              <h3 className="text-lg font-serif font-bold text-white">
                Federal Grants &amp; Youth Funding Finder
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Queries api.grants.gov in real time at zero cost (UEI: VD9SSKVWEF45 · CAGE: 4S0Z2).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              "youth mentorship",
              "food nutrition",
              "parks recreation youth",
              "family services HHS",
              "financial literacy"
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => runGrantSearch(preset)}
                className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-emerald-300 cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runGrantSearch();
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={grantKeyword}
                onChange={(e) => setGrantKeyword(e.target.value)}
                placeholder="Search active federal grants..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-emerald-400"
              />
            </div>
            <button
              type="submit"
              disabled={isSearchingGrants}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
            >
              {isSearchingGrants ? "Searching..." : "Search"}
            </button>
          </form>

          {grantError && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
              {grantError}
            </div>
          )}

          <div className="text-[11px] font-mono text-slate-400">
            Matching Open/Forecasted Grants: {grantHitCount.toLocaleString()}
          </div>

          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {grantResults.length === 0 && !isSearchingGrants ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No matching federal grant listings returned for that keyword. Try another term above.
              </p>
            ) : (
              grantResults.map((g) => (
                <a
                  key={g.id || g.number}
                  href={g.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-400/60 space-y-1 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-100 leading-snug">{g.title}</h4>
                    <ExternalLink className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  </div>
                  <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2">
                    <span>{g.agency}</span>
                    <span>·</span>
                    <span className="font-mono">{g.number}</span>
                    <span>·</span>
                    <span>Closes: {g.closeDate || "Rolling"}</span>
                  </div>
                </a>
              ))
            )}
          </div>
        </div>

        {/* Live ProPublica Nonprofit Partner Finder */}
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-3xl p-6 space-y-4">
          <div>
            <div className="text-[11px] font-mono uppercase text-amber-400 font-bold">
              3B. Live Free Public API · ProPublica 501(c)(3) Explorer
            </div>
            <h3 className="text-lg font-serif font-bold text-white">
              Partner Agencies, Food Banks &amp; Credit Unions Lookup
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Verifies public IRS EIN &amp; Form 990 profiles before signing MOUs (zero cost).
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              "Volunteers of America",
              "Regional Food Bank",
              "Goodwill",
              "Federal Credit Union",
              "A Place Where There's Hope"
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => runNonprofitSearch(preset)}
                className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-amber-300 cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runNonprofitSearch();
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={nonprofitQuery}
                onChange={(e) => setNonprofitQuery(e.target.value)}
                placeholder="Search nonprofit, VOA, food bank, or credit union..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-amber-400"
              />
            </div>
            <button
              type="submit"
              disabled={isSearchingNonprofits}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
            >
              {isSearchingNonprofits ? "Searching..." : "Lookup"}
            </button>
          </form>

          {nonprofitError && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
              {nonprofitError}
            </div>
          )}

          <div className="text-[11px] font-mono text-slate-400">
            IRS Nonprofit Matches Found: {nonprofitTotal.toLocaleString()}
          </div>

          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {nonprofitResults.length === 0 && !isSearchingNonprofits ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No nonprofit entities returned for that query.
              </p>
            ) : (
              nonprofitResults.map((org) => (
                <a
                  key={`${org.rawEin}-${org.name}`}
                  href={org.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-400/60 space-y-1 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-100 leading-snug">{org.name}</h4>
                    <ExternalLink className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  </div>
                  <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2">
                    <span className="font-mono text-amber-300">EIN: {org.ein || org.rawEin}</span>
                    {(org.city || org.state) && (
                      <>
                        <span>·</span>
                        <span>
                          {org.city}
                          {org.city && org.state ? ", " : ""}
                          {org.state}
                        </span>
                      </>
                    )}
                    {org.subsectionCode !== null && (
                      <>
                        <span>·</span>
                        <span>501(c)({org.subsectionCode})</span>
                      </>
                    )}
                  </div>
                </a>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 4. Free External Agency & Community Portals Directory */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-mono uppercase tracking-wider text-emerald-300 font-bold">
            4. Connected Agency &amp; Community Partner Directory (Free Portals)
          </h3>
          <p className="text-xs text-slate-400">
            Filter across Parks &amp; Recreation, Department of Food, HHS, DCFS, Volunteers of America, Financial Institutions, Grants, and Youth Clothing.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All Partners", icon: Building2 },
            { id: "parks", label: "Parks & Recreation", icon: TreePine },
            { id: "food", label: "Food & Nutrition", icon: Utensils },
            { id: "hhs", label: "HHS", icon: HeartHandshake },
            { id: "dcfs", label: "DCFS", icon: ShieldCheck },
            { id: "voa", label: "Volunteers of America", icon: HeartHandshake },
            { id: "financial", label: "Financial Institutions", icon: Landmark },
            { id: "grants", label: "Grants & Funding", icon: Coins },
            { id: "clothing", label: "Clothing & Essentials", icon: Shirt }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAgencyFilter(tab.id as AgencyCategory)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                  agencyFilter === tab.id
                    ? "bg-emerald-500 text-slate-950 font-bold"
                    : "bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAgencies.map((agency) => (
            <div
              key={agency.id}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-cyan-300 font-semibold">{agency.categoryLabel}</span>
                  <span className={agency.needsSignature ? "text-amber-300" : "text-emerald-400"}>
                    {agency.needsSignature ? "Formal Signature / MOU Needed" : "Open Free Access"}
                  </span>
                </div>
                <h4 className="text-base font-bold text-white">{agency.name}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{agency.description}</p>
                <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-2">
                  <span>{agency.cost}</span>
                  <span>·</span>
                  <span>{agency.connectionType}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                <a
                  href={agency.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <span>Open Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                {agency.needsSignature && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab("hhs_youth")}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileSignature className="w-3.5 h-3.5" />
                    <span>Prepare MOU Letter</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. What Requires Your Sign-In or Signature */}
      <section className="bg-slate-900/90 border border-amber-500/40 rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="text-[11px] font-mono uppercase text-amber-400 font-bold">
              5. Authorization &amp; Signing Checklist
            </div>
            <h3 className="text-xl font-serif font-bold text-white">
              What Works Automatically Free vs. What Needs Your Sign-In or Signature
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("admin")}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <FileSignature className="w-4 h-4" />
            <span>Open Admin &amp; MOU Signing Desk</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/30 space-y-2">
            <div className="font-mono uppercase text-emerald-400 font-bold">
              A. Live Now (Zero Cost / No Sign-In)
            </div>
            <ul className="space-y-1.5 text-slate-300 list-disc list-inside leading-relaxed">
              <li>Videos, Continue Watching, Music Studio &amp; Educational Library</li>
              <li>Little Tokens &amp; Leaderboard milestones</li>
              <li>Live Federal Grants.gov &amp; ProPublica 501(c)(3) API lookups</li>
              <li>Google Maps youth parks &amp; library explorer</li>
              <li>FDIC Money Smart, 211 Clothing &amp; Food Bank referral portals</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-sky-500/30 space-y-2">
            <div className="font-mono uppercase text-sky-400 font-bold">
              B. Needs Your Google Sign-In Click
            </div>
            <ul className="space-y-1.5 text-slate-300 list-disc list-inside leading-relaxed">
              <li>Accepting the Google Workspace OAuth prompt &amp; signing in with your Google account</li>
              <li>Unlocks live Gmail, Drive, Docs, Slides, Calendar, Sheets, Tasks, Meet, Forms &amp; Classroom sync</li>
              <li>Restricts confidential Admin intakes &amp; security logs exclusively to your Executive Director account</li>
            </ul>
            {!accessToken && (
              <button
                type="button"
                onClick={onRequireAuth}
                className="mt-2 w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Click Here to Sign In with Google
              </button>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30 space-y-2">
            <div className="font-mono uppercase text-amber-300 font-bold">
              C. Requires Your Legal Signature
            </div>
            <ul className="space-y-1.5 text-slate-300 list-disc list-inside leading-relaxed">
              <li>
                <strong>Agency MOUs &amp; RFPs:</strong> Parks &amp; Rec, HHS, DCFS, USDA Food/Nutrition, Clothing Partners, and Volunteers of America require written Executive Director sign-off.
              </li>
              <li>
                <strong>Multi-State Provisional Bridge:</strong> Covers out-of-state online classes &amp; local host co-sponsorship under federal 501(c)(3) EIN <span className="font-mono text-amber-200">68-0639086</span> &amp; UEI <span className="font-mono text-amber-200">VD9SSKVWEF45</span> while state foreign registration is pending.
              </li>
              <li>
                <strong>Financial Institutions:</strong> Opening nonprofit checking, youth savings, or Credit Union / CDFI accounts requires board resolution &amp; authorized bank signature.
              </li>
            </ul>
          </div>
        </div>

        {/* Executive-Gated Ready-to-Sign Multi-State MOU PDF & Zapier Packet Center */}
        <div className="pt-4 border-t border-slate-800">
          {isSuperAdmin(currentUser) ? (
            <OfficialMOURegistryPanel portalContext="API Signing Readiness & Multi-State MOU Center" />
          ) : (
            <div className="p-5 rounded-2xl bg-slate-950 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-mono uppercase text-amber-300 font-bold flex items-center gap-1.5">
                  <Lock className="w-4 h-4" />
                  <span>Executive Director Ready-to-Sign MOU PDF Packet &amp; Zapier Dispatch</span>
                </div>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  All 8 Ready-to-Sign Agency &amp; Multi-State Provisional MOU PDFs (plus 1-click Master Packet PDF download and Zapier webhook dispatch) are protected for the verified Founder &amp; Executive Director account.
                </p>
              </div>
              <button
                type="button"
                onClick={onRequireAuth}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Executive Director Sign-In</span>
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
