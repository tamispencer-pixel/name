import React, { useEffect, useMemo, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shuffle, Pause, Play, Copy, Check, ArrowRight, HeartHandshake } from "lucide-react";
import { FRUIT_CATEGORIES } from "../data/categoriesData";

export interface GraceAffirmationItem {
  id: string;
  fruitId: string;
  fruitName: string;
  quote: string;
  affirmation: string;
  sourceAuthor: string;
}

interface DailyGraceAffirmationProps {
  onSelectFruit?: (fruitId: string) => void;
  onOpenSessions?: () => void;
}

const CURATED_SPIRIT_QUOTES: GraceAffirmationItem[] = [
  {
    id: "grace-love-1",
    fruitId: "love",
    fruitName: "Love (Charity)",
    quote: "Unconditional love is the currency of the second chance. It's not a transaction; it's a seed.",
    affirmation: "Today I choose to treat myself and others with dignity, patience, and unselfish respect.",
    sourceAuthor: "Dr. Evelyn Ross · Late Night Grace"
  },
  {
    id: "grace-joy-1",
    fruitId: "joy",
    fruitName: "Joy (Rejoicing)",
    quote: "Sorrow may last for a night, but joy has a secret passcode to your morning. You have to let it in.",
    affirmation: "My joy is anchored in breath, purpose, and grace—not temporary setbacks.",
    sourceAuthor: "Pastor Thomas Clay · The Rejoicing Hour"
  },
  {
    id: "grace-peace-1",
    fruitId: "peace",
    fruitName: "Peace (Shalom)",
    quote: "Real peace is the presence of an anchor in your boat, not the absence of waves.",
    affirmation: "I step away from chaos and guard a calm, steady heart in every conversation today.",
    sourceAuthor: "Sarah Lindqvist · Shalom Sanctuary"
  },
  {
    id: "grace-patience-1",
    fruitId: "patience",
    fruitName: "Patience (Long-suffering)",
    quote: "Patience is not passive. Patience is holding your shield of trust high while the clock ticks down.",
    affirmation: "I trust the pace of real growth and refuse to give up on my healing or future.",
    sourceAuthor: "Pastor Samuel Cole · Lessons of the Seed"
  },
  {
    id: "grace-kindness-1",
    fruitId: "kindness",
    fruitName: "Kindness (Benignity)",
    quote: "A kind word is a medicine that bypasses the ego and speaks directly to a weary soul.",
    affirmation: "I look for one practical way today to lift someone else's burden with quiet kindness.",
    sourceAuthor: "Dr. Ken Rivers · Echoes of Grace"
  },
  {
    id: "grace-goodness-1",
    fruitId: "goodness",
    fruitName: "Goodness (Integrity)",
    quote: "Moral courage is choosing truth and integrity even when nobody is applauding.",
    affirmation: "I keep my hands clean and stand for what is right, fair, and honorable.",
    sourceAuthor: "Gabriel Ross · Standing Tall in the Wind"
  },
  {
    id: "grace-faithfulness-1",
    fruitId: "faithfulness",
    fruitName: "Faithfulness (Fidelity)",
    quote: "Showing up faithfully in small promises builds the bridge to an unshakable future.",
    affirmation: "I stay consistent in my commitments, keep my Plan B alive, and honor my word.",
    sourceAuthor: "Lila Mercer · The Golden Promise"
  },
  {
    id: "grace-gentleness-1",
    fruitId: "gentleness",
    fruitName: "Gentleness (Meekness)",
    quote: "True strength is power under calm control—protecting fragile spirits without raising a fist.",
    affirmation: "I answer tension with composure, strength, and respectful speech.",
    sourceAuthor: "Coach Ray · The Silent Warrior"
  },
  {
    id: "grace-selfcontrol-1",
    fruitId: "selfcontrol",
    fruitName: "Self-Control (Temperance)",
    quote: "He who masters his own spirit is stronger than one who captures a city. Self-control is freedom.",
    affirmation: "I govern my impulses, protect my focus, and take ownership of my next right step.",
    sourceAuthor: "Dr. Keith Vance · Temperance Track"
  }
];

export const DailyGraceAffirmation: React.FC<DailyGraceAffirmationProps> = ({
  onSelectFruit,
  onOpenSessions
}) => {
  const pool = useMemo<GraceAffirmationItem[]>(() => {
    const derivedFromCategories: GraceAffirmationItem[] = [];
    FRUIT_CATEGORIES.forEach((cat) => {
      cat.sessions.forEach((session) => {
        if (session.quote) {
          derivedFromCategories.push({
            id: `cat-${cat.id}-${session.id}`,
            fruitId: cat.id,
            fruitName: cat.name,
            quote: session.quote,
            affirmation: cat.definition,
            sourceAuthor: `${session.author} · ${session.title}`
          });
        }
      });
    });

    const combined = [...CURATED_SPIRIT_QUOTES];
    derivedFromCategories.forEach((item) => {
      if (!combined.some((existing) => existing.quote === item.quote)) {
        combined.push(item);
      }
    });
    return combined;
  }, []);

  const [currentIndex, setCurrentIndex] = useState<number>(() =>
    Math.floor(Math.random() * CURATED_SPIRIT_QUOTES.length)
  );
  const [isRotating, setIsRotating] = useState<boolean>(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return true;
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const pickRandomNext = useCallback(() => {
    setCurrentIndex((prev) => {
      if (pool.length <= 1) return 0;
      let next = Math.floor(Math.random() * pool.length);
      if (next === prev) {
        next = (prev + 1) % pool.length;
      }
      return next;
    });
  }, [pool.length]);

  useEffect(() => {
    if (!isRotating) return;
    const timer = window.setInterval(pickRandomNext, 12000);
    return () => window.clearInterval(timer);
  }, [isRotating, pickRandomNext]);

  const activeQuote = pool[currentIndex] || CURATED_SPIRIT_QUOTES[0];

  const handleCopy = () => {
    const formatted = `"${activeQuote.quote}" — ${activeQuote.fruitName} (${activeQuote.sourceAuthor}) | Daily Grace Affirmation · A Place Where There's Hope`;
    navigator.clipboard.writeText(formatted);
    setCopiedId(activeQuote.id);
    window.setTimeout(() => setCopiedId(null), 2400);
  };

  return (
    <section
      aria-label="Daily Grace Affirmation"
      className="bg-slate-900/75 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-bold text-slate-100">
              Daily Grace Affirmation
            </h2>
            <p className="text-xs text-slate-400">
              <span>Fruits of the Spirit Reflection</span>
              <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
              <span className="text-amber-300 font-medium">{activeQuote.fruitName}</span>
              <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
              <span>{currentIndex + 1} of {pool.length}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={pickRandomNext}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>New Affirmation</span>
          </button>

          <button
            type="button"
            onClick={() => setIsRotating((prev) => !prev)}
            aria-pressed={isRotating}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer"
          >
            {isRotating ? (
              <>
                <Pause className="w-3.5 h-3.5 text-emerald-400" />
                <span>Pause Rotation</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-amber-400" />
                <span>Resume Rotation</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer"
          >
            {copiedId === activeQuote.id ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Quote</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="pt-5 min-h-[124px] flex flex-col justify-between gap-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeQuote.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="space-y-3"
          >
            <blockquote className="font-serif text-lg sm:text-2xl text-amber-100 leading-relaxed">
              &ldquo;{activeQuote.quote}&rdquo;
            </blockquote>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              <span className="font-semibold text-emerald-300">Daily Affirmation: </span>
              {activeQuote.affirmation}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="pt-3 border-t border-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
          <span>{activeQuote.sourceAuthor}</span>

          <div className="flex flex-wrap items-center gap-4">
            {onSelectFruit && (
              <button
                type="button"
                onClick={() => onSelectFruit(activeQuote.fruitId)}
                className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded cursor-pointer"
              >
                <span>Read {activeQuote.fruitName} Story</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {onOpenSessions && (
              <button
                type="button"
                onClick={onOpenSessions}
                className="inline-flex items-center gap-1 font-semibold text-cyan-300 hover:text-cyan-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 rounded cursor-pointer"
              >
                <span>Join Live Zoom &amp; Tuesday Meet</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
