import React, { useState, useEffect } from "react";
import {
  Trophy,
  Medal,
  Award,
  Sparkles,
  Coins,
  RefreshCw,
  TrendingUp,
  User,
  ShieldCheck,
  Heart,
  ChevronRight,
  Plus,
  CheckCircle2,
  Zap,
  Star
} from "lucide-react";
import { db, OperationType, handleFirestoreError } from "../lib/firebase";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  query,
  orderBy,
  limit,
  serverTimestamp
} from "firebase/firestore";
import { inspectContentSafety } from "../lib/safetyThreatGuard";

export interface LeaderboardUserEntry {
  id: string;
  userId?: string;
  displayName: string;
  tokenBalance: number;
  badgesCount: number;
  favoriteLesson: string;
  rankBadge: string;
  updatedAt: string;
}

export const INITIAL_SEED_LEADERBOARD: LeaderboardUserEntry[] = [
  {
    id: "seed-marcus",
    displayName: "Marcus T.",
    tokenBalance: 450,
    badgesCount: 6,
    favoriteLesson: "Get a job & always have a hustle on the side — keep your plan B and save.",
    rankBadge: "Grandmaster of Plan B",
    updatedAt: "2026-11-09T18:00:00Z"
  },
  {
    id: "seed-devon",
    displayName: "Devon R.",
    tokenBalance: 375,
    badgesCount: 5,
    favoriteLesson: "Act like you're broke so you can save that money. Essentials first.",
    rankBadge: "Budgeting Champion",
    updatedAt: "2026-11-08T14:30:00Z"
  },
  {
    id: "seed-keisha",
    displayName: "Keisha M.",
    tokenBalance: 325,
    badgesCount: 5,
    favoriteLesson: "Keep your hands clean & your head up high. No street games.",
    rankBadge: "Integrity Leader",
    updatedAt: "2026-11-07T11:15:00Z"
  },
  {
    id: "seed-andre",
    displayName: "Andre W.",
    tokenBalance: 275,
    badgesCount: 4,
    favoriteLesson: "Annita did everything: respect your roof and true friends.",
    rankBadge: "Loyalty & Respect",
    updatedAt: "2026-11-06T16:45:00Z"
  },
  {
    id: "seed-tiana",
    displayName: "Tiana S.",
    tokenBalance: 225,
    badgesCount: 4,
    favoriteLesson: "Practice counting back cash so nobody shortchanges you.",
    rankBadge: "Cashier Masterclass",
    updatedAt: "2026-11-05T09:20:00Z"
  },
  {
    id: "seed-jalen",
    displayName: "Jalen C.",
    tokenBalance: 190,
    badgesCount: 3,
    favoriteLesson: "See everything, say nothing. Speak only what is respectful and true.",
    rankBadge: "Street Wisdom",
    updatedAt: "2026-11-04T13:00:00Z"
  }
];

interface LeaderboardSectionProps {
  currentUser?: any;
  userTokenBalance: number;
  onOpenTokensModal?: () => void;
  compact?: boolean;
}

export const LeaderboardSection: React.FC<LeaderboardSectionProps> = ({
  currentUser,
  userTokenBalance,
  onOpenTokensModal,
  compact = false
}) => {
  const [leaders, setLeaders] = useState<LeaderboardUserEntry[]>(INITIAL_SEED_LEADERBOARD);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [customNickname, setCustomNickname] = useState("");
  const [showSubmitForm, setShowSubmitForm] = useState(false);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    setIsLoading(true);
    try {
      const q = query(collection(db, "token_leaderboard"), orderBy("tokenBalance", "desc"), limit(25));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const fetched: LeaderboardUserEntry[] = [];
        snap.forEach((d) => {
          fetched.push({ id: d.id, ...(d.data() as any) });
        });
        setLeaders(fetched);
      } else {
        // Seed default leaderboard if empty
        setLeaders(INITIAL_SEED_LEADERBOARD);
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, "token_leaderboard");
      } catch {
        // Fallback to seed leaderboard if offline
      }
      setLeaders(INITIAL_SEED_LEADERBOARD);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncMyScore = async () => {
    setIsSubmitting(true);
    try {
      const rawDisplayName =
        customNickname.trim() ||
        currentUser?.displayName ||
        "Youth Scholar";
      const displayName = rawDisplayName.slice(0, 60);

      const safety = inspectContentSafety(displayName, "leaderboard_nickname");
      if (!safety.safe) {
        setSyncFeedback("Display name blocked by Youth Safety & Compliance Shield.");
        return;
      }

      if (!currentUser?.uid) {
        setLeaders((prev) => {
          const updated = prev.filter((p) => p.displayName !== displayName);
          return [
            {
              id: `local_${Date.now()}`,
              displayName,
              tokenBalance: userTokenBalance,
              badgesCount: 6,
              favoriteLesson: "Keep your plan B and save.",
              rankBadge: userTokenBalance >= 300 ? "Grandmaster of Plan B" : "Hope Achiever",
              updatedAt: new Date().toISOString()
            },
            ...updated
          ].sort((a, b) => b.tokenBalance - a.tokenBalance);
        });
        setSyncFeedback("Updated preview locally! Sign in with Google to publish your rank to the live Firestore leaderboard.");
        setShowSubmitForm(false);
        return;
      }

      const entryId = currentUser.uid;
      await setDoc(doc(db, "token_leaderboard", entryId), {
        userId: currentUser.uid,
        displayName,
        tokenBalance: Math.max(0, Math.min(1000000, Math.round(Number(userTokenBalance) || 0))),
        badgesCount: 6,
        favoriteLesson: "Get a job and always have something on the side — keep your Plan B and save.",
        rankBadge: userTokenBalance >= 300 ? "Grandmaster of Plan B" : "Hope Achiever",
        updatedAt: serverTimestamp()
      });

      setSyncFeedback(`Successfully synced ${userTokenBalance} Little Tokens to Firestore!`);
      setShowSubmitForm(false);
      await fetchLeaderboard();
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `token_leaderboard/${currentUser?.uid || "guest"}`);
      } catch {
        // Fallback below
      }
      setSyncFeedback("Sign in with a verified Google account to publish scores to the live leaderboard.");
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSyncFeedback(null), 5000);
    }
  };

  const topThree = leaders.slice(0, 3);
  const remaining = leaders.slice(3);

  return (
    <div className={`space-y-6 ${compact ? "p-0" : ""}`}>
      {/* Top Banner (Full View) */}
      {!compact && (
        <div className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/80 border-2 border-amber-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-3xl shadow-xl shadow-amber-500/20 text-slate-950 font-bold">
                🏆
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                    Firestore Live Ranked
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                    Second Chances Academy
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
                  Little Tokens Community Leaderboard
                </h2>
                <p className="text-xs text-slate-300 max-w-xl mt-0.5">
                  Top scholars and young adults ranked by discipline, life skills drills, budgeting milestones, and keeping clean hands.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={fetchLeaderboard}
                disabled={isLoading}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                title="Refresh Leaderboard"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-amber-400" : ""}`} />
              </button>
              <button
                onClick={() => setShowSubmitForm(!showSubmitForm)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs shadow-lg transition cursor-pointer flex items-center gap-1.5"
              >
                <TrendingUp className="w-4 h-4" />
                <span>Sync My Score ({userTokenBalance} Tokens)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sync Feedback Alert */}
      {syncFeedback && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-2xl text-emerald-200 text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{syncFeedback}</span>
          </div>
          <button onClick={() => setSyncFeedback(null)} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Quick Sync Form Dropdown */}
      {showSubmitForm && (
        <div className="bg-slate-900/90 border border-amber-500/40 rounded-2xl p-4 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white font-mono uppercase flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Post or Update Your Leaderboard Rank
            </span>
            <span className="text-[10px] font-mono text-emerald-400">
              Active Balance: {userTokenBalance} Tokens
            </span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={customNickname}
              onChange={(e) => setCustomNickname(e.target.value)}
              placeholder={currentUser?.displayName || "Enter your name or student alias (e.g. Marcus T.)"}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
            <button
              onClick={handleSyncMyScore}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer shrink-0 flex items-center justify-center gap-1.5 shadow-md"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Post to Firestore</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Top 3 Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {topThree.map((user, idx) => {
          const isFirst = idx === 0;
          const isSecond = idx === 1;
          const isThird = idx === 2;

          return (
            <div
              key={user.id}
              className={`relative overflow-hidden rounded-3xl p-5 border transition-all ${
                isFirst
                  ? "bg-gradient-to-b from-amber-950/70 via-slate-900 to-slate-950 border-amber-400/60 shadow-xl shadow-amber-500/10 md:-translate-y-1.5"
                  : isSecond
                  ? "bg-gradient-to-b from-slate-800/60 to-slate-950 border-slate-700/80 shadow-lg"
                  : "bg-gradient-to-b from-amber-950/30 to-slate-950 border-amber-800/40 shadow-lg"
              }`}
            >
              {/* Podium Badge */}
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-mono font-extrabold flex items-center gap-1.5 shadow ${
                    isFirst
                      ? "bg-amber-400 text-slate-950"
                      : isSecond
                      ? "bg-slate-300 text-slate-950"
                      : "bg-amber-700 text-amber-100"
                  }`}
                >
                  <span>{isFirst ? "🥇 Rank #1" : isSecond ? "🥈 Rank #2" : "🥉 Rank #3"}</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  {user.badgesCount} Badges
                </span>
              </div>

              {/* Avatar & Name */}
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-inner ${
                    isFirst
                      ? "bg-amber-500/30 text-amber-300 border-2 border-amber-400"
                      : isSecond
                      ? "bg-slate-700/40 text-slate-200 border-2 border-slate-400"
                      : "bg-amber-800/30 text-amber-400 border-2 border-amber-600"
                  }`}
                >
                  {user.displayName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-serif">{user.displayName}</h3>
                  <span className="text-[10px] font-mono text-amber-400 font-semibold block">
                    {user.rankBadge}
                  </span>
                </div>
              </div>

              {/* Balance Card */}
              <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between mb-3">
                <span className="text-xs text-slate-400 font-medium">Little Tokens</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-mono font-extrabold text-amber-300">
                    {user.tokenBalance}
                  </span>
                  <span className="text-xs">🪙</span>
                </div>
              </div>

              {/* Life Lesson Quote */}
              <p className="text-[11px] text-slate-300 italic font-light line-clamp-2 leading-relaxed">
                "{user.favoriteLesson}"
              </p>
            </div>
          );
        })}
      </div>

      {/* Ranks 4+ Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <span className="text-xs font-bold text-white font-mono uppercase flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Honorable Mentions & Ranks (4+)</span>
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            {leaders.length} Mentees Ranked
          </span>
        </div>

        <div className="divide-y divide-slate-800/60">
          {remaining.map((user, idx) => (
            <div
              key={user.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-800/30 px-2 rounded-xl transition"
            >
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  #{idx + 4}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-100">{user.displayName}</span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-slate-800 text-amber-300 border border-slate-700">
                      {user.rankBadge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 italic font-light line-clamp-1">
                    "{user.favoriteLesson}"
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <span className="text-xs font-mono font-bold text-amber-400">
                  {user.tokenBalance} 🪙
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  {user.badgesCount} badges
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
