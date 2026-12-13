import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Moon,
  Sun,
  Sparkles,
  Music,
  Clock,
  Radio,
  Sliders,
  CloudRain,
  Flame,
  Wind,
  Waves,
  Heart,
  ChevronRight,
  Headphones
} from "lucide-react";
import { RELAXATION_AUDIO_CHANNELS, AudioChannelPreset } from "../data/educationalResourceData";

interface RelaxationMusicPlayerProps {
  initialChannelId?: string;
  isCompact?: boolean;
}

export function RelaxationMusicPlayer({
  initialChannelId,
  isCompact = false
}: RelaxationMusicPlayerProps) {
  const [selectedChannel, setSelectedChannel] = useState<AudioChannelPreset>(() => {
    if (initialChannelId) {
      const found = RELAXATION_AUDIO_CHANNELS.find((c) => c.id === initialChannelId);
      if (found) return found;
    }
    return RELAXATION_AUDIO_CHANNELS[0];
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [isMuted, setIsMuted] = useState(false);
  const [activeAmbience, setActiveAmbience] = useState<"none" | "rain" | "crickets" | "waves" | "hearth">("none");
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [sleepTimeRemaining, setSleepTimeRemaining] = useState<number | null>(null);
  const [currentNoteIndex, setCurrentNoteIndex] = useState(0);

  // Web Audio Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const musicTimerRef = useRef<any>(null);
  const ambienceTimerRef = useRef<any>(null);
  const sleepCountdownRef = useRef<any>(null);

  // Initialize Web Audio Context
  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(volume, ctx.currentTime);
      masterGain.connect(ctx.destination);

      audioCtxRef.current = ctx;
      masterGainRef.current = masterGain;
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return { ctx: audioCtxRef.current, master: masterGainRef.current! };
  };

  // Update volume
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      const targetVol = isMuted ? 0 : volume;
      masterGainRef.current.gain.setTargetAtTime(targetVol, audioCtxRef.current.currentTime, 0.05);
    }
  }, [volume, isMuted]);

  // Play a musical note with rich acoustic/rhodes envelope
  const playMelodicTone = (freq: number, type: OscillatorType = "sine", duration = 1.4, isChord = false) => {
    try {
      const { ctx, master } = getAudioContext();
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      // Configure soft tone
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      // Lowpass filter for warm, cozy feel
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(isChord ? 850 : 1200, ctx.currentTime);
      filter.Q.setValueAtTime(1.5, ctx.currentTime);

      const now = ctx.currentTime;
      const peakVol = isChord ? 0.08 : 0.16;

      // Smooth attack and gentle decay
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(peakVol, now + 0.12);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(master);

      osc.start(now);
      osc.stop(now + duration + 0.1);
    } catch {
      // Audio autoplay or web audio policy handling
    }
  };

  // Play ambient soundscape (Rain, Crickets, Waves, Hearth)
  const playAmbientPulse = () => {
    if (activeAmbience === "none") return;
    try {
      const { ctx, master } = getAudioContext();
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      const ambGain = ctx.createGain();

      if (activeAmbience === "rain") {
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(800, ctx.currentTime);
        filter.Q.setValueAtTime(0.8, ctx.currentTime);
        ambGain.gain.setValueAtTime(0.04, ctx.currentTime);
      } else if (activeAmbience === "waves") {
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(350, ctx.currentTime);
        ambGain.gain.setValueAtTime(0.06, ctx.currentTime);
      } else if (activeAmbience === "hearth") {
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(500, ctx.currentTime);
        ambGain.gain.setValueAtTime(0.05, ctx.currentTime);
      } else if (activeAmbience === "crickets") {
        filter.type = "highpass";
        filter.frequency.setValueAtTime(3200, ctx.currentTime);
        ambGain.gain.setValueAtTime(0.015, ctx.currentTime);
      }

      noise.connect(filter);
      filter.connect(ambGain);
      ambGain.connect(master);

      noise.start();
      setTimeout(() => {
        try {
          noise.stop();
          noise.disconnect();
        } catch {}
      }, 2000);
    } catch {}
  };

  // Music loop execution
  useEffect(() => {
    if (isPlaying) {
      const beatInterval = (60 / selectedChannel.tempoBpm) * 1000;
      let noteStep = 0;

      musicTimerRef.current = setInterval(() => {
        const notes = selectedChannel.melodyNotes;
        if (notes && notes.length > 0) {
          const currentFreq = notes[noteStep % notes.length];
          // Determine wave type based on genre
          let oscType: OscillatorType = "sine";
          if (selectedChannel.genre === "soft_jazz") oscType = "triangle";
          else if (selectedChannel.genre === "rnb_sleep") oscType = "sine";
          else if (selectedChannel.genre === "classical_mozart") oscType = "triangle";
          else if (selectedChannel.genre === "classical_beethoven") oscType = "sine";
          else if (selectedChannel.genre === "soft_christmas") oscType = "sine";
          else if (selectedChannel.genre === "uplifting_gospel") oscType = "triangle";

          // Play melody note
          playMelodicTone(currentFreq, oscType, 1.8, false);

          // Sub-bass harmony on root beat
          if (noteStep % 4 === 0) {
            playMelodicTone(currentFreq / 2, "sine", 2.4, true);
          }

          setCurrentNoteIndex(noteStep % notes.length);
          noteStep++;
        }
      }, beatInterval);

      // Ambience interval
      if (activeAmbience !== "none") {
        ambienceTimerRef.current = setInterval(() => {
          playAmbientPulse();
        }, 1800);
      }
    } else {
      if (musicTimerRef.current) clearInterval(musicTimerRef.current);
      if (ambienceTimerRef.current) clearInterval(ambienceTimerRef.current);
    }

    return () => {
      if (musicTimerRef.current) clearInterval(musicTimerRef.current);
      if (ambienceTimerRef.current) clearInterval(ambienceTimerRef.current);
    };
  }, [isPlaying, selectedChannel, activeAmbience]);

  // Sleep Timer countdown
  useEffect(() => {
    if (sleepTimerMinutes && isPlaying) {
      setSleepTimeRemaining(sleepTimerMinutes * 60);

      sleepCountdownRef.current = setInterval(() => {
        setSleepTimeRemaining((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(sleepCountdownRef.current);
            setIsPlaying(false);
            setSleepTimerMinutes(null);
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (sleepCountdownRef.current) clearInterval(sleepCountdownRef.current);
      setSleepTimeRemaining(null);
    }

    return () => {
      if (sleepCountdownRef.current) clearInterval(sleepCountdownRef.current);
    };
  }, [sleepTimerMinutes, isPlaying]);

  const togglePlay = () => {
    getAudioContext();
    setIsPlaying(!isPlaying);
  };

  const handleSelectChannel = (channel: AudioChannelPreset) => {
    setSelectedChannel(channel);
    if (!isPlaying) {
      setIsPlaying(true);
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl backdrop-blur-md">
      {/* Header & Tagline */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-inner">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-100">
                The Quiet Soul Sanctuary
              </h3>
              <span className="text-[10px] font-semibold bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 px-2 py-0.5 rounded-full">
                Sleep & Worship Companion
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Soft Jazz • Jon B Neo-Soul Bedtime • Mozart • Beethoven • Christmas Carols • Uplifting Gospel Hymns
            </p>
          </div>
        </div>

        {/* Sleep Timer Indicator */}
        <div className="flex items-center gap-2">
          {sleepTimeRemaining !== null && (
            <span className="text-xs font-mono bg-purple-950/80 text-purple-300 border border-purple-800/60 px-2.5 py-1 rounded-lg flex items-center gap-1.5 animate-pulse">
              <Moon className="w-3.5 h-3.5 text-purple-400" />
              Sleep in {formatCountdown(sleepTimeRemaining)}
            </span>
          )}
        </div>
      </div>

      {/* Main Playback Bar */}
      <div className="py-5 flex flex-col md:flex-row items-center justify-between gap-5">
        {/* Currently Playing Track Info */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button
            onClick={togglePlay}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-lg shrink-0 ${
              isPlaying
                ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-amber-500/20 scale-105"
                : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:brightness-110"
            }`}
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
          </button>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                {selectedChannel.genre.replace("_", " ")}
              </span>
              {isPlaying && (
                <span className="flex items-center gap-0.5">
                  <span className="w-1 h-3 bg-emerald-400 animate-pulse rounded-full" />
                  <span className="w-1 h-4 bg-emerald-400 animate-pulse delay-75 rounded-full" />
                  <span className="w-1 h-2 bg-emerald-400 animate-pulse delay-150 rounded-full" />
                </span>
              )}
            </div>
            <h4 className="text-sm font-bold text-white leading-snug">
              {selectedChannel.name}
            </h4>
            <p className="text-xs text-slate-400 font-light max-w-md line-clamp-1">
              {selectedChannel.artistInspiration}
            </p>
          </div>
        </div>

        {/* Controls: Volume, Sleep Timer, Ambience */}
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-end">
          {/* Master Volume */}
          <div className="flex items-center gap-2 bg-slate-950/60 px-3 py-1.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="text-slate-400 hover:text-white"
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-slate-300" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(parseFloat(e.target.value));
                if (isMuted) setIsMuted(false);
              }}
              className="w-20 accent-indigo-400 h-1 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Sleep Timer Selector */}
          <div className="flex items-center gap-1 bg-slate-950/60 px-2 py-1 rounded-xl border border-slate-800 text-xs">
            <Clock className="w-3.5 h-3.5 text-slate-400 ml-1" />
            <button
              onClick={() => setSleepTimerMinutes(null)}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                sleepTimerMinutes === null ? "bg-indigo-600/30 text-indigo-300" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Off
            </button>
            <button
              onClick={() => setSleepTimerMinutes(15)}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                sleepTimerMinutes === 15 ? "bg-indigo-600/30 text-indigo-300" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              15m
            </button>
            <button
              onClick={() => setSleepTimerMinutes(30)}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                sleepTimerMinutes === 30 ? "bg-indigo-600/30 text-indigo-300" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              30m
            </button>
            <button
              onClick={() => setSleepTimerMinutes(60)}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                sleepTimerMinutes === 60 ? "bg-indigo-600/30 text-indigo-300" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              60m
            </button>
          </div>
        </div>
      </div>

      {/* Ambience Layer Selector */}
      <div className="pt-3 pb-4 border-t border-slate-800/60 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mr-2">
          Natural Ambience Layer:
        </span>
        <button
          onClick={() => setActiveAmbience("none")}
          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
            activeAmbience === "none" ? "bg-slate-800 text-white border border-slate-700" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          None
        </button>
        <button
          onClick={() => setActiveAmbience("rain")}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
            activeAmbience === "rain" ? "bg-cyan-950 text-cyan-300 border border-cyan-700" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <CloudRain className="w-3.5 h-3.5 text-cyan-400" />
          Soft Rain
        </button>
        <button
          onClick={() => setActiveAmbience("crickets")}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
            activeAmbience === "crickets" ? "bg-emerald-950 text-emerald-300 border border-emerald-700" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Wind className="w-3.5 h-3.5 text-emerald-400" />
          Night Crickets
        </button>
        <button
          onClick={() => setActiveAmbience("waves")}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
            activeAmbience === "waves" ? "bg-blue-950 text-blue-300 border border-blue-700" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Waves className="w-3.5 h-3.5 text-blue-400" />
          Gentle Waves
        </button>
        <button
          onClick={() => setActiveAmbience("hearth")}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
            activeAmbience === "hearth" ? "bg-amber-950 text-amber-300 border border-amber-700" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          Warm Hearth
        </button>
      </div>

      {/* Grid of All Audio Channels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
        {RELAXATION_AUDIO_CHANNELS.map((channel) => {
          const isSelected = selectedChannel.id === channel.id;
          return (
            <button
              key={channel.id}
              onClick={() => handleSelectChannel(channel)}
              className={`text-left p-3.5 rounded-xl border transition-all relative overflow-hidden group ${
                isSelected
                  ? "bg-gradient-to-br from-indigo-950/70 to-slate-900 border-indigo-500/80 shadow-md ring-1 ring-indigo-500/40"
                  : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60"
              }`}
            >
              {isSelected && isPlaying && (
                <div className="absolute top-0 right-0 w-2 h-full bg-indigo-500 animate-pulse" />
              )}
              <div className="flex items-start justify-between gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  {channel.genre === "soft_jazz" && "🎷 Soft Jazz Trio"}
                  {channel.genre === "rnb_sleep" && "🌙 Jon B Neo-Soul"}
                  {channel.genre === "classical_mozart" && "🎼 Mozart Classical"}
                  {channel.genre === "classical_beethoven" && "🎹 Beethoven Serenity"}
                  {channel.genre === "soft_christmas" && "✨ Soft Christmas Chimes"}
                  {channel.genre === "uplifting_gospel" && "🙏 Uplifting Gospel Hymns"}
                </span>
                {isSelected && isPlaying && (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                    PLAYING
                  </span>
                )}
              </div>
              <h5 className="text-xs font-bold text-white mt-1 group-hover:text-indigo-300 transition-colors">
                {channel.name}
              </h5>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                {channel.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
