import React, { useState, useEffect } from "react";
import {
  Building2,
  ShieldCheck,
  Award,
  Users,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Send,
  School,
  SunMedium,
  HeartHandshake,
  Baby,
  Briefcase,
  Search,
  PlusCircle,
  Printer,
  Compass,
  GraduationCap
} from "lucide-react";
import { COMMUNITY_PROGRAMS } from "../data/categoriesData";
import { db, OperationType, handleFirestoreError } from "../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { CommunityProgram, CommunityInquiry } from "../types";
import { inspectContentSafety } from "../lib/safetyThreatGuard";

interface CommunityResourceHubProps {
  currentUser: any;
  onRequireAuth: () => void;
  onOpenEmailModal: (data: any) => void;
}

export function CommunityResourceHub({
  currentUser,
  onRequireAuth,
  onOpenEmailModal
}: CommunityResourceHubProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedProgramId, setExpandedProgramId] = useState<string | null>("prog-riley-1");
  const [inquiryModalProgram, setInquiryModalProgram] = useState<CommunityProgram | null>(null);

  // Custom Referral Directory State (allows counselors to store their referral list)
  const [customPrograms, setCustomPrograms] = useState<CommunityProgram[]>([]);
  const [isAddReferralModalOpen, setIsAddReferralModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // New Referral Form Fields
  const [newProgName, setNewProgName] = useState("");
  const [newProgCategory, setNewProgCategory] = useState<CommunityProgram["category"]>("continuation");
  const [newProgOrg, setNewProgOrg] = useState("");
  const [newProgLocation, setNewProgLocation] = useState("");
  const [newProgLandmark, setNewProgLandmark] = useState("");
  const [newProgPhone, setNewProgPhone] = useState("");
  const [newProgEmail, setNewProgEmail] = useState("");
  const [newProgAgeRange, setNewProgAgeRange] = useState("Ages 14 - 22");
  const [newProgCost, setNewProgCost] = useState("Free");
  const [newProgDesc, setNewProgDesc] = useState("");
  const [newProgHighlights, setNewProgHighlights] = useState("");

  // Inquiry Form State
  const [applicantName, setApplicantName] = useState("");
  const [contactEmail, setContactEmail] = useState(currentUser?.email || "");
  const [contactPhone, setContactPhone] = useState("");
  const [childAge, setChildAge] = useState("16");
  const [subsidyNeeded, setSubsidyNeeded] = useState(true);
  const [specialRequests, setSpecialRequests] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [referralError, setReferralError] = useState<string | null>(null);

  // Load custom referrals from storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("turn_to_talk_custom_referrals");
      if (stored) {
        setCustomPrograms(JSON.parse(stored));
      }
    } catch (e) {
      console.warn("Could not load local referrals", e);
    }
  }, []);

  const allPrograms: CommunityProgram[] = [...COMMUNITY_PROGRAMS, ...customPrograms];

  const categories = [
    { id: "all", label: "All Referrals & Hubs", icon: Compass },
    { id: "parenting_teens", label: "Pregnant & Parenting Teens", icon: Baby },
    { id: "continuation", label: "Continuation & 2nd Chance Schools", icon: School },
    { id: "jobs_training", label: "Youth Jobs & Career Training", icon: Briefcase },
    { id: "childcare", label: "Licensed Childcare & Subsidies", icon: ShieldCheck },
    { id: "college_prep", label: "Community College & Dual Enrollment", icon: GraduationCap },
    { id: "after_school", label: "After-School & Mentoring", icon: Users },
    { id: "camps", label: "Camps & Retreats", icon: SunMedium },
    { id: "sports", label: "Sports & Athletics", icon: Award }
  ];

  const filteredPrograms = allPrograms.filter((prog) => {
    const matchesCategory = selectedCategory === "all" || prog.category === selectedCategory;
    if (!matchesCategory) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      prog.name.toLowerCase().includes(q) ||
      prog.organization.toLowerCase().includes(q) ||
      prog.description.toLowerCase().includes(q) ||
      prog.location.toLowerCase().includes(q) ||
      (prog.landmark && prog.landmark.toLowerCase().includes(q)) ||
      prog.highlights.some((h) => h.toLowerCase().includes(q))
    );
  });

  const handleOpenInquiry = (prog: CommunityProgram) => {
    setInquiryModalProgram(prog);
    setSubmitSuccess(false);
    if (currentUser?.email) {
      setContactEmail(currentUser.email);
    }
  };

  const handleAddCustomReferral = (e: React.FormEvent) => {
    e.preventDefault();
    setReferralError(null);
    if (!newProgName || !newProgLocation) {
      setReferralError("Please provide the program name and location.");
      return;
    }

    const safety = inspectContentSafety(
      `${newProgName} ${newProgOrg} ${newProgLocation} ${newProgDesc} ${newProgHighlights}`,
      "community_custom_referral"
    );
    if (!safety.safe) {
      setReferralError("Submission blocked by Youth Safety & Anti-Fraud Protection.");
      return;
    }

    const newProg: CommunityProgram = {
      id: `custom-ref-${Date.now()}`,
      name: newProgName,
      category: newProgCategory,
      organization: newProgOrg || "Community Referral",
      description: newProgDesc || "Counselor referral for youth education and life success.",
      ageRange: newProgAgeRange || "Ages 12 - 24",
      location: newProgLocation,
      landmark: newProgLandmark || undefined,
      cost: newProgCost || "Free",
      subsidyAccepted: true,
      subsidyProvider: "Community Referral Network",
      safetyVerified: true,
      highlights: newProgHighlights
        ? newProgHighlights.split("\n").filter((h) => h.trim().length > 0)
        : ["Counselor verified referral", "Direct support for youth & families"],
      contactEmail: newProgEmail || "intake@apwth.org",
      contactPhone: newProgPhone || "(555) 000-0000",
      isCustomReferral: true
    };

    const updated = [newProg, ...customPrograms];
    setCustomPrograms(updated);
    try {
      localStorage.setItem("turn_to_talk_custom_referrals", JSON.stringify(updated));
    } catch (err) {
      console.warn("Storage save error", err);
    }

    // Reset Form
    setNewProgName("");
    setNewProgOrg("");
    setNewProgLocation("");
    setNewProgLandmark("");
    setNewProgPhone("");
    setNewProgEmail("");
    setNewProgDesc("");
    setNewProgHighlights("");
    setIsAddReferralModalOpen(false);
    setExpandedProgramId(newProg.id);
  };

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName || !contactEmail || !inquiryModalProgram) {
      setErrorMessage("Please fill in your name and contact email.");
      return;
    }

    const safety = inspectContentSafety(
      `${applicantName} ${contactEmail} ${specialRequests}`,
      "community_inquiry_form"
    );
    if (!safety.safe) {
      setErrorMessage("Submission blocked by Youth Safety & Compliance Shield.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const newInquiryPayload: Record<string, any> = {
      category: inquiryModalProgram.category,
      programName: inquiryModalProgram.name.slice(0, 150),
      applicantName: applicantName.trim().slice(0, 100),
      contactEmail: contactEmail.trim().toLowerCase().slice(0, 120),
      contactPhone: (contactPhone || "(555) 000-0000").trim().slice(0, 30),
      childAge: (childAge || "Not Specified").trim().slice(0, 30),
      subsidyNeeded: Boolean(subsidyNeeded),
      specialRequests: (specialRequests || "None provided").slice(0, 2000),
      status: "pending",
      submittedAt: serverTimestamp(),
      userId: currentUser?.uid || "public-inquiry"
    };

    try {
      // 1. Save to Firebase Firestore under validated collection
      await addDoc(collection(db, "community_inquiries"), newInquiryPayload);

      // 2. Safely trigger server-side Zapier proxy (never exposes webhook URL to browser)
      fetch("/api/webhooks/zapier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newInquiryPayload,
          submittedAt: new Date().toISOString()
        })
      }).catch((err) => console.log("Zapier proxy trigger:", err.message));

      setSubmitSuccess(true);
      setTimeout(() => {
        setInquiryModalProgram(null);
        setSubmitSuccess(false);
      }, 2500);
    } catch (err: any) {
      setErrorMessage("Unable to submit online inquiry right now. Please email intake@apwth.org for direct support.");
      try {
        handleFirestoreError(err, OperationType.CREATE, "community_inquiries");
      } catch {
        // Error logged cleanly via handleFirestoreError
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-semibold uppercase tracking-wider border border-emerald-500/30">
                Youth & Young Adult Referral Directory
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono text-[11px]">
                Parenting Teens • Continuation • Watts • Locke • Pomona • Jobs
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Community Resources, Continuation Schools & Teen Job Hubs
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-3xl leading-relaxed">
              Verified Southern California educational pathways, pregnant and parenting teen sanctuaries (like Riley High School with on-site nursery), continuation diploma centers (Watts 103rd & Central, Locke/Avalon, Pomona High Continuation), YouthSource paid teen jobs, and licensed childcare subsidies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setIsAddReferralModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Add to My Referral List</span>
            </button>
            <button
              onClick={() => setIsPrintModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
            >
              <Printer className="w-4 h-4 text-emerald-400" />
              <span>Print Referral Sheet</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Search & Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by school, neighborhood, street (e.g., 'Riley', 'Pregnant', 'Watts 103rd', 'Avalon Locke', 'Pomona', 'Jobs', 'Nursery')..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
            >
              Clear
            </button>
          )}
        </div>

        {/* Quick Search Shortcut Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
          <span className="text-slate-500 font-mono shrink-0">Quick Filters:</span>
          {[
            "Riley High School (Pregnant Teens)",
            "Watts (103rd & Central)",
            "Locke High (Avalon Blvd)",
            "Pomona High Continuation",
            "Youth Jobs ($17-$20/hr)",
            "Cal-Learn Infant Childcare",
            "Crystal Stairs Subsidies"
          ].map((chip, idx) => (
            <button
              key={idx}
              onClick={() => {
                const keyword = chip.split(" ")[0].replace("(", "");
                setSearchQuery(keyword);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 whitespace-nowrap transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                isActive
                  ? "bg-emerald-600 text-white border-emerald-500 shadow-sm"
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Referral Programs Count & Status */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <div>
          Showing <span className="text-emerald-400 font-bold">{filteredPrograms.length}</span> referral programs
          {searchQuery && (
            <span> matching "<span className="text-white">{searchQuery}</span>"</span>
          )}
        </div>
        {customPrograms.length > 0 && (
          <span className="text-slate-500 font-mono text-[11px]">
            Includes {customPrograms.length} custom counselor referral(s)
          </span>
        )}
      </div>

      {/* Programs List with Drop-Down Details */}
      <div className="space-y-4">
        {filteredPrograms.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center space-y-3">
            <School className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-white">No referrals match your search</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Try adjusting your search terms, or click "+ Add to My Referral List" to add a new contact or continuation school.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredPrograms.map((prog) => {
            const isExpanded = expandedProgramId === prog.id;
            return (
              <div
                key={prog.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:border-slate-700/80 transition-colors"
              >
                {/* Main Card Header */}
                <div
                  onClick={() => setExpandedProgramId(isExpanded ? null : prog.id)}
                  className="p-5 sm:p-6 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                      {prog.category === "parenting_teens" ? (
                        <Baby className="w-6 h-6 text-pink-400" />
                      ) : prog.category === "continuation" ? (
                        <School className="w-6 h-6 text-cyan-400" />
                      ) : prog.category === "jobs_training" ? (
                        <Briefcase className="w-6 h-6 text-amber-400" />
                      ) : prog.category === "childcare" ? (
                        <ShieldCheck className="w-6 h-6 text-emerald-400" />
                      ) : prog.category === "college_prep" ? (
                        <GraduationCap className="w-6 h-6 text-indigo-400" />
                      ) : prog.category === "sports" ? (
                        <Award className="w-6 h-6 text-amber-400" />
                      ) : prog.category === "camps" ? (
                        <SunMedium className="w-6 h-6 text-yellow-400" />
                      ) : (
                        <Building2 className="w-6 h-6 text-emerald-400" />
                      )}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                          {prog.organization}
                        </span>
                        {prog.landmark && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-950 text-cyan-300 font-mono text-[10px] border border-slate-800">
                            {prog.landmark}
                          </span>
                        )}
                        {prog.safetyVerified && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-semibold flex items-center gap-1 border border-emerald-500/30">
                            <ShieldCheck className="w-3 h-3 text-emerald-400" />
                            <span>Verified Safe & Accredited</span>
                          </span>
                        )}
                        {prog.isCustomReferral && (
                          <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 font-mono text-[10px] border border-purple-500/30">
                            Counselor Custom Referral
                          </span>
                        )}
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-white">
                        {prog.name}
                      </h3>
                      <p className="text-xs text-slate-300 mt-1 line-clamp-2 max-w-2xl leading-relaxed">
                        {prog.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-left sm:text-right">
                      <span className="text-[11px] font-mono text-slate-400 block">
                        Ages: {prog.ageRange}
                      </span>
                      <span className="text-xs font-bold text-emerald-400">
                        {prog.cost}
                      </span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Drop-Down Details */}
                {isExpanded && (
                  <div className="px-5 pb-6 sm:px-6 pt-3 border-t border-slate-800/80 bg-slate-950/60 space-y-4">
                    {/* Full Description & Philosophy */}
                    <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed">
                      <span className="font-semibold text-emerald-400 block mb-1">
                        Opportunity & Program Overview:
                      </span>
                      {prog.description}
                    </div>

                    {/* Highlights Grid */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                        Key Features, Childcare & Student Benefits:
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {prog.highlights.map((h, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-2 bg-slate-900/80 border border-slate-800 p-2.5 rounded-lg text-xs text-slate-300"
                          >
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Location & Subsidy Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-500 text-[10px] block uppercase font-mono">Location / Landmark</span>
                        <div className="flex items-start gap-1.5 text-slate-200 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span className="leading-snug">{prog.location}</span>
                        </div>
                      </div>

                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-500 text-[10px] block uppercase font-mono">Childcare & Subsidies</span>
                        <div className="flex items-start gap-1.5 text-slate-200 mt-1">
                          <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span className="leading-snug">
                            {prog.subsidyAccepted ? prog.subsidyProvider || "Subsidies & Fee Waivers Accepted" : "Direct Pay"}
                          </span>
                        </div>
                      </div>

                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-500 text-[10px] block uppercase font-mono">Direct Helpline</span>
                        <div className="flex items-center gap-1.5 text-slate-200 mt-1">
                          <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="font-mono">{prog.contactPhone}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate mt-1">
                          {prog.contactEmail}
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="text-[11px] text-slate-400 font-mono">
                        Referral ID: {prog.id} • Verified for confidential student/parent enrollment
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() =>
                            onOpenEmailModal({
                              fruitName: "Community Referral",
                              declaration: `Referral Package: ${prog.name}`,
                              storySegment: `${prog.description}\n\nOrganization: ${prog.organization}\nCost: ${prog.cost}\nAges: ${prog.ageRange}\nLocation: ${prog.location}`,
                              userNotes: `Highlights:\n${prog.highlights.map((h) => `• ${h}`).join("\n")}\n\nDirect Helpline: ${prog.contactPhone}\nEmail: ${prog.contactEmail}`,
                              userSituation: `Community Referral for ${prog.name}`
                            })
                          }
                          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5 text-red-400" />
                          <span>Email Referral to Teen / Family</span>
                        </button>

                        <button
                          id={`btn-inquire-${prog.id}`}
                          onClick={() => handleOpenInquiry(prog)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Submit Direct Request / Inquire Tab</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add Custom Referral Modal */}
      {isAddReferralModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                  Counselor Referral Manager
                </span>
                <h3 className="text-lg font-bold text-white">Add New Resource / School to Directory</h3>
              </div>
              <button
                onClick={() => setIsAddReferralModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCustomReferral} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Program or School Name *
                </label>
                <input
                  type="text"
                  required
                  value={newProgName}
                  onChange={(e) => setNewProgName(e.target.value)}
                  placeholder="e.g., Watts Community Continuation Hub or West End Teen Parent Center"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Category *
                  </label>
                  <select
                    value={newProgCategory}
                    onChange={(e) => setNewProgCategory(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="parenting_teens">Pregnant & Parenting Teens (Nursery)</option>
                    <option value="continuation">Continuation & Second Chance High School</option>
                    <option value="jobs_training">Youth Jobs & Workforce Training</option>
                    <option value="childcare">Licensed Childcare & Subsidies</option>
                    <option value="college_prep">Community College & Dual Enrollment</option>
                    <option value="after_school">After-School & Mentoring</option>
                    <option value="sports">Sports & Athletics</option>
                    <option value="camps">Camps & Retreats</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Organization / District
                  </label>
                  <input
                    type="text"
                    value={newProgOrg}
                    onChange={(e) => setNewProgOrg(e.target.value)}
                    placeholder="e.g., LAUSD / Pomona USD / Local Coalition"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Address / Cross Streets *
                  </label>
                  <input
                    type="text"
                    required
                    value={newProgLocation}
                    onChange={(e) => setNewProgLocation(e.target.value)}
                    placeholder="e.g., 103rd & Central Ave, Los Angeles"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={newProgLandmark}
                    onChange={(e) => setNewProgLandmark(e.target.value)}
                    placeholder="e.g., Near Locke High / Next to Pomona High"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Phone Helpline
                  </label>
                  <input
                    type="tel"
                    value={newProgPhone}
                    onChange={(e) => setNewProgPhone(e.target.value)}
                    placeholder="(555) 000-0000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={newProgEmail}
                    onChange={(e) => setNewProgEmail(e.target.value)}
                    placeholder="contact@school.org"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Program Description & Support Details
                </label>
                <textarea
                  rows={2}
                  value={newProgDesc}
                  onChange={(e) => setNewProgDesc(e.target.value)}
                  placeholder="Explain why this school or resource is helpful (e.g., free childcare on site, flexible hours, rapid credit recovery)..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white resize-none focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Key Highlights / Bullet Points (One per line)
                </label>
                <textarea
                  rows={2}
                  value={newProgHighlights}
                  onChange={(e) => setNewProgHighlights(e.target.value)}
                  placeholder="Free on-site infant daycare&#10;Earn diploma without judgment&#10;Free bus pass and lunch"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white resize-none focus:outline-none focus:border-emerald-500"
                />
              </div>

              {referralError && (
                <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl text-xs text-rose-200">
                  {referralError}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddReferralModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                >
                  Save to My Referral List
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Print Referral Sheet Modal */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                  Youth & Young Adult Turn to Talk • Referral Handout Sheet
                </span>
                <h3 className="text-xl font-bold text-white">Community & Education Referral Directory</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Document</span>
                </button>
                <button
                  onClick={() => setIsPrintModalOpen(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg text-sm"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
                <p className="font-semibold text-white mb-1">Notice to Students & Parents:</p>
                Every young person deserves a clean slate, dignified respect, and the practical resources to complete their education. Whether you are expecting a baby, working a job, or looking for credit recovery, these verified programs are here to walk with you.
              </div>

              <div className="space-y-3">
                {allPrograms.slice(0, 10).map((prog, idx) => (
                  <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-white text-sm">{prog.name}</h4>
                      <span className="font-mono text-emerald-400 text-xs">{prog.cost}</span>
                    </div>
                    <p className="text-xs text-slate-300">{prog.description}</p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-mono pt-1">
                      <span>📍 {prog.location}</span>
                      <span>📞 {prog.contactPhone}</span>
                      <span>✉️ {prog.contactEmail}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-400">
              <span>Crisis Support: Dial 988 or Text 741741</span>
              <button
                onClick={() => setIsPrintModalOpen(false)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inquiry Drop-down Modal */}
      {inquiryModalProgram && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                  Official Inquiry & Request Tab
                </span>
                <h3 className="text-lg font-bold text-white">{inquiryModalProgram.name}</h3>
              </div>
              <button
                onClick={() => setInquiryModalProgram(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg text-sm"
              >
                ✕
              </button>
            </div>

            {submitSuccess ? (
              <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-white">Inquiry Submitted Successfully!</h4>
                <p className="text-xs text-slate-300">
                  Your request has been routed to the community liaison. You will receive a follow-up via email and phone regarding enrollment, childcare nursery spots, and subsidy verification.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitInquiry} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Applicant / Parent / Youth Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Contact Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="email@example.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="(555) 000-0000"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Participant Age
                    </label>
                    <input
                      type="text"
                      value={childAge}
                      onChange={(e) => setChildAge(e.target.value)}
                      placeholder="e.g. 16 or 8 months"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Need Financial Subsidy / Daycare?
                    </label>
                    <select
                      value={subsidyNeeded ? "yes" : "no"}
                      onChange={(e) => setSubsidyNeeded(e.target.value === "yes")}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="yes">Yes (Cal-Learn / Crystal Stairs / Nursery Voucher)</option>
                      <option value="no">No (Standard Program Enrollment)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Specific Requests, Transportation, or Questions:
                  </label>
                  <textarea
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Tell us any special needs, infant nursery on site, after-school pick-up requirements, or continuation credit questions..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 resize-none focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {errorMessage && (
                  <div className="p-3 bg-amber-950/60 border border-amber-850 rounded-xl text-xs text-amber-300">
                    {errorMessage}
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setInquiryModalProgram(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    {isSubmitting ? "Submitting..." : "Send Official Inquiry"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
