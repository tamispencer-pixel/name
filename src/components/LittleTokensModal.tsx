import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Coins,
  Award,
  Sparkles,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShieldCheck,
  Zap,
  TrendingUp,
  Heart
} from "lucide-react";

export interface LittleTokenItem {
  id: string;
  name: string;
  symbol: string;
  ruleTitle: string;
  lesson: string;
  points: number;
  unlocked: boolean;
  unlockedDate?: string;
  category: "survival" | "budgeting" | "character" | "friendship";
}

import { LeaderboardSection } from "./LeaderboardSection";

interface LittleTokensModalProps {
  isOpen: boolean;
  onClose: () => void;
  tokenBalance: number;
  onAddTokens: (amount: number, reason: string) => void;
  onNavigateToAcademy?: () => void;
  currentUser?: any;
}

export const INITIAL_LITTLE_TOKENS: LittleTokenItem[] = [
  {
    id: "token-plan-b",
    name: "Plan B & Hustle Token",
    symbol: "🪙",
    ruleTitle: "Get a Job & Always Have a Hustle on the Side",
    lesson:
      "You told me to get a job and always have you a hustle—have something on the side. Need a little money, have your backup. Keep your plan B and save.",
    points: 25,
    unlocked: true,
    unlockedDate: "Earned • Annita's Core Lesson",
    category: "survival",
  },
  {
    id: "token-act-broke",
    name: "Act Like You're Broke Token",
    symbol: "🪙",
    ruleTitle: "Act Like You're Broke So You Can Save That Money",
    lesson:
      "When you got money and you want to spend it, act like you're broke so you can save that money. Buy essentials, pay your share, and never show off.",
    points: 25,
    unlocked: true,
    unlockedDate: "Earned • Cash & Savings Milestone",
    category: "budgeting",
  },
  {
    id: "token-clean-hands",
    name: "Clean Hands & Head Up Token",
    symbol: "🪙",
    ruleTitle: "Keep Your Hands Clean & Your Head Up",
    lesson:
      "Never touch stolen packages or street scams. Keep your hands clean, your head up high, and your dignity intact.",
    points: 25,
    unlocked: true,
    unlockedDate: "Earned • Character & Integrity",
    category: "character",
  },
  {
    id: "token-see-everything",
    name: "See Everything, Say Nothing Token",
    symbol: "🪙",
    ruleTitle: "Keep Your Mouth Shut & Never Run Games on People",
    lesson:
      "Nobody run games on people. Watch everything, keep your mouth quiet, avoid gossip, and speak only what is honest, respectful, and true.",
    points: 25,
    unlocked: true,
    unlockedDate: "Earned • Street Wisdom",
    category: "character",
  },
  {
    id: "token-respect-roof",
    name: "Respect The Roof & True Friend Token",
    symbol: "🪙",
    ruleTitle: "Annita Did Everything — Mutual Loyalty & Roof Over Head",
    lesson:
      "Annita is my friend who opened her door when nobody cared. When you saw Annita you saw Sammy, when you saw Sammy you saw Annita. Respect your roof and true friends.",
    points: 25,
    unlocked: true,
    unlockedDate: "Earned • Respect & Gratitude",
    category: "friendship",
  },
  {
    id: "token-grocery-cashier",
    name: "Aisle-by-Aisle Grocery & Change Token",
    symbol: "🪙",
    ruleTitle: "Payday Masterclass & Counting Back Change",
    lesson:
      "Walk down every aisle, put money aside for rent and light bills first, and practice counting back cash so no clerk or street can shortchange you.",
    points: 25,
    unlocked: true,
    unlockedDate: "Earned • Practical Life Skill",
    category: "budgeting",
  },
];

export const LittleTokensModal: React.FC<LittleTokensModalProps> = ({
  isOpen,
  onClose,
  tokenBalance,
  onAddTokens,
  onNavigateToAcademy,
  currentUser,
}) => {
  const [awardFeedback, setAwardFeedback] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"shelf" | "leaderboard">("shelf");

  if (!isOpen) return null;

  const handleQuickEarn = (amount: number, reason: string) => {
    onAddTokens(amount, reason);
    setAwardFeedback(`+${amount} Tokens Earned: ${reason}`);
    setTimeout(() => {
      setAwardFeedback(null);
    }, 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="relative p-6 border-b border-slate-800 bg-slate-950/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-bold text-2xl">
              🪙
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-slate-100 font-serif">
                  My Little Tokens & Life Skills
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-[10px] font-mono text-amber-300">
                  Hope Rewards
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Tangible tokens of dignity, savings, Plan B hustles, and survival wisdom.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {/* Tab Selector */}
            <div className="bg-slate-900 p-1 rounded-xl border border-slate-800 flex items-center gap-1">
              <button
                onClick={() => setActiveTab("shelf")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  activeTab === "shelf"
                    ? "bg-amber-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Tokens Shelf
              </button>
              <button
                onClick={() => setActiveTab("leaderboard")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                  activeTab === "leaderboard"
                    ? "bg-amber-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <span>🏆 Leaderboard</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {activeTab === "leaderboard" ? (
            <LeaderboardSection
              currentUser={currentUser}
              userTokenBalance={tokenBalance}
              onOpenTokensModal={() => setActiveTab("shelf")}
              compact
            />
          ) : (
            <>
          {/* Feedback banner */}
          <AnimatePresence>
            {awardFeedback && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-2xl text-emerald-200 text-xs font-semibold flex items-center gap-2 shadow-lg"
              >
                <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
                <span>{awardFeedback}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Big Token Balance Display Card */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-950/60 via-slate-900 to-amber-900/40 border-2 border-amber-500/40 p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-yellow-500 via-amber-400 to-yellow-200 p-1 shadow-2xl flex items-center justify-center animate-pulse">
                  <div className="w-full h-full rounded-full bg-slate-950 flex flex-col items-center justify-center border-2 border-amber-400 text-center">
                    <span className="text-2xl leading-none">🪙</span>
                    <span className="text-[9px] font-mono text-amber-400 uppercase font-bold tracking-tighter">
                      HOPE
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-amber-300 font-bold block">
                  Current Token Balance
                </span>
                <div className="text-3xl sm:text-4xl font-extrabold text-amber-100 font-serif flex items-center gap-2">
                  <span>{tokenBalance}</span>
                  <span className="text-base text-amber-400 font-sans font-semibold">Tokens</span>
                </div>
                <p className="text-[11px] text-slate-400 max-w-sm mt-0.5">
                  Every token represents real survival discipline, budgeting respect, and clean hands.
                </p>
              </div>
            </div>

            {/* Quick Action Button */}
            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <button
                onClick={() => handleQuickEarn(15, "Daily Check-In & Reflection")}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-900/30 flex items-center justify-center gap-2 transition"
              >
                <Zap className="w-4 h-4 fill-slate-950" />
                <span>Claim Check-In (+15 Tokens)</span>
              </button>

              {onNavigateToAcademy && (
                <button
                  onClick={() => {
                    onClose();
                    onNavigateToAcademy();
                  }}
                  className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center justify-center gap-2 transition"
                >
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  <span>Youth Life Skills Academy</span>
                </button>
              )}
            </div>
          </div>

          {/* Tokens Shelf / Roster */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono uppercase tracking-wider text-amber-300 font-bold flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Your Earned Little Tokens (6 / 6 Acquired)</span>
              </h4>
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                100% Unlocked
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {INITIAL_LITTLE_TOKENS.map((token) => (
                <div
                  key={token.id}
                  className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-amber-500/40 transition-all space-y-2 group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center text-base border border-amber-500/30 shrink-0">
                        {token.symbol}
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-slate-100 group-hover:text-amber-200 transition">
                          {token.name}
                        </h5>
                        <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>{token.unlockedDate}</span>
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/20">
                      +{token.points}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-snug font-light italic">
                    "{token.lesson}"
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Director Desk: Executive Director Award Desk */}
          <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-300 font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Executive Director Token Desk</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">Multi-State 501(c)(3) Verified</span>
            </div>
            <p className="text-xs text-slate-400">
              Reward students or young adults for participating in life skill drills, budgeting exercises, and staying clean:
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={() => handleQuickEarn(25, "Director Award: Budgeting Discipline")}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-200 text-xs font-semibold border border-slate-700 flex items-center gap-1 transition"
              >
                <span>🪙 +25 Budgeting</span>
              </button>
              <button
                onClick={() => handleQuickEarn(50, "Director Award: Respect & Clean Hands")}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-200 text-xs font-semibold border border-slate-700 flex items-center gap-1 transition"
              >
                <span>🪙 +50 Clean Hands</span>
              </button>
              <button
                onClick={() => handleQuickEarn(100, "Director Award: Academy Milestone")}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/40 flex items-center gap-1 transition"
              >
                <span>🪙 +100 Milestone</span>
              </button>
            </div>
          </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="font-light">Second Chances Academy • Founder &amp; Executive Director</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition"
          >
            Close Tokens Desk
          </button>
        </div>
      </motion.div>
    </div>
  );
};
