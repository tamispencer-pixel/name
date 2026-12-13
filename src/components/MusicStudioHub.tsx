import React, { useState, useEffect, useRef } from "react";
import {
  Music,
  Play,
  Square,
  Sparkles,
  Save,
  Trash2,
  Mail,
  Sliders,
  Volume2,
  RefreshCw,
  Plus,
  Disc3,
  Flame,
  FileText
} from "lucide-react";
import { motion } from "motion/react";
import { db, OperationType, handleFirestoreError } from "../lib/firebase";
import { collection, addDoc, getDocs, query, where, orderBy, serverTimestamp } from "firebase/firestore";
import { MusicProject } from "../types";
import { inspectContentSafety } from "../lib/safetyThreatGuard";

interface MusicStudioHubProps {
  currentUser: any;
  onRequireAuth: () => void;
  onOpenEmailModal: (data: any) => void;
}

const GENRES = [
  "Positive Hip-Hop / 16 Bars",
  "R&B & Soul Melodies",
  "Gospel & Praise Anthem",
  "Acoustic & Spoken Word",
  "Afrobeats & Rhythm"
];

const THEMES = [
  "Overcoming Hard Times & Second Chances",
  "Self-Control & Street Discipline",
  "Family Restoration & Hope",
  "Perseverance & Athletic Focus",
  "Community Unity & Brotherhood/Sisterhood"
];

const FRUIT_TAGS = ["Love", "Joy", "Peace", "Patience", "Gentleness", "Goodness", "Faithfulness", "Meekness", "Self-Control"];

export function MusicStudioHub({
  currentUser,
  onRequireAuth,
  onOpenEmailModal
}: MusicStudioHubProps) {
  // Songwriting States
  const [songTitle, setSongTitle] = useState("Rise Through the Storm");
  const [selectedGenre, setSelectedGenre] = useState(GENRES[0]);
  const [selectedTheme, setSelectedTheme] = useState(THEMES[0]);
  const [selectedFruit, setSelectedFruit] = useState(FRUIT_TAGS[8]); // Self-Control
  const [lyrics, setLyrics] = useState(
    `[Chorus]
We rising up through the pressure and rain,
Turning the struggle right into the gain.
Eyes on the future, we walking with grace,
Building a legacy time won't erase.

[Verse 1]
Started off fast with a chip on my shoulder,
Learning the hard way as life's getting older.
Put down the anger, picked up the pen,
Writing the truth of where I have been.`
  );

  const [chorus, setChorus] = useState("");
  const [verseSnippet, setVerseSnippet] = useState("");
  const [chordProgression, setChordProgression] = useState("Am - F - C - G (88 BPM)");
  const [productionTips, setProductionTips] = useState("Layer smooth gospel electric piano with punchy 808 kicks and crisp hi-hats.");
  const [isGeneratingInspiration, setIsGeneratingInspiration] = useState(false);

  // Drum Sequencer States
  const [bpm, setBpm] = useState(90);
  const [isPlayingBeat, setIsPlayingBeat] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // 4 Tracks: Kick, Snare, HiHat, 808 Bass (16 steps each)
  const [grid, setGrid] = useState<boolean[][]>([
    // Track 0: Kick
    [true, false, false, false, false, false, false, false, true, false, false, false, false, false, true, false],
    // Track 1: Snare / Clap
    [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
    // Track 2: Hi-Hat
    [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true],
    // Track 3: Bass / Low End
    [true, false, false, false, false, false, true, false, false, false, false, false, false, true, false, false]
  ]);

  const [savedSongs, setSavedSongs] = useState<MusicProject[]>([]);
  const [studioNotice, setStudioNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const stepTimerRef = useRef<any>(null);

  // Initialize Web Audio Context
  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  // Synthesize Drum Sounds using Web Audio Oscillators
  const playDrumSound = (trackIndex: number) => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;

      if (trackIndex === 0) {
        // Kick Drum: Pitch sweep sine wave
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.12);
        gain.gain.setValueAtTime(1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (trackIndex === 1) {
        // Snare / Clap: Noise + Triangle
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(200, now);
        gain.gain.setValueAtTime(0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
      } else if (trackIndex === 2) {
        // Hi-Hat: Short high frequency burst
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(8000, now);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (trackIndex === 3) {
        // Sub Bass: Deep 808 tone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(55, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.3);
        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      }
    } catch (e) {
      console.warn("Audio synthesis error:", e);
    }
  };

  // Drum Sequencer Step Loop
  useEffect(() => {
    if (isPlayingBeat) {
      const stepIntervalMs = (60 / bpm / 4) * 1000;
      stepTimerRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          const next = (prev + 1) % 16;
          // Play active tracks for this step
          grid.forEach((track, trackIdx) => {
            if (track[next]) {
              playDrumSound(trackIdx);
            }
          });
          return next;
        });
      }, stepIntervalMs);
    } else {
      clearInterval(stepTimerRef.current);
    }
    return () => clearInterval(stepTimerRef.current);
  }, [isPlayingBeat, bpm, grid]);

  // Load Saved Songs
  useEffect(() => {
    loadSavedSongs();
  }, [currentUser]);

  const loadSavedSongs = async () => {
    if (currentUser?.uid) {
      try {
        const q = query(
          collection(db, "music_creations"),
          where("userId", "==", currentUser.uid),
          orderBy("createdAt", "desc")
        );
        const snap = await getDocs(q);
        const list: MusicProject[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
        setSavedSongs(list);
        return;
      } catch (e) {
        try {
          handleFirestoreError(e, OperationType.LIST, "music_creations");
        } catch {
          // Fallback to cached songs below
        }
      }
    }
    const cached = localStorage.getItem("turn_to_talk_music");
    if (cached) {
      try {
        setSavedSongs(JSON.parse(cached));
      } catch {
        setSavedSongs([]);
      }
    }
  };

  // AI Music Inspiration Generator
  const generateMusicInspiration = async () => {
    setStudioNotice(null);
    const safety = inspectContentSafety(`${songTitle} ${lyrics}`, "music_studio_inspire");
    if (!safety.safe) {
      setStudioNotice({ type: "error", text: "Content blocked by Youth Safety & Compliance Shield." });
      return;
    }

    setIsGeneratingInspiration(true);
    try {
      const res = await fetch("/api/music-inspire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: selectedTheme,
          genre: selectedGenre,
          mood: "Uplifting and focused",
          existingLyrics: lyrics
        })
      });

      const data = await res.json();
      if (data.songTitle) setSongTitle(data.songTitle);
      if (data.chorus) setChorus(data.chorus);
      if (data.verseSnippet) setVerseSnippet(data.verseSnippet);
      if (data.chordProgression) setChordProgression(data.chordProgression);
      if (data.productionTips) setProductionTips(data.productionTips);

      // Append generated verse and chorus to lyrics pad
      setLyrics(
        `[Song Title: ${data.songTitle || songTitle}]\n\n[Chorus]\n${data.chorus || ""}\n\n[Verse 1]\n${data.verseSnippet || ""}\n\n[Bridge / Life Reflection]\nStanding on principle with self-control and faith.`
      );
    } catch (err) {
      console.error("Music inspire error:", err);
    } finally {
      setIsGeneratingInspiration(false);
    }
  };

  const toggleGridCell = (trackIdx: number, stepIdx: number) => {
    const updated = grid.map((track, tIdx) => {
      if (tIdx !== trackIdx) return track;
      const copy = [...track];
      copy[stepIdx] = !copy[stepIdx];
      return copy;
    });
    setGrid(updated);
  };

  const handleSaveSong = async () => {
    setStudioNotice(null);
    if (!songTitle.trim() || !lyrics.trim()) {
      setStudioNotice({ type: "error", text: "Please provide a song title and lyrics before saving." });
      return;
    }

    const safety = inspectContentSafety(`${songTitle} ${lyrics}`, "music_studio_save");
    if (!safety.safe) {
      setStudioNotice({ type: "error", text: "Content blocked by Youth Safety & Compliance Shield." });
      return;
    }

    const newProject: MusicProject = {
      id: `song-${Date.now()}`,
      title: songTitle.trim().slice(0, 120),
      genre: selectedGenre,
      tempo: bpm,
      lyrics: lyrics.slice(0, 8000),
      themeFruit: selectedFruit,
      chorus: chorus,
      verseSnippet: verseSnippet,
      chordProgression: chordProgression,
      productionTips: productionTips,
      createdAt: new Date().toISOString(),
      userId: currentUser?.uid
    };

    const updated = [newProject, ...savedSongs];
    setSavedSongs(updated);
    localStorage.setItem("turn_to_talk_music", JSON.stringify(updated));

    if (currentUser?.uid) {
      try {
        await addDoc(collection(db, "music_creations"), {
          userId: currentUser.uid,
          title: newProject.title,
          genre: newProject.genre,
          tempo: newProject.tempo,
          lyrics: newProject.lyrics,
          themeFruit: newProject.themeFruit,
          chordProgression: newProject.chordProgression || "",
          productionTips: newProject.productionTips || "",
          createdAt: serverTimestamp()
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.CREATE, "music_creations");
        } catch {
          // Local copy preserved
        }
      }
    }

    setStudioNotice({ type: "success", text: "Song project saved successfully!" });
    setTimeout(() => setStudioNotice(null), 4000);
  };

  const trackNames = ["Kick Drum", "Snare / Clap", "Hi-Hat (8th)", "808 Sub Bass"];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-mono text-xs font-semibold uppercase tracking-wider border border-purple-500/30">
                Music Classes & Songwriting Studio
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono text-[11px]">
                Unisex • Ages 13-24
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Creative Arts, Beat Production & Songwriting
            </h2>
            <p className="text-slate-400 text-sm mt-1 max-w-2xl">
              Express your life story, character growth, and testimonies through positive music. Compose 16-bar verses, program live drum rhythms, and produce original tracks aligned with Teen Talk, Expressions & Voices.
            </p>
          </div>

          <button
            onClick={handleSaveSong}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all self-start md:self-auto"
          >
            <Save className="w-4 h-4" />
            <span>Save Song Project</span>
          </button>
        </div>
      </div>

      {/* Studio Notice Banner */}
      {studioNotice && (
        <div
          className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between ${
            studioNotice.type === "error"
              ? "bg-rose-950/60 border-rose-500/40 text-rose-200"
              : "bg-emerald-950/60 border-emerald-500/40 text-emerald-200"
          }`}
        >
          <span>{studioNotice.text}</span>
          <button onClick={() => setStudioNotice(null)} className="text-slate-400 hover:text-white ml-2">
            ✕
          </button>
        </div>
      )}

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Drum Sequencer */}
        <div className="lg:col-span-12 xl:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Disc3 className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-bold text-white">Live Beat & Rhythm Sequencer</h3>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 font-mono">BPM:</span>
                  <input
                    type="number"
                    min={60}
                    max={160}
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    className="w-10 bg-transparent text-xs text-purple-300 font-mono font-bold text-center focus:outline-none"
                  />
                </div>
                <button
                  id="btn-play-beat"
                  onClick={() => {
                    getAudioContext();
                    setIsPlayingBeat(!isPlayingBeat);
                  }}
                  className={`p-2 rounded-xl text-white font-bold flex items-center gap-1 text-xs transition-all ${
                    isPlayingBeat
                      ? "bg-rose-600 hover:bg-rose-500"
                      : "bg-purple-600 hover:bg-purple-500 shadow-md"
                  }`}
                >
                  {isPlayingBeat ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                  <span>{isPlayingBeat ? "Stop Beat" : "Play Beat"}</span>
                </button>
              </div>
            </div>

            {/* 16-Step Visual Drum Grid */}
            <div className="space-y-3 pt-2">
              {grid.map((track, trackIdx) => (
                <div key={trackIdx} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium px-1">
                    <span>{trackNames[trackIdx]}</span>
                    <button
                      onClick={() => playDrumSound(trackIdx)}
                      className="text-purple-400 hover:text-purple-300 text-[10px]"
                    >
                      Audition
                    </button>
                  </div>
                  <div className="grid grid-cols-16 gap-1 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800/80">
                    {track.map((active, stepIdx) => (
                      <button
                        key={stepIdx}
                        onClick={() => toggleGridCell(trackIdx, stepIdx)}
                        className={`h-7 rounded-md transition-all ${
                          active
                            ? trackIdx === 0
                              ? "bg-purple-500 shadow-sm"
                              : trackIdx === 1
                              ? "bg-amber-500"
                              : trackIdx === 2
                              ? "bg-cyan-400"
                              : "bg-rose-500"
                            : stepIdx % 4 === 0
                            ? "bg-slate-800/90 hover:bg-slate-700"
                            : "bg-slate-850 hover:bg-slate-750"
                        } ${currentStep === stepIdx && isPlayingBeat ? "ring-2 ring-white scale-105" : ""}`}
                        title={`Step ${stepIdx + 1}`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Production & Chord Progression Notes */}
            <div className="mt-5 p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">Chords / Harmony:</span>
                <span className="font-mono text-purple-300 font-bold">{chordProgression}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{productionTips}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Songwriting & Rhyme Pad */}
        <div className="lg:col-span-12 xl:col-span-7 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
            {/* Song Configuration Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Genre / Style:
                </label>
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  {GENRES.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Story Theme:
                </label>
                <select
                  value={selectedTheme}
                  onChange={(e) => setSelectedTheme(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  {THEMES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Core Expression / Pillar:
                </label>
                <select
                  value={selectedFruit}
                  onChange={(e) => setSelectedFruit(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  {FRUIT_TAGS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Title & AI Inspire Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-3">
              <input
                type="text"
                value={songTitle}
                onChange={(e) => setSongTitle(e.target.value)}
                placeholder="Song / Track Title"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-purple-500"
              />
              <button
                onClick={generateMusicInspiration}
                disabled={isGeneratingInspiration}
                className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all shrink-0"
              >
                {isGeneratingInspiration ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Generating Bars...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI Songwriting Coach</span>
                  </>
                )}
              </button>
            </div>

            {/* Lyrics Text Area */}
            <div>
              <div className="flex items-center justify-between mb-1.5 px-1">
                <span className="text-xs font-semibold text-slate-400">Song Lyrics & Rhyme Notepad:</span>
                <span className="text-[11px] text-slate-500">Character count: {lyrics.length}</span>
              </div>
              <textarea
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                rows={11}
                className="w-full bg-slate-950/90 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 font-mono leading-relaxed resize-none focus:outline-none focus:border-purple-500"
                placeholder="Write your verses, chorus, bridge, and rhymes here..."
              />
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-800/80">
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    onOpenEmailModal({
                      fruitName: selectedFruit,
                      declaration: `Song Lyrics: ${songTitle}`,
                      storySegment: `[Genre: ${selectedGenre}] - [Theme: ${selectedTheme}]\n\n${lyrics}`,
                      userNotes: `Chord Progression: ${chordProgression}\nProduction Tips: ${productionTips}`,
                      userSituation: "Youth Songwriting Studio Project"
                    })
                  }
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-red-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-700"
                >
                  <Mail className="w-3.5 h-3.5 text-red-400" />
                  <span>Email Lyrics</span>
                </button>
              </div>

              <div className="text-[11px] text-slate-500">
                100% clean, character-grounded youth lyrics
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Songs Projects List */}
      {savedSongs.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Music className="w-4 h-4 text-purple-400" />
            <span>My Saved Music Tracks ({savedSongs.length})</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedSongs.map((song) => (
              <div
                key={song.id}
                className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono text-purple-400 font-semibold">
                      {song.themeFruit || "Character Track"}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(song.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white line-clamp-1 mb-1">{song.title}</h4>
                  <p className="text-[11px] text-slate-400 font-mono mb-2">{song.genre}</p>
                  <p className="text-xs text-slate-300 font-mono line-clamp-3 bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                    {song.lyrics}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-800/80">
                  <button
                    onClick={() => {
                      setSongTitle(song.title);
                      setLyrics(song.lyrics);
                      if (song.genre) setSelectedGenre(song.genre);
                    }}
                    className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
                  >
                    Load into Studio →
                  </button>
                  <span className="text-[10px] text-slate-500 font-mono">{song.tempo} BPM</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
