import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Bot,
  User,
  Sparkles,
  RefreshCw,
  Trash2,
  ShieldCheck,
  HeartHandshake,
  Music,
  Trophy,
  Scale,
  Flame,
  MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { db, OperationType, handleFirestoreError } from "../lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ChatMessage } from "../types";
import { inspectContentSafety } from "../lib/safetyThreatGuard";

interface GeminiChatVoiceHubProps {
  currentUser: any;
  onRequireAuth: () => void;
  onOpenEmailModal: (data: any) => void;
}

const PRESET_TOPICS = [
  {
    id: "conflict",
    title: "Conflict De-escalation",
    icon: HeartHandshake,
    color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    initialPrompt: "I'm having a disagreement with a peer and need practical ways to handle it without fighting or escalating."
  },
  {
    id: "music",
    title: "Songwriting & Rap Bars",
    icon: Music,
    color: "text-purple-400 border-purple-500/30 bg-purple-500/10",
    initialPrompt: "Help me write a 16-bar positive rap verse about overcoming adversity and finding focus."
  },
  {
    id: "sports",
    title: "Athletic Focus & Grit",
    icon: Trophy,
    color: "text-amber-400 border-amber-500/30 bg-amber-500/10",
    initialPrompt: "How can I maintain mental toughness and stay disciplined when workouts or games get tough?"
  },
  {
    id: "court",
    title: "Court Accountability",
    icon: Scale,
    color: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10",
    initialPrompt: "I'm working through a structured youth program and want advice on demonstrating real accountability to my court officer and family."
  },
  {
    id: "character",
    title: "Teen Talk, Expressions & Voices",
    icon: Flame,
    color: "text-rose-400 border-rose-500/30 bg-rose-500/10",
    initialPrompt: "How do I practice self-control when people test my patience every day at school or work?"
  }
];

export function GeminiChatVoiceHub({
  currentUser,
  onRequireAuth,
  onOpenEmailModal
}: GeminiChatVoiceHubProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("turn_to_talk_chat_history");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return [
      {
        id: "msg-welcome",
        role: "assistant",
        content:
          "Peace and welcome! I am your Turn to Talk AI Mentor. Whether you want to talk through everyday pressures, brainstorm positive song lyrics, sharpen your athletic mindset, or stay accountable to your goals, I'm here for real, respectful conversation. What would you like to talk about today?",
        timestamp: new Date().toISOString()
      }
    ];
  });

  const [inputPrompt, setInputPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceOutputEnabled, setIsVoiceOutputEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("general");
  const [chatNotice, setChatNotice] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    localStorage.setItem("turn_to_talk_chat_history", JSON.stringify(messages));
  }, [messages, isLoading]);

  // Handle Speech Synthesis Readout
  const speakText = (text: string) => {
    if (!isVoiceOutputEnabled || typeof window === "undefined" || !window.speechSynthesis) return;

    window.speechSynthesis.cancel(); // Stop any pending speech
    const cleanText = text.replace(/[*#_`]/g, "").slice(0, 350); // Trim for natural cadence
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Voice Input via Web Speech Recognition
  const toggleSpeechRecognition = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setChatNotice("Microphone speech recognition is not supported in this browser.");
      return;
    }

    if (isListeningMic) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListeningMic(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputPrompt((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListeningMic(false);
      };

      recognition.onerror = () => {
        setIsListeningMic(false);
      };

      recognition.onend = () => {
        setIsListeningMic(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsListeningMic(true);
    } catch (e) {
      console.error(e);
      setIsListeningMic(false);
    }
  };

  // Send Message to Gemini
  const handleSendMessage = async (textToSend?: string) => {
    setChatNotice(null);
    const queryText = textToSend || inputPrompt;
    if (!queryText.trim() || isLoading) return;

    const safety = inspectContentSafety(queryText, "gemini_chat");
    if (!safety.safe) {
      setChatNotice("Message blocked by Youth Safety & Compliance Shield.");
      return;
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: queryText.trim(),
      timestamp: new Date().toISOString()
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputPrompt("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
          userContext: currentUser ? "Signed-in participant" : "Youth participant",
          mode: selectedTopic
        })
      });

      const data = await res.json();
      if (!res.ok && data?.threatLocked) {
        setChatNotice("Message blocked by Youth Safety & Compliance Shield.");
        return;
      }

      const replyText = data.reply || "I'm listening. Let's take the next positive step together.";

      const assistantMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: replyText,
        timestamp: new Date().toISOString()
      };

      setMessages([...newHistory, assistantMsg]);

      // Speak reply if voice is enabled
      speakText(replyText);

      // Save to Firebase if authenticated
      if (currentUser?.uid) {
        try {
          await addDoc(collection(db, "chat_sessions"), {
            userId: currentUser.uid,
            topic: selectedTopic,
            messages: [...newHistory, assistantMsg].slice(-30),
            lastUpdated: serverTimestamp()
          });
        } catch (e) {
          try {
            handleFirestoreError(e, OperationType.CREATE, "chat_sessions");
          } catch {
            // Non-blocking chat persistence
          }
        }
      }
    } catch (err) {
      console.error("Chat error:", err);
      const fallbackMsg: ChatMessage = {
        id: `asst-fb-${Date.now()}`,
        role: "assistant",
        content:
          "Keep your head up and stay focused on what you can control right now. What is the most important positive decision in front of you today?",
        timestamp: new Date().toISOString()
      };
      setMessages([...newHistory, fallbackMsg]);
      speakText(fallbackMsg.content);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    stopSpeaking();
    const reset = [
      {
        id: "msg-welcome",
        role: "assistant" as const,
        content:
          "Conversation cleared. How can I support your leadership and goals right now?",
        timestamp: new Date().toISOString()
      }
    ];
    setMessages(reset);
    localStorage.setItem("turn_to_talk_chat_history", JSON.stringify(reset));
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Animated Avatar Visual */}
            <div className="relative">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all duration-300 ${
                  isSpeaking
                    ? "bg-indigo-600/30 border-indigo-400 shadow-lg shadow-indigo-500/20"
                    : "bg-slate-800 border-slate-700"
                }`}
              >
                <Bot className={`w-7 h-7 ${isSpeaking ? "text-indigo-300 animate-pulse" : "text-slate-300"}`} />
              </div>
              {isSpeaking && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500" />
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono text-xs font-semibold uppercase tracking-wider border border-indigo-500/30">
                  AI Mentor • Voice Conversations
                </span>
                <span className="text-xs text-slate-500 font-mono">Unisex • Ages 13-24</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                Turn to Talk Real-Time Mentorship
              </h2>
              <p className="text-slate-400 text-xs mt-0.5">
                Powered by Gemini 3.7 Flash with Live Audio Voice & Life Skills Guidance
              </p>
            </div>
          </div>

          {/* Voice Output Toggle Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (isSpeaking) stopSpeaking();
                setIsVoiceOutputEnabled(!isVoiceOutputEnabled);
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                isVoiceOutputEnabled
                  ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40 hover:bg-indigo-500/30"
                  : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-750"
              }`}
              title="Toggle AI voice response readout"
            >
              {isVoiceOutputEnabled ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4" />}
              <span>{isVoiceOutputEnabled ? "Voice Audio ON" : "Voice Audio MUTED"}</span>
            </button>

            <button
              onClick={handleClearChat}
              className="p-2 bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-slate-200 rounded-xl text-xs border border-slate-700 transition-colors"
              title="Clear conversation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Preset Fast Prompt Channels */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {PRESET_TOPICS.map((topic) => {
          const Icon = topic.icon;
          const isSelected = selectedTopic === topic.id;
          return (
            <button
              key={topic.id}
              onClick={() => {
                setSelectedTopic(topic.id);
                handleSendMessage(topic.initialPrompt);
              }}
              className={`p-3 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between ${
                isSelected
                  ? "border-indigo-500 bg-indigo-500/10 shadow-sm"
                  : "bg-slate-900 border-slate-800 hover:border-slate-700 hover:bg-slate-850"
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className={`p-1.5 rounded-lg border ${topic.color}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-white truncate">{topic.title}</span>
              </div>
              <span className="text-[11px] text-slate-400 line-clamp-1">
                Start session →
              </span>
            </button>
          );
        })}
      </div>

      {/* Chat Messages Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[520px] shadow-sm overflow-hidden">
        {/* Messages Stream */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-start gap-3 ${
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                  msg.role === "user"
                    ? "bg-slate-700 border-slate-600 text-slate-200"
                    : "bg-indigo-600/30 border-indigo-500/40 text-indigo-300"
                }`}
              >
                {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none shadow-md"
                    : "bg-slate-950/90 border border-slate-800 text-slate-200 rounded-tl-none shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-1">
                  <span className="text-[10px] font-mono text-slate-400 font-medium">
                    {msg.role === "user" ? "You" : "Turn to Talk AI Mentor"}
                  </span>
                  {msg.role === "assistant" && (
                    <button
                      onClick={() => speakText(msg.content)}
                      className="text-slate-400 hover:text-indigo-300 p-0.5"
                      title="Read aloud"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </motion.div>
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 flex items-center justify-center">
                <RefreshCw className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-slate-400 flex items-center gap-2">
                <span>Mentor is formulating advice & guidance...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Dynamic Equalizer Wave Bar when speaking */}
        {isSpeaking && (
          <div className="bg-indigo-950/50 border-t border-indigo-900/50 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-indigo-300 font-medium">
              <Volume2 className="w-4 h-4 text-indigo-400 animate-pulse" />
              <span>Speaking audio response...</span>
            </div>
            <div className="flex items-center gap-1">
              {[20, 50, 80, 40, 90, 60, 30, 75, 45, 85].map((h, i) => (
                <motion.span
                  key={i}
                  animate={{ height: [6, h / 3, 6] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.05 }}
                  className="w-1 bg-indigo-400 rounded-full"
                />
              ))}
            </div>
            <button
              onClick={stopSpeaking}
              className="text-xs text-rose-400 hover:text-rose-300 underline font-semibold"
            >
              Stop Audio
            </button>
          </div>
        )}

        {/* Chat Notice */}
        {chatNotice && (
          <div className="px-4 py-2 bg-rose-950/60 border-t border-rose-500/40 text-xs text-rose-200 flex items-center justify-between">
            <span>{chatNotice}</span>
            <button onClick={() => setChatNotice(null)} className="text-slate-400 hover:text-white ml-2">
              ✕
            </button>
          </div>
        )}

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-slate-950/90 border-t border-slate-800">
          <div className="flex items-center gap-2">
            <button
              onClick={toggleSpeechRecognition}
              className={`p-3 rounded-xl border transition-all ${
                isListeningMic
                  ? "bg-rose-600 text-white border-rose-500 animate-pulse"
                  : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750"
              }`}
              title={isListeningMic ? "Stop voice listening" : "Speak your message via microphone"}
            >
              {isListeningMic ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              id="input-chat-prompt"
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSendMessage();
              }}
              placeholder="Ask about conflict de-escalation, songwriting rhymes, athletic focus, or life choices..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />

            <button
              id="btn-chat-send"
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputPrompt.trim()}
              className="px-4 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm transition-all"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
