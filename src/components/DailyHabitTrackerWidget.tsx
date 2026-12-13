import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Check,
  Coins,
  Flame,
  Plus,
  Trash2,
  Award,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { inspectContentSafety } from "../lib/safetyThreatGuard";

export interface DailyCharacterHabit {
  id: string;
  pillar: string;
  title: string;
  rewardTokens: number;
  isCustom?: boolean;
}

interface DailyHabitStorageState {
  customHabits: DailyCharacterHabit[];
  dailyLogs: Record<
    string,
    {
      completedIds: string[];
      awardedIds: string[];
      bonusAwarded: boolean;
    }
  >;
}

interface DailyHabitTrackerWidgetProps {
  tokenBalance: number;
  onEarnTokens: (amount: number, reason: string) => void;
  onOpenTokensModal: () => void;
}

const STORAGE_KEY = "apwth_daily_character_habits_v1";
const DAILY_SWEEP_BONUS = 25;

const DEFAULT_CHARACTER_HABITS: DailyCharacterHabit[] = [
  {
    id: "habit-love-respect",
    pillar: "Love & Respect",
    title: "Speak with dignity and encouragement to someone today",
    rewardTokens: 10,
  },
  {
    id: "habit-peace-pause",
    pillar: "Peace & Self-Control",
    title: "Pause and take 5 calm breaths before reacting under stress",
    rewardTokens: 10,
  },
  {
    id: "habit-goodness-word",
    pillar: "Goodness & Integrity",
    title: "Keep my word on one responsibility with clean hands and no shortcuts",
    rewardTokens: 10,
  },
  {
    id: "habit-plan-b",
    pillar: "Faithfulness & Plan B",
    title: "Spend 15 minutes advancing my schoolwork, craft, savings, or Plan B",
    rewardTokens: 15,
  },
  {
    id: "habit-kindness-act",
    pillar: "Kindness & Service",
    title: "Complete one quiet act of kindness for family, a peer, or community",
    rewardTokens: 10,
  },
  {
    id: "habit-patience-reflect",
    pillar: "Patience & Reflection",
    title: "Read a Peace Story, listen to a class, or write a journal reflection",
    rewardTokens: 10,
  },
];

function getLocalDateKey(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getShortWeekday(offsetDays: number): { label: string; dayNum: string; key: string } {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return {
    label: date.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2),
    dayNum: String(date.getDate()),
    key: getLocalDateKey(offsetDays),
  };
}

function loadHabitStorage(): DailyHabitStorageState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { customHabits: [], dailyLogs: {} };
    }
    const parsed = JSON.parse(raw) as DailyHabitStorageState;
    return {
      customHabits: Array.isArray(parsed?.customHabits) ? parsed.customHabits.slice(0, 4) : [],
      dailyLogs: parsed?.dailyLogs && typeof parsed.dailyLogs === "object" ? parsed.dailyLogs : {},
    };
  } catch {
    return { customHabits: [], dailyLogs: {} };
  }
}

export const DailyHabitTrackerWidget: React.FC<DailyHabitTrackerWidgetProps> = ({
  tokenBalance,
  onEarnTokens,
  onOpenTokensModal,
}) => {
  const todayKey = getLocalDateKey(0);

  const [storage, setStorage] = useState<DailyHabitStorageState>(() => loadHabitStorage());
  const [newHabitTitle, setNewHabitTitle] = useState("");
  const [newHabitPillar, setNewHabitPillar] = useState("Character Goal");
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: "reward" | "info" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    try {
      // Keep only the last 35 days of history so localStorage stays lightweight
      const cutoffKey = getLocalDateKey(-35);
      const prunedLogs: DailyHabitStorageState["dailyLogs"] = {};
      (
        Object.entries(storage.dailyLogs) as Array<
          [string, DailyHabitStorageState["dailyLogs"][string]]
        >
      ).forEach(([k, v]) => {
        if (k >= cutoffKey && v) {
          prunedLogs[k] = v;
        }
      });
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          customHabits: storage.customHabits,
          dailyLogs: prunedLogs,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [storage]);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = window.setTimeout(() => setFeedbackMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  const allHabits = useMemo<DailyCharacterHabit[]>(
    () => [...DEFAULT_CHARACTER_HABITS, ...storage.customHabits],
    [storage.customHabits]
  );

  const todayLog = storage.dailyLogs[todayKey] || {
    completedIds: [],
    awardedIds: [],
    bonusAwarded: false,
  };

  const completedCount = allHabits.filter((h) => todayLog.completedIds.includes(h.id)).length;
  const totalCount = allHabits.length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const tokensEarnedToday = useMemo(() => {
    const habitPoints = allHabits.reduce(
      (sum, h) => (todayLog.awardedIds.includes(h.id) ? sum + h.rewardTokens : sum),
      0
    );
    return habitPoints + (todayLog.bonusAwarded ? DAILY_SWEEP_BONUS : 0);
  }, [allHabits, todayLog]);

  const streakDays = useMemo(() => {
    let streak = 0;
    const hasTodayActivity = todayLog.completedIds.length > 0;
    let offset = hasTodayActivity ? 0 : -1;

    while (offset >= -35) {
      const key = getLocalDateKey(offset);
      const log = storage.dailyLogs[key];
      if (log && log.completedIds.length > 0) {
        streak += 1;
        offset -= 1;
      } else {
        break;
      }
    }
    return streak;
  }, [storage.dailyLogs, todayLog.completedIds.length]);

  const last7Days = useMemo(() => {
    return [-6, -5, -4, -3, -2, -1, 0].map((offset) => {
      const info = getShortWeekday(offset);
      const log = storage.dailyLogs[info.key];
      const count = log?.completedIds?.length || 0;
      return {
        ...info,
        isToday: offset === 0,
        count,
        completedAll: Boolean(log?.bonusAwarded),
      };
    });
  }, [storage.dailyLogs]);

  const handleToggleHabit = (habit: DailyCharacterHabit) => {
    const isCurrentlyCompleted = todayLog.completedIds.includes(habit.id);

    if (isCurrentlyCompleted) {
      // Allow unchecking visually without deducting or allowing re-farming tokens
      const nextCompleted = todayLog.completedIds.filter((id) => id !== habit.id);
      setStorage((prev) => ({
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [todayKey]: {
            completedIds: nextCompleted,
            awardedIds: todayLog.awardedIds,
            bonusAwarded: todayLog.bonusAwarded,
          },
        },
      }));
      return;
    }

    const nextCompleted = [...todayLog.completedIds, habit.id];
    const alreadyAwarded = todayLog.awardedIds.includes(habit.id);
    const nextAwardedIds = alreadyAwarded
      ? todayLog.awardedIds
      : [...todayLog.awardedIds, habit.id];

    const allNowDone = allHabits.every((h) => nextCompleted.includes(h.id));
    const shouldAwardBonus = allNowDone && !todayLog.bonusAwarded;

    setStorage((prev) => ({
      ...prev,
      dailyLogs: {
        ...prev.dailyLogs,
        [todayKey]: {
          completedIds: nextCompleted,
          awardedIds: nextAwardedIds,
          bonusAwarded: todayLog.bonusAwarded || shouldAwardBonus,
        },
      },
    }));

    let totalRewardNow = 0;
    if (!alreadyAwarded) {
      totalRewardNow += habit.rewardTokens;
    }
    if (shouldAwardBonus) {
      totalRewardNow += DAILY_SWEEP_BONUS;
    }

    if (totalRewardNow > 0) {
      const reason = shouldAwardBonus
        ? `Daily Character Goal (${habit.pillar}) + All-Goals Sweep Bonus`
        : `Daily Character Goal: ${habit.pillar}`;
      onEarnTokens(totalRewardNow, reason);
      setFeedbackMessage({
        type: "reward",
        text: shouldAwardBonus
          ? `All daily goals complete! +${totalRewardNow} Little Tokens earned (includes +${DAILY_SWEEP_BONUS} sweep bonus).`
          : `+${habit.rewardTokens} Little Tokens earned for ${habit.pillar}.`,
      });
    } else {
      setFeedbackMessage({
        type: "info",
        text: `${habit.pillar} checked off (tokens already claimed for today).`,
      });
    }
  };

  const handleAddCustomHabit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = newHabitTitle.trim();
    const trimmedPillar = newHabitPillar.trim() || "Personal Goal";

    if (!trimmedTitle) return;
    if (storage.customHabits.length >= 4) {
      setFeedbackMessage({
        type: "info",
        text: "You can keep up to 4 custom daily goals active at once.",
      });
      return;
    }

    const safety = inspectContentSafety(`${trimmedPillar} ${trimmedTitle}`, "daily_habit_tracker");
    if (!safety.safe) {
      setFeedbackMessage({
        type: "error",
        text: "Entry blocked by the Youth Sanctuary Safety Shield.",
      });
      return;
    }

    const created: DailyCharacterHabit = {
      id: `custom-habit-${Date.now()}`,
      pillar: trimmedPillar.slice(0, 28),
      title: trimmedTitle.slice(0, 110),
      rewardTokens: 5,
      isCustom: true,
    };

    setStorage((prev) => ({
      ...prev,
      customHabits: [...prev.customHabits, created],
    }));
    setNewHabitTitle("");
    setNewHabitPillar("Character Goal");
    setIsAddingCustom(false);
    setFeedbackMessage({
      type: "info",
      text: "Custom daily character goal added (+5 Little Tokens when completed).",
    });
  };

  const handleRemoveCustomHabit = (habitId: string) => {
    setStorage((prev) => {
      const currentLog = prev.dailyLogs[todayKey];
      return {
        customHabits: prev.customHabits.filter((h) => h.id !== habitId),
        dailyLogs: currentLog
          ? {
              ...prev.dailyLogs,
              [todayKey]: {
                ...currentLog,
                completedIds: currentLog.completedIds.filter((id) => id !== habitId),
              },
            }
          : prev.dailyLogs,
      };
    });
  };

  const handleResetTodayChecks = () => {
    setStorage((prev) => ({
      ...prev,
      dailyLogs: {
        ...prev.dailyLogs,
        [todayKey]: {
          completedIds: [],
          awardedIds: todayLog.awardedIds,
          bonusAwarded: todayLog.bonusAwarded,
        },
      },
    }));
    setFeedbackMessage({
      type: "info",
      text: "Today's checklist cleared. Earned Little Tokens stay safely in your balance.",
    });
  };

  const formattedToday = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return (
    <section
      aria-label="Daily Character Habit Tracker"
      className="bg-slate-900/75 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
            <span className="font-mono text-amber-400 font-semibold">{formattedToday}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="tabular-nums">
              {completedCount} of {totalCount} goals checked ({completionPct}%)
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-emerald-300 font-medium tabular-nums">
              +{tokensEarnedToday} Tokens today
            </span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-100">
            Daily Character Habit Tracker
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Check off daily Fruits of the Spirit &amp; Plan B character actions to earn Little Tokens. Complete every goal in one day for a +{DAILY_SWEEP_BONUS} Token sweep bonus.
          </p>
        </div>

        {/* Right Utility Actions & Streak */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs">
            <Flame
              className={`w-4 h-4 shrink-0 ${
                streakDays > 0 ? "text-amber-400" : "text-slate-500"
              }`}
            />
            <span className="font-semibold text-slate-100 tabular-nums">
              {streakDays} {streakDays === 1 ? "Day" : "Days"}
            </span>
            <span className="text-slate-400">Streak</span>
          </div>

          <button
            type="button"
            onClick={onOpenTokensModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer whitespace-nowrap"
          >
            <Coins className="w-4 h-4 shrink-0" />
            <span className="tabular-nums">{tokenBalance} Little Tokens</span>
          </button>
        </div>
      </div>

      {/* Progress Bar & 7-Day Consistency Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">
              {todayLog.bonusAwarded
                ? "Daily Sweep Complete — All Character Goals Met"
                : `Complete ${totalCount - completedCount} more ${
                    totalCount - completedCount === 1 ? "goal" : "goals"
                  } to unlock +${DAILY_SWEEP_BONUS} Bonus Tokens`}
            </span>
            <span className="font-mono text-amber-300 font-semibold tabular-nums">
              {completionPct}%
            </span>
          </div>
          <div
            className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800"
            role="progressbar"
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily character goals completion"
          >
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {/* Quiet 7-Day Activity Strip */}
        <div className="lg:col-span-5 flex items-center justify-between sm:justify-end gap-2">
          <span className="text-[11px] text-slate-400 mr-1 hidden sm:inline">Last 7 days</span>
          <div className="flex items-center gap-1.5">
            {last7Days.map((d) => (
              <div
                key={d.key}
                title={`${d.key}: ${d.count} goals checked`}
                className={`w-9 py-1.5 rounded-lg border text-center transition-colors ${
                  d.completedAll
                    ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-200"
                    : d.count > 0
                    ? "bg-amber-500/15 border-amber-400/50 text-amber-200"
                    : d.isToday
                    ? "bg-slate-950 border-slate-600 text-slate-200"
                    : "bg-slate-950/60 border-slate-800/80 text-slate-500"
                }`}
              >
                <div className="text-[10px] font-medium leading-none">{d.label}</div>
                <div className="text-[11px] font-mono font-semibold tabular-nums mt-1 leading-none">
                  {d.dayNum}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inline Reward Feedback Toast */}
      <AnimatePresence>
        {feedbackMessage && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            role="status"
            className={`px-4 py-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
              feedbackMessage.type === "reward"
                ? "bg-emerald-950/70 border-emerald-500/40 text-emerald-200"
                : feedbackMessage.type === "error"
                ? "bg-rose-950/70 border-rose-500/40 text-rose-200"
                : "bg-slate-950 border-slate-700 text-slate-200"
            }`}
          >
            {feedbackMessage.type === "reward" ? (
              <Award className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{feedbackMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Character Goals Checklist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {allHabits.map((habit) => {
          const isDone = todayLog.completedIds.includes(habit.id);
          const isClaimed = todayLog.awardedIds.includes(habit.id);

          return (
            <div
              key={habit.id}
              className={`group flex items-stretch rounded-xl border transition-colors ${
                isDone
                  ? "bg-emerald-950/25 border-emerald-500/40"
                  : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
              }`}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={isDone}
                onClick={() => handleToggleHabit(habit)}
                className="flex-1 text-left p-4 flex items-start gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl cursor-pointer min-h-[44px]"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    isDone
                      ? "bg-emerald-500 border-emerald-400 text-slate-950"
                      : "bg-slate-900 border-slate-600 group-hover:border-amber-400"
                  }`}
                >
                  {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span
                      className={`font-semibold ${
                        isDone ? "text-emerald-300" : "text-amber-300"
                      }`}
                    >
                      {habit.pillar}
                    </span>
                    <span
                      className={`font-mono tabular-nums ${
                        isClaimed ? "text-emerald-400" : "text-slate-400"
                      }`}
                    >
                      {isClaimed
                        ? `+${habit.rewardTokens} Earned`
                        : `+${habit.rewardTokens} Tokens`}
                    </span>
                  </div>
                  <p
                    className={`text-xs sm:text-sm leading-snug ${
                      isDone ? "text-slate-400 line-through" : "text-slate-100"
                    }`}
                  >
                    {habit.title}
                  </p>
                </div>
              </button>

              {habit.isCustom && (
                <button
                  type="button"
                  onClick={() => handleRemoveCustomHabit(habit.id)}
                  aria-label={`Remove custom goal: ${habit.title}`}
                  title="Remove custom goal"
                  className="px-3 text-slate-500 hover:text-rose-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 rounded-r-xl cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Controls: Add Custom Goal & Clear Today's Checkmarks */}
      <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {!isAddingCustom ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsAddingCustom(true)}
              disabled={storage.customHabits.length >= 4}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>Add Personal Character Goal</span>
            </button>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleResetTodayChecks}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Today&apos;s Checks</span>
              </button>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleAddCustomHabit}
            className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <select
              aria-label="Character pillar"
              value={newHabitPillar}
              onChange={(e) => setNewHabitPillar(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-amber-200 outline-none focus:border-amber-400"
            >
              <option value="Character Goal">Character Goal</option>
              <option value="Love & Respect">Love &amp; Respect</option>
              <option value="Peace & Self-Control">Peace &amp; Self-Control</option>
              <option value="Plan B & Savings">Plan B &amp; Savings</option>
              <option value="Kindness & Service">Kindness &amp; Service</option>
              <option value="Faithfulness">Faithfulness</option>
            </select>

            <input
              type="text"
              value={newHabitTitle}
              onChange={(e) => setNewHabitTitle(e.target.value)}
              placeholder="Write your daily character goal (e.g., Help a classmate stay focused)..."
              maxLength={110}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-amber-400"
              autoFocus
            />

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                Save Goal (+5)
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAddingCustom(false);
                  setNewHabitTitle("");
                }}
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {!isAddingCustom && (
          <span className="text-[11px] text-slate-500">
            Progress &amp; Little Tokens save automatically on this device
          </span>
        )}
      </div>
    </section>
  );
};
