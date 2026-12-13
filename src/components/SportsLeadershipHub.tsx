import React, { useState } from "react";
import {
  Trophy,
  Activity,
  Flame,
  CheckCircle2,
  Calendar,
  Clock,
  Shield,
  Zap,
  Target,
  Users,
  Dumbbell
} from "lucide-react";

interface SportsLeadershipHubProps {
  currentUser: any;
  onOpenEmailModal: (data: any) => void;
}

const ATHLETIC_DRILLS = [
  {
    id: "drill-1",
    sport: "Basketball & Court Leadership",
    title: "Defensive Stance & Mental Composure",
    focus: "Patience & Non-Reaction under Pressure",
    duration: "30 mins",
    reps: "5 sets of full-court slides + 50 free throws under fatigue",
    quote: "Composure in the 4th quarter comes from disciplined habits in an empty gym."
  },
  {
    id: "drill-2",
    sport: "Strength & Speed Conditioning",
    title: "Sprint Interval Stamina & Breathwork",
    focus: "Self-Control & Overcoming the Wall",
    duration: "25 mins",
    reps: "10 x 100m sprint intervals (15s rest) with deep nasal recovery breathing",
    quote: "When your lungs burn, your character speaks. Master your mind before the body gives in."
  },
  {
    id: "drill-3",
    sport: "Boxing & Discipline Foundation",
    title: "Precision Shadow Boxing & Guard Reset",
    focus: "Defense First & Emotional Temperance",
    duration: "20 mins",
    reps: "4 x 3-minute rounds focusing on strict guard discipline and balanced footwork",
    quote: "The strongest fighter is not the one throwing wild punches, but the one who cannot be shaken."
  },
  {
    id: "drill-4",
    sport: "Team Sportsmanship",
    title: "Leadership Huddle & Peer Encouragement",
    focus: "Brotherhood / Sisterhood & Humility",
    duration: "15 mins",
    reps: "Daily post-practice character check-in: 1 constructive praise per teammate",
    quote: "A true captain elevates the quietest player in the huddle."
  }
];

export function SportsLeadershipHub({ currentUser, onOpenEmailModal }: SportsLeadershipHubProps) {
  const [completedDrills, setCompletedDrills] = useState<string[]>([]);
  const [gpaGoal, setGpaGoal] = useState("3.5");
  const [weeklyWorkoutGoal, setWeeklyWorkoutGoal] = useState(4);
  const [completedThisWeek, setCompletedThisWeek] = useState(2);

  const toggleDrill = (id: string) => {
    if (completedDrills.includes(id)) {
      setCompletedDrills(completedDrills.filter((d) => d !== id));
    } else {
      setCompletedDrills([...completedDrills, id]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-xs font-semibold uppercase tracking-wider border border-amber-500/30">
                Athletic Discipline & Fitness Academy
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono text-[11px]">
                Boys & Girls • Ages 12-24
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Sports Leadership, Work Ethic & Mental Grit
            </h2>
            <p className="text-slate-400 text-sm mt-1 max-w-2xl">
              Physical discipline reinforces mental self-control. Track your athletic workouts, sportsmanship goals, and student-athlete GPA standards.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-right">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">Target Student GPA</span>
              <span className="text-xl font-bold text-amber-400 font-mono">{gpaGoal} GPA</span>
            </div>
          </div>
        </div>
      </div>

      {/* Athletic Drills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ATHLETIC_DRILLS.map((drill) => {
          const isDone = completedDrills.includes(drill.id);
          return (
            <div
              key={drill.id}
              onClick={() => toggleDrill(drill.id)}
              className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                isDone
                  ? "bg-amber-950/20 border-amber-500/50 shadow-md"
                  : "bg-slate-900 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-semibold">
                    {drill.sport}
                  </span>
                  <h3 className="text-base font-bold text-white mt-0.5">{drill.title}</h3>
                </div>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${
                    isDone
                      ? "bg-amber-500 border-amber-400 text-slate-950"
                      : "border-slate-700 bg-slate-800 text-transparent"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>

              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 rounded bg-slate-950 text-slate-300 font-mono text-[11px] border border-slate-800">
                  Focus: {drill.focus}
                </span>
                <span className="text-[11px] text-slate-500 font-mono">• {drill.duration}</span>
              </div>

              <p className="text-xs text-slate-300 bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/80 mb-3">
                <span className="font-semibold text-slate-200">Routine:</span> {drill.reps}
              </p>

              <blockquote className="text-[11px] text-amber-200/80 italic">
                "{drill.quote}"
              </blockquote>
            </div>
          );
        })}
      </div>
    </div>
  );
}
