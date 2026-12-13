import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Heart,
  Sparkles,
  BookOpen,
  Award,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Users,
  Compass,
  Tent,
  DollarSign,
  ShoppingCart,
  Smile,
  Sparkle,
  ArrowRight,
  RefreshCw,
  Quote,
  Star,
  BookMarked,
  Check,
  ChevronRight,
  Layers,
  HelpCircle,
  ThumbsUp
} from "lucide-react";
import {
  LIFE_SKILLS_FOUNDATION_DATA,
  ANITAS_SCENARIOS,
  VOCABULARY_POWER_LIST,
  MANNERS_AND_HYGIENE_PILLARS,
  POSITIVE_AFTERSCHOOL_ORGANIZATIONS,
  LifeSkillScenario,
} from "../data/anitasAcademyData";

export function AnitasLifeSkillsAcademy() {
  const [activeTab, setActiveTab] = useState<
    "foundations" | "scenarios" | "manners" | "vocabulary" | "afterschool"
  >("foundations");

  // Scenarios State
  const [selectedScenario, setSelectedScenario] = useState<LifeSkillScenario>(ANITAS_SCENARIOS[0]);
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState<number | null>(null);
  const [scenarioJournalNotes, setScenarioJournalNotes] = useState<Record<string, string>>({});
  const [scenarioSavedStatus, setScenarioSavedStatus] = useState<Record<string, boolean>>({});

  // Age Tier Filter for Scenarios
  const [scenarioAgeFilter, setScenarioAgeFilter] = useState<"all" | "adolescent_10_13" | "teen_14_17">("all");

  // Vocabulary Flashcards State
  const [selectedVocabIndex, setSelectedVocabIndex] = useState(0);

  // Hygiene Checklist Interactive State
  const [hygieneChecks, setHygieneChecks] = useState<Record<string, boolean>>({
    shower: false,
    deodorant: false,
    teeth: false,
    clean_clothes: false,
    eye_contact: false,
    polite_greeting: false
  });

  // Camping retreat enrollment inquiry state
  const [campEnrolled, setCampEnrolled] = useState(false);

  const toggleHygieneCheck = (key: string) => {
    setHygieneChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveScenarioReflection = (scenarioId: string) => {
    setScenarioSavedStatus((prev) => ({ ...prev, [scenarioId]: true }));
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("earn-little-tokens", {
          detail: { amount: 25, reason: "Saved Scenario Reflection" },
        })
      );
    }
    setTimeout(() => {
      setScenarioSavedStatus((prev) => ({ ...prev, [scenarioId]: false }));
    }, 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Banner: Youth Life Skills & Plan B Academy */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-950/70 via-slate-900 to-amber-950/50 border-2 border-amber-500/40 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-amber-300">
              <span>Youth Life Skills Curriculum</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-slate-300">Ages 10–13 Adolescents · Ages 14–17 Teens · Ages 18–24 Young Adults</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-serif font-bold text-slate-100 tracking-tight">
              Youth Life Skills &amp; Plan B Readiness Academy
            </h2>

            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed font-light">
              Practical survival tools for everyday decisions—building honest income, keeping a Plan B savings cushion, speaking with dignity, practicing clean presentation, and protecting your good name and future.
            </p>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-2xl border border-amber-500/30 text-xs text-amber-200 shrink-0 w-full lg:w-80 space-y-2 shadow-inner">
            <div className="flex items-center gap-2 text-amber-300 font-bold">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Core Plan B Principle:</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-snug italic font-serif">
              &ldquo;Earn honest income, prioritize essentials before wants, build a reliable Plan B savings backup, keep your hands clean, and carry yourself with self-respect.&rdquo;
            </p>
            <button
              onClick={() => {
                if (typeof window !== "undefined") {
                  const btn = document.getElementById("header-little-tokens-btn");
                  if (btn) btn.click();
                }
              }}
              className="w-full mt-2 py-1.5 px-2.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-mono text-[10px] font-bold rounded-lg border border-amber-500/30 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <span>🪙 View My Little Tokens</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab("foundations")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === "foundations"
                ? "bg-amber-600 text-slate-950 font-bold shadow-lg shadow-amber-900/30"
                : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Core Life Skills &amp; Plan B Principles</span>
          </button>

          <button
            onClick={() => setActiveTab("scenarios")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === "scenarios"
                ? "bg-amber-600 text-slate-950 font-bold shadow-lg shadow-amber-900/30"
                : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Hard-Hitting Scenarios ("Think First")</span>
          </button>

          <button
            onClick={() => setActiveTab("manners")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === "manners"
                ? "bg-amber-600 text-slate-950 font-bold shadow-lg shadow-amber-900/30"
                : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Smile className="w-4 h-4" />
            <span>Manners, Hygiene & Respect</span>
          </button>

          <button
            onClick={() => setActiveTab("vocabulary")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === "vocabulary"
                ? "bg-amber-600 text-slate-950 font-bold shadow-lg shadow-amber-900/30"
                : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>Words of Power: Vocabulary & Speech</span>
          </button>

          <button
            onClick={() => setActiveTab("afterschool")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === "afterschool"
                ? "bg-amber-600 text-slate-950 font-bold shadow-lg shadow-amber-900/30"
                : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Tent className="w-4 h-4 text-emerald-400" />
            <span>4-H, Scouts & Camping Retreats</span>
          </button>
        </div>
      </div>

      {/* ----------------------------------------------------------- */}
      {/* TAB 1: CORE LIFE SKILLS & PLAN B PRINCIPLES                 */}
      {/* ----------------------------------------------------------- */}
      {activeTab === "foundations" && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 md:p-8 space-y-6 shadow-xl">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <Star className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-100 font-serif">
                  {LIFE_SKILLS_FOUNDATION_DATA.sectionTitle}
                </h3>
                <p className="text-xs text-slate-400">
                  {LIFE_SKILLS_FOUNDATION_DATA.subtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {LIFE_SKILLS_FOUNDATION_DATA.coreRules.map((rule) => (
                <div
                  key={rule.ruleNumber}
                  className="p-5 bg-slate-950 rounded-2xl border border-slate-800 hover:border-amber-500/40 transition space-y-2 group"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-400 font-mono font-bold text-xs flex items-center justify-center border border-amber-500/30">
                      {rule.ruleNumber}
                    </span>
                    <h4 className="font-bold text-slate-100 text-sm group-hover:text-amber-300 transition">
                      {rule.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-light pl-9">
                    {rule.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* TAB 2: HARD-HITTING REAL-LIFE SCENARIOS ("THINK FIRST")    */}
      {/* ----------------------------------------------------------- */}
      {activeTab === "scenarios" && (
        <div className="space-y-6">
          {/* Header & Filter */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Compass className="w-5 h-5 text-amber-400" />
                Hard-Hitting Decision Simulator: "Think Before You Move"
              </h3>
              <p className="text-xs text-slate-400">
                Real situations kids face every day: getting led astray, cursing out parents, blowing your first check, or fighting for phones.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 font-mono">Age Group:</span>
              <select
                value={scenarioAgeFilter}
                onChange={(e: any) => setScenarioAgeFilter(e.target.value)}
                className="bg-slate-950 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-800 outline-none"
              >
                <option value="all">All Realities</option>
                <option value="adolescent_10_13">Adolescents (Ages 10–13)</option>
                <option value="teen_14_17">High School (Ages 14–17)</option>
              </select>
            </div>
          </div>

          {/* Scenario Selector & Deep Dive */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Scenarios List */}
            <div className="lg:col-span-1 space-y-2.5">
              {ANITAS_SCENARIOS.filter(
                (s) => scenarioAgeFilter === "all" || s.ageTier === scenarioAgeFilter
              ).map((scen) => (
                <button
                  key={scen.id}
                  onClick={() => {
                    setSelectedScenario(scen);
                    setSelectedChoiceIndex(null);
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    selectedScenario.id === scen.id
                      ? "bg-amber-950/30 border-amber-500/60 text-slate-100 shadow-md ring-1 ring-amber-500/40"
                      : "bg-slate-950/80 border-slate-800 text-slate-300 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-amber-400 mb-1">
                    <span>
                      {scen.ageTier === "adolescent_10_13" ? "Ages 10–13" : "Ages 14–17"}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                  <h4 className="font-bold text-sm mb-1">{scen.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 font-light">
                    {scen.summary}
                  </p>
                </button>
              ))}
            </div>

            {/* Scenario Interactive Simulator */}
            <div className="lg:col-span-2 bg-slate-950 rounded-3xl border border-slate-800 p-6 md:p-8 space-y-6 shadow-xl">
              <div>
                <span className="text-[11px] font-mono text-amber-400 font-bold uppercase tracking-wider block mb-1">
                  Active Real-Life Scenario
                </span>
                <h4 className="text-xl font-bold text-slate-100 font-serif">
                  {selectedScenario.title}
                </h4>
              </div>

              {/* The Setup */}
              <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-xs md:text-sm text-slate-200 leading-relaxed space-y-2">
                <span className="text-xs font-mono font-bold text-amber-300 uppercase block">
                  The Situation:
                </span>
                <p>{selectedScenario.setup}</p>
              </div>

              {/* Choices */}
              <div className="space-y-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
                  What would you do? Choose your path:
                </span>

                <div className="space-y-2.5">
                  {selectedScenario.choices.map((choice, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedChoiceIndex(idx)}
                      className={`w-full text-left p-4 rounded-xl border text-xs md:text-sm transition flex items-start gap-3 ${
                        selectedChoiceIndex === idx
                          ? choice.isAnitaWay
                            ? "bg-emerald-950/40 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500"
                            : "bg-rose-950/40 border-rose-500 text-rose-200 ring-1 ring-rose-500"
                          : "bg-slate-900/60 border-slate-800 text-slate-200 hover:bg-slate-900"
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                        selectedChoiceIndex === idx
                          ? choice.isAnitaWay ? "bg-emerald-500 text-slate-950" : "bg-rose-500 text-white"
                          : "bg-slate-800 text-slate-300"
                      }`}>
                        {idx === 0 ? "A" : "B"}
                      </span>
                      <span>{choice.text}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Consequence & Anita's Wisdom Reveal */}
              <AnimatePresence>
                {selectedChoiceIndex !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4 pt-4 border-t border-slate-800"
                  >
                    {/* The Hard Consequence */}
                    <div className={`p-4 rounded-2xl border text-xs md:text-sm space-y-2 ${
                      selectedScenario.choices[selectedChoiceIndex].isAnitaWay
                        ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
                        : "bg-rose-950/30 border-rose-500/40 text-rose-200"
                    }`}>
                      <div className="flex items-center gap-2 font-bold text-sm">
                        {selectedScenario.choices[selectedChoiceIndex].isAnitaWay ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span>The Positive Outcome & Clean Hands</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="w-4 h-4 text-rose-400" />
                            <span>The Hard Reality & Consequence</span>
                          </>
                        )}
                      </div>
                      <p className="leading-relaxed">
                        {selectedScenario.choices[selectedChoiceIndex].consequence}
                      </p>
                    </div>

                    {/* Annita's Quote */}
                    <div className="p-4 bg-amber-950/20 border border-amber-500/40 rounded-2xl text-xs md:text-sm text-amber-200 space-y-1.5 shadow-inner">
                      <div className="flex items-center gap-2 font-bold text-amber-300 font-mono uppercase text-xs">
                        <Quote className="w-4 h-4 text-amber-400" />
                        <span>Mentor Wisdom &amp; Key Takeaway:</span>
                      </div>
                      <p className="font-serif italic leading-relaxed text-slate-200">
                        {selectedScenario.choices[selectedChoiceIndex].anitaAdvice}
                      </p>
                    </div>

                    {/* Personal Reflection Input */}
                    <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
                      <label className="block text-xs font-bold text-slate-300 font-mono">
                        Question to Ask Yourself:
                      </label>
                      <p className="text-xs text-slate-400 italic">
                        "{selectedScenario.choices[selectedChoiceIndex].reflectionQuestion}"
                      </p>
                      <textarea
                        rows={2}
                        value={scenarioJournalNotes[selectedScenario.id] || ""}
                        onChange={(e) =>
                          setScenarioJournalNotes({
                            ...scenarioJournalNotes,
                            [selectedScenario.id]: e.target.value
                          })
                        }
                        placeholder="Write your honest thoughts here..."
                        className="w-full bg-slate-950 text-slate-100 text-xs rounded-xl p-3 border border-slate-800 focus:border-amber-400 outline-none"
                      />
                      <div className="flex justify-end">
                        <button
                          onClick={() => handleSaveScenarioReflection(selectedScenario.id)}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition flex items-center gap-1.5"
                        >
                          {scenarioSavedStatus[selectedScenario.id] ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Saved to Reflection Journal!</span>
                            </>
                          ) : (
                            <span>Save My Reflection</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* TAB 3: MANNERS, HYGIENE & RESPECT                           */}
      {/* ----------------------------------------------------------- */}
      {activeTab === "manners" && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 md:p-8 space-y-6 shadow-xl">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-xl font-bold text-slate-100 font-serif flex items-center gap-2">
                <Smile className="w-5 h-5 text-amber-400" />
                Manners, Hygiene, Respect & Self-Presentation
              </h3>
              <p className="text-xs text-slate-400">
                You cannot control what someone else thinks, but you can control how you carry yourself. Manners cost zero dollars, but they open doors money cannot buy.
              </p>
            </div>

            {/* Daily Self-Care & Hygiene Checklist */}
            <div className="bg-slate-950 rounded-2xl p-5 border border-amber-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Daily Morning Self-Care & Hygiene Checklist
                  </h4>
                  <p className="text-xs text-slate-400">
                    Clean body, clean clothes, and eye contact change how people perceive you in 5 seconds.
                  </p>
                </div>
                <span className="text-xs font-mono text-emerald-400 font-bold">
                  {Object.values(hygieneChecks).filter(Boolean).length}/6 Checked
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { id: "shower", label: "Full Shower with Soap (Warm Water)", sub: "Never skip basic body washing." },
                  { id: "deodorant", label: "Fresh Underarm Deodorant", sub: "Apply right after drying off." },
                  { id: "teeth", label: "Brush Teeth & Scrape Tongue", sub: "Fresh breath = instant confidence." },
                  { id: "clean_clothes", label: "Clean, Stink-Free Clothes", sub: "Ironed or neatly folded." },
                  { id: "eye_contact", label: "Eye Contact & Head Held High", sub: "Look people in the eye, don't slouch." },
                  { id: "polite_greeting", label: "Say 'Good Morning' / 'Thank You'", sub: "Start your day with manners." }
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => toggleHygieneCheck(item.id)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer flex items-start gap-3 ${
                      hygieneChecks[item.id]
                        ? "bg-emerald-950/30 border-emerald-500/50 text-slate-100"
                        : "bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                      hygieneChecks[item.id] ? "bg-emerald-500 text-slate-950" : "border border-slate-600"
                    }`}>
                      {hygieneChecks[item.id] && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-200">{item.label}</div>
                      <div className="text-[11px] text-slate-500">{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* The 4 Pillars Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MANNERS_AND_HYGIENE_PILLARS.map((pillar, i) => (
                <div key={i} className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase bg-slate-900 text-amber-400 px-2 py-0.5 rounded border border-slate-800 font-bold">
                      {pillar.category.toUpperCase()}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-100">{pillar.title}</h4>
                  <p className="text-xs text-slate-400 font-light">{pillar.whyItMatters}</p>

                  <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800/80 text-xs space-y-1">
                    <div className="text-rose-400 font-mono text-[11px]">
                      <strong>Poor Street Habit:</strong> "{pillar.streetSlangVsRespect.poorChoice}"
                    </div>
                    <div className="text-emerald-400 font-mono text-[11px]">
                      <strong>Dignified Adult Choice:</strong> "{pillar.streetSlangVsRespect.dignifiedChoice}"
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* TAB 4: VOCABULARY & WORDS OF POWER                          */}
      {/* ----------------------------------------------------------- */}
      {activeTab === "vocabulary" && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 md:p-8 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-100 font-serif flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-amber-400" />
                  Words of Power: Vocabulary, Grammar & Clear Speech
                </h3>
                <p className="text-xs text-slate-400">
                  When you have the vocabulary, you never need to resort to profanity, slang, or screaming to be heard.
                </p>
              </div>

              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full font-mono text-xs font-bold border border-amber-500/40">
                Word {selectedVocabIndex + 1} of {VOCABULARY_POWER_LIST.length}
              </span>
            </div>

            {/* Active Flashcard */}
            {VOCABULARY_POWER_LIST[selectedVocabIndex] && (
              <div className="bg-slate-950 rounded-3xl border-2 border-amber-500/40 p-6 md:p-8 space-y-6 shadow-2xl relative">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
                  <div>
                    <h4 className="text-3xl font-serif font-bold text-amber-200">
                      {VOCABULARY_POWER_LIST[selectedVocabIndex].word}
                    </h4>
                    <span className="font-mono text-xs text-slate-400">
                      {VOCABULARY_POWER_LIST[selectedVocabIndex].phonetic} • {VOCABULARY_POWER_LIST[selectedVocabIndex].partOfSpeech}
                    </span>
                  </div>

                  <span className="text-xs font-mono px-2.5 py-1 bg-amber-950 text-amber-300 rounded-md border border-amber-800">
                    POWER WORD
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="text-sm md:text-base text-slate-200 font-medium leading-relaxed bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                    {VOCABULARY_POWER_LIST[selectedVocabIndex].definition}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 bg-rose-950/20 border border-rose-800/40 rounded-xl space-y-1">
                      <span className="font-mono text-[10px] text-rose-400 font-bold uppercase block">
                        The Street Trap / Misconception:
                      </span>
                      <p className="text-slate-300">
                        {VOCABULARY_POWER_LIST[selectedVocabIndex].streetMisconception}
                      </p>
                    </div>

                    <div className="p-4 bg-emerald-950/20 border border-emerald-800/40 rounded-xl space-y-1">
                      <span className="font-mono text-[10px] text-emerald-400 font-bold uppercase block">
                        Real-Life Example in Action:
                      </span>
                      <p className="text-slate-300">
                        {VOCABULARY_POWER_LIST[selectedVocabIndex].realLifeExample}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-amber-950/20 border border-amber-500/30 rounded-xl text-xs text-amber-200 flex items-center gap-3">
                    <Quote className="w-5 h-5 text-amber-400 shrink-0" />
                    <span className="font-serif italic">
                      {VOCABULARY_POWER_LIST[selectedVocabIndex].anitaNote}
                    </span>
                  </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                  <button
                    onClick={() =>
                      setSelectedVocabIndex((prev) =>
                        prev === 0 ? VOCABULARY_POWER_LIST.length - 1 : prev - 1
                      )
                    }
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition"
                  >
                    ← Previous Word
                  </button>

                  <div className="flex items-center gap-1.5">
                    {VOCABULARY_POWER_LIST.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedVocabIndex(i)}
                        className={`w-2.5 h-2.5 rounded-full transition-all ${
                          selectedVocabIndex === i
                            ? "bg-amber-400 w-6"
                            : "bg-slate-700 hover:bg-slate-500"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={() =>
                      setSelectedVocabIndex((prev) =>
                        prev === VOCABULARY_POWER_LIST.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition flex items-center gap-1"
                  >
                    <span>Next Word</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* TAB 5: 4-H, SCOUTS & CAMPING RETREATS                       */}
      {/* ----------------------------------------------------------- */}
      {activeTab === "afterschool" && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 md:p-8 space-y-6 shadow-xl">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-xl font-bold text-slate-100 font-serif flex items-center gap-2">
                <Tent className="w-5 h-5 text-emerald-400" />
                4-H, Scouts, Camping & Positive Afterschool Hub
              </h3>
              <p className="text-xs text-slate-400">
                Growing up, we had Girl Scouts, Boy Scouts, camping with trusted mentors, and 4-H programs that catered to true community needs. We bring that back for today's youth.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {POSITIVE_AFTERSCHOOL_ORGANIZATIONS.map((org, i) => (
                <div
                  key={i}
                  className="p-6 bg-slate-950 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4 hover:border-emerald-500/40 transition"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider block">
                      {org.tagline}
                    </span>
                    <h4 className="text-base font-bold text-slate-100">{org.name}</h4>
                    <p className="text-xs text-slate-400 font-light leading-relaxed">
                      {org.description}
                    </p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-800/80">
                    <span className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                      Hands-On Activities:
                    </span>
                    <ul className="space-y-1.5">
                      {org.activities.map((act, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-amber-200 italic font-serif">
                    "{org.legacyNote}"
                  </div>
                </div>
              ))}
            </div>

            {/* APWTH Lennox Camping & Nature Retreat Announcement */}
            <div className="p-6 bg-gradient-to-r from-emerald-950/50 via-slate-900 to-emerald-950/30 rounded-2xl border border-emerald-500/40 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold tracking-wider">
                  Upcoming Lennox Youth Outdoor Experience
                </span>
                <h4 className="text-lg font-bold text-slate-100 font-serif">
                  Lennox Youth Mountain & Wilderness Camping Retreat
                </h4>
                <p className="text-xs text-slate-300 max-w-xl font-light">
                  3 days under the stars in the Angeles National Forest. Campfires, wilderness hiking, team survival challenges, and life skills circles away from city noise. 100% free under APWTH 501(c)(3) sponsorship.
                </p>
              </div>

              <button
                onClick={() => {
                  if (!campEnrolled) {
                    setCampEnrolled(true);
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(
                        new CustomEvent("earn-little-tokens", {
                          detail: { amount: 20, reason: "Camping Retreat Inquiry" },
                        })
                      );
                    }
                  }
                }}
                className={`px-5 py-3 font-bold text-xs rounded-xl shadow-lg transition shrink-0 flex items-center gap-2 ${
                  campEnrolled
                    ? "bg-emerald-500 text-slate-950 ring-2 ring-emerald-300"
                    : "bg-emerald-600 hover:bg-emerald-500 text-white"
                }`}
              >
                {campEnrolled ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-slate-950" />
                    <span>Inquiry Logged (+20 Tokens Awarded!)</span>
                  </>
                ) : (
                  <span>Inquire for Camping Retreat</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
