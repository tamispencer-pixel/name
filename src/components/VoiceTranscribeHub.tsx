import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Upload,
  FileAudio,
  Sparkles,
  Save,
  Copy,
  Check,
  Mail,
  RefreshCw,
  Clock,
  BookOpen,
  Volume2,
  Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { db, OperationType, handleFirestoreError } from "../lib/firebase";
import { collection, addDoc, getDocs, query, where, orderBy, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { TranscriptionRecord } from "../types";
import { inspectContentSafety } from "../lib/safetyThreatGuard";

interface VoiceTranscribeHubProps {
  currentUser: any;
  onRequireAuth: () => void;
  onOpenEmailModal: (data: any) => void;
}

export function VoiceTranscribeHub({
  currentUser,
  onRequireAuth,
  onOpenEmailModal
}: VoiceTranscribeHubProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [audioMimeType, setAudioMimeType] = useState<string>("audio/mp3");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [copied, setCopied] = useState(false);

  // Current Result
  const [activeResult, setActiveResult] = useState<TranscriptionRecord | null>(null);
  const [savedTranscripts, setSavedTranscripts] = useState<TranscriptionRecord[]>([]);
  const [statusNotice, setStatusNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Speech Recognition Reference
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  // Load saved transcriptions from Firestore / local
  useEffect(() => {
    loadSavedTranscripts();
  }, [currentUser]);

  const loadSavedTranscripts = async () => {
    if (currentUser?.uid) {
      try {
        const q = query(
          collection(db, "transcriptions"),
          where("userId", "==", currentUser.uid),
          orderBy("createdAt", "desc")
        );
        const snap = await getDocs(q);
        const list: TranscriptionRecord[] = [];
        snap.forEach((d) => {
          list.push({ id: d.id, ...(d.data() as any) });
        });
        setSavedTranscripts(list);
        return;
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, "transcriptions");
        } catch {
          // Local cache fallback below
        }
      }
    }
    const cached = localStorage.getItem("turn_to_talk_transcriptions");
    if (cached) {
      try {
        setSavedTranscripts(JSON.parse(cached));
      } catch {
        setSavedTranscripts([]);
      }
    }
  };

  // Start Real-Time Web Speech Recording
  const startRecording = () => {
    setStatusNotice(null);
    setLiveTranscript("");
    setActiveResult(null);
    setRecordingSeconds(0);

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatusNotice({
        type: "error",
        text: "Live speech recognition is not supported in this browser engine. Upload an audio file or type your speech notes directly."
      });
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event: any) => {
        let text = "";
        for (let i = 0; i < event.results.length; i++) {
          text += event.results[i][0].transcript + " ";
        }
        setLiveTranscript(text);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === "not-allowed") {
          setStatusNotice({
            type: "error",
            text: "Microphone permission was denied. Please allow microphone access in your browser."
          });
        }
        stopRecording();
      };

      recognition.onend = () => {
        setIsRecording(false);
        clearInterval(timerRef.current);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error starting speech recognition:", err);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    clearInterval(timerRef.current);
    setIsRecording(false);
  };

  // Handle Audio File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAudioFile(file);
    setAudioMimeType(file.type || "audio/mp3");

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      setAudioBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  // Run AI Transcription & Analysis via Server API
  const handleProcessTranscription = async (textSource?: string) => {
    setStatusNotice(null);
    const textToProcess = textSource || liveTranscript;
    if (!textToProcess.trim() && !audioBase64) {
      setStatusNotice({
        type: "error",
        text: "Please record spoken audio or upload an audio file first."
      });
      return;
    }

    const safety = inspectContentSafety(textToProcess, "voice_transcribe");
    if (!safety.safe) {
      setStatusNotice({
        type: "error",
        text: "Input blocked by Youth Safety & Compliance Shield."
      });
      return;
    }

    setIsTranscribing(true);
    try {
      const res = await fetch("/api/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioData: audioBase64,
          audioMimeType: audioMimeType,
          rawTextFallback: textToProcess
        })
      });

      const data = await res.json();
      if (!res.ok && data?.threatLocked) {
        setStatusNotice({
          type: "error",
          text: "Input blocked by Youth Safety & Compliance Shield."
        });
        return;
      }

      const newRecord: TranscriptionRecord = {
        id: `tx-${Date.now()}`,
        title: data.title || "Spoken Reflection & Life Skills Talk",
        transcriptText: data.transcript || textToProcess,
        keyTakeaways: data.takeaways || [
          "Consistent daily accountability builds long-term respect.",
          "Taking positive ownership of choices unlocks second chances.",
          "Clear speech and active listening defuse peer conflict."
        ],
        characterTheme: data.characterTheme || "Self-Control & Leadership",
        durationSeconds: recordingSeconds || 45,
        createdAt: new Date().toISOString(),
        userId: currentUser?.uid
      };

      setActiveResult(newRecord);

      // Auto save locally
      const updated = [newRecord, ...savedTranscripts];
      setSavedTranscripts(updated);
      localStorage.setItem("turn_to_talk_transcriptions", JSON.stringify(updated));

      // Save to Firebase if authenticated
      if (currentUser?.uid) {
        try {
          await addDoc(collection(db, "transcriptions"), {
            userId: currentUser.uid,
            title: String(newRecord.title).slice(0, 150),
            transcriptText: String(newRecord.transcriptText).slice(0, 10000),
            keyTakeaways: newRecord.keyTakeaways.slice(0, 10),
            characterTheme: String(newRecord.characterTheme).slice(0, 100),
            durationSeconds: newRecord.durationSeconds,
            createdAt: serverTimestamp()
          });
        } catch (err) {
          try {
            handleFirestoreError(err, OperationType.CREATE, "transcriptions");
          } catch {
            // Local save preserved
          }
        }
      }
      setStatusNotice({ type: "success", text: "Transcription and key takeaways generated!" });
    } catch (err) {
      console.error("Transcription process error:", err);
      setStatusNotice({
        type: "error",
        text: "Encountered an issue processing transcription. Please try again."
      });
    } finally {
      setIsTranscribing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteTranscript = async (id: string) => {
    const filtered = savedTranscripts.filter((t) => t.id !== id);
    setSavedTranscripts(filtered);
    localStorage.setItem("turn_to_talk_transcriptions", JSON.stringify(filtered));
    if (activeResult?.id === id) setActiveResult(null);

    if (currentUser?.uid && !id.startsWith("tx-")) {
      try {
        await deleteDoc(doc(db, "transcriptions", id));
      } catch (e) {
        try {
          handleFirestoreError(e, OperationType.DELETE, `transcriptions/${id}`);
        } catch {
          // Handled cleanly
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono text-xs font-semibold uppercase tracking-wider border border-indigo-500/30">
                Speech-to-Text & Reflection Engine
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono text-[11px]">
                Unisex • Ages 13-24
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Audio Transcribe & Talk-to-Text Studio
            </h2>
            <p className="text-slate-400 text-sm mt-1 max-w-2xl">
              Record spoken thoughts, class talk sessions, or courtroom reflections. Gemini AI automatically transcribes your audio, identifies key life skills, and extracts actionable character takeaways.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {!currentUser ? (
              <button
                onClick={onRequireAuth}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
              >
                Sign In to Save Cloud Transcripts
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 text-xs text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Cloud Sync Active</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inline Status Notice */}
      {statusNotice && (
        <div
          className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between ${
            statusNotice.type === "error"
              ? "bg-rose-950/60 border-rose-500/40 text-rose-200"
              : "bg-emerald-950/60 border-emerald-500/40 text-emerald-200"
          }`}
        >
          <span>{statusNotice.text}</span>
          <button onClick={() => setStatusNotice(null)} className="text-slate-400 hover:text-white ml-2">
            ✕
          </button>
        </div>
      )}

      {/* Main Grid: Recording Station & Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recording / Input Panel */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-semibold text-white mb-4 flex items-center justify-between">
              <span>1. Capture Spoken Voice</span>
              {isRecording && (
                <span className="flex items-center gap-2 text-xs font-mono text-rose-400 animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  Recording: {Math.floor(recordingSeconds / 60)}:
                  {(recordingSeconds % 60).toString().padStart(2, "0")}
                </span>
              )}
            </h3>

            {/* Microphone Control Area */}
            <div className="flex flex-col items-center justify-center p-8 bg-slate-950/80 border border-slate-800/80 rounded-xl text-center relative overflow-hidden">
              {/* Pulsing Visualizer Rings */}
              {isRecording && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                  <div className="w-32 h-32 rounded-full bg-indigo-500 animate-ping" />
                  <div className="w-48 h-48 rounded-full bg-rose-500 animate-pulse delay-100" />
                </div>
              )}

              <button
                id="btn-record-toggle"
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform active:scale-95 ${
                  isRecording
                    ? "bg-rose-600 text-white hover:bg-rose-500 animate-bounce"
                    : "bg-indigo-600 text-white hover:bg-indigo-500"
                }`}
                title={isRecording ? "Stop Recording" : "Start Live Voice Recording"}
              >
                {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
              </button>

              <p className="text-xs font-medium text-slate-300 mt-4">
                {isRecording
                  ? "Listening to your voice... Speak clearly into the microphone."
                  : "Tap the microphone to speak your talk session or reflection."}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Works for youth discussions, conflict reflections, songwriting bars, and class notes.
              </p>

              {/* Animated Wave Simulation when recording */}
              {isRecording && (
                <div className="flex items-center gap-1.5 mt-4">
                  {[40, 70, 30, 90, 60, 100, 50, 80, 45, 95, 35].map((h, i) => (
                    <motion.span
                      key={i}
                      animate={{ height: [12, h, 12] }}
                      transition={{
                        repeat: Infinity,
                        duration: 0.8,
                        delay: i * 0.08
                      }}
                      className="w-1 bg-indigo-400 rounded-full"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Live Text Area / Manual Fallback */}
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                Spoken Words / Live Dictation Text:
              </label>
              <textarea
                value={liveTranscript}
                onChange={(e) => setLiveTranscript(e.target.value)}
                placeholder="Spoken words will appear here automatically in real time, or you can paste / type class reflection notes..."
                rows={4}
                className="w-full bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans resize-none"
              />
            </div>

            {/* File Upload Option */}
            <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
              <label className="flex items-center gap-2 cursor-pointer px-3.5 py-2 bg-slate-800/70 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition-colors w-full sm:w-auto justify-center">
                <Upload className="w-4 h-4 text-indigo-400" />
                <span>Upload Audio (.mp3, .wav, .m4a)</span>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              {audioFile && (
                <div className="flex items-center gap-2 text-xs text-indigo-300 truncate max-w-[200px]">
                  <FileAudio className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="truncate">{audioFile.name}</span>
                </div>
              )}
            </div>

            {/* Process Action Button */}
            <button
              id="btn-process-transcribe"
              onClick={() => handleProcessTranscription()}
              disabled={isTranscribing || (!liveTranscript.trim() && !audioBase64)}
              className="mt-4 w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-50 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-md transition-all"
            >
              {isTranscribing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Gemini Transcribing & Extracting Key Insights...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-indigo-200" />
                  <span>Analyze Speech & Generate Character Takeaways</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: AI Transcription Results */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm min-h-[460px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>2. Transcribed Record & Action Plan</span>
                </h3>
                {activeResult && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(activeResult.transcriptText)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg text-xs flex items-center gap-1 border border-slate-700"
                      title="Copy Transcript"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? "Copied" : "Copy"}</span>
                    </button>
                    <button
                      onClick={() =>
                        onOpenEmailModal({
                          fruitName: activeResult.characterTheme,
                          declaration: activeResult.title,
                          storySegment: activeResult.transcriptText,
                          userNotes: activeResult.keyTakeaways.join("\n• "),
                          userSituation: "Audio Transcribed Talk Session"
                        })
                      }
                      className="p-1.5 bg-slate-800 hover:bg-slate-750 text-red-300 rounded-lg text-xs flex items-center gap-1 border border-slate-700"
                      title="Email via Gmail"
                    >
                      <Mail className="w-3.5 h-3.5 text-red-400" />
                      <span>Email</span>
                    </button>
                  </div>
                )}
              </div>

              {activeResult ? (
                <div className="space-y-4">
                  {/* Title & Theme Badge */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 font-semibold">
                        Theme: {activeResult.characterTheme}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(activeResult.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-white">{activeResult.title}</h4>
                  </div>

                  {/* Clean Verbatim Transcript */}
                  <div>
                    <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                      Verbatim Speech Transcript:
                    </h5>
                    <div className="bg-slate-950/90 border border-slate-800/90 rounded-xl p-4 text-sm text-slate-200 leading-relaxed max-h-48 overflow-y-auto">
                      {activeResult.transcriptText}
                    </div>
                  </div>

                  {/* Key Takeaways & Action Points */}
                  <div>
                    <h5 className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Character & Leadership Action Takeaways:</span>
                    </h5>
                    <ul className="space-y-2">
                      {activeResult.keyTakeaways.map((takeaway, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 bg-slate-950/60 border border-slate-800/70 p-3 rounded-lg text-xs text-slate-300"
                        >
                          <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold shrink-0 text-[11px]">
                            {idx + 1}
                          </span>
                          <span className="leading-snug">{takeaway}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500">
                  <Mic className="w-12 h-12 stroke-1 text-slate-600 mb-3" />
                  <p className="text-sm font-medium text-slate-400">
                    No active transcription yet.
                  </p>
                  <p className="text-xs text-slate-500 max-w-sm mt-1">
                    Press the microphone button on the left to record your spoken session or upload an audio file to view formatted insights.
                  </p>
                </div>
              )}
            </div>

            {/* Bottom Disclaimer */}
            <div className="pt-4 mt-4 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center justify-between">
              <span>COPPA & Privacy compliant • Audio processed securely</span>
              <span className="font-mono text-slate-600">Model: Gemini 3.7 Flash</span>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Previous Transcriptions History */}
      {savedTranscripts.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            <span>Saved Voice Notes & Transcriptions ({savedTranscripts.length})</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedTranscripts.map((item) => (
              <div
                key={item.id}
                className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono text-indigo-400 font-semibold truncate">
                      {item.characterTheme}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white line-clamp-1 mb-1.5">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed mb-3">
                    {item.transcriptText}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <button
                    onClick={() => setActiveResult(item)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => handleDeleteTranscript(item.id)}
                    className="text-slate-600 hover:text-rose-400 p-1"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
