import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail,
  Send,
  Inbox,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  FileEdit,
  Database,
  Cloud,
  CloudUpload,
  User,
  ShieldCheck,
  ExternalLink,
  Sparkles,
  HeartHandshake,
  Clock,
  ChevronRight,
  LogOut,
  LogIn
} from "lucide-react";
import {
  sendGmailEmail,
  createGmailDraft,
  getGmailProfile,
  getRecentGmailMessages,
  GmailProfile,
  GmailMessageSummary,
  formatDevotionalEmailHtml
} from "../lib/gmailService";
import {
  saveReflectionToFirestore,
  fetchUserReflections,
  FirestoreReflection
} from "../lib/firestoreService";
import { FRUIT_CATEGORIES } from "../data/categoriesData";

interface GmailHubProps {
  currentUser: any;
  accessToken: string | null;
  onLogin: () => void;
  onLogout: () => void;
  localJournals: any[];
  onImportJournals: (journals: any[]) => void;
}

export const GmailHub: React.FC<GmailHubProps> = ({
  currentUser,
  accessToken,
  onLogin,
  onLogout,
  localJournals,
  onImportJournals,
}) => {
  const [profile, setProfile] = useState<GmailProfile | null>(null);
  const [messages, setMessages] = useState<GmailMessageSummary[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<GmailMessageSummary | null>(null);

  // Compose State
  const [composeTo, setComposeTo] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [selectedFruitTemplate, setSelectedFruitTemplate] = useState(FRUIT_CATEGORIES[0].name);
  const [isSending, setIsSending] = useState(false);
  const [composeStatus, setComposeStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Firestore Sync State
  const [isSyncingFirestore, setIsSyncingFirestore] = useState(false);
  const [firestoreStatus, setFirestoreStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [cloudReflections, setCloudReflections] = useState<FirestoreReflection[]>([]);

  // Load Gmail profile and messages when accessToken is present
  useEffect(() => {
    if (accessToken) {
      loadProfileAndMessages();
    } else {
      setProfile(null);
      setMessages([]);
    }
  }, [accessToken]);

  const loadProfileAndMessages = async () => {
    if (!accessToken) return;
    setIsLoadingMessages(true);
    try {
      const [profData, msgData] = await Promise.all([
        getGmailProfile(accessToken).catch(() => null),
        getRecentGmailMessages(accessToken, 10, searchFilter).catch(() => []),
      ]);
      if (profData) setProfile(profData);
      setMessages(msgData);
    } catch (err) {
      console.warn("Could not load Gmail details:", err);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleApplyTemplate = (fruitName: string) => {
    setSelectedFruitTemplate(fruitName);
    const fruitObj = FRUIT_CATEGORIES.find((f) => f.name === fruitName) || FRUIT_CATEGORIES[0];
    setComposeSubject(`A Word of Encouragement: ${fruitObj.name} | Youth & Young Adult Turn to Talk`);
    setComposeBody(
      `Hello,\n\nI wanted to share an uplifting reflection from our Youth & Young Adult Turn to Talk session on ${fruitObj.name}.\n\n` +
      `"Second chances are real, and love is always ready to restore what was weary."\n\n` +
      `Testimony & Peace Story Reflection:\n${fruitObj.peaceStory.slice(0, 300)}...\n\n` +
      `Daily Declaration: "Today I walk in grace and truth, knowing my story has purpose."\n\n` +
      `Warm regards,\n${currentUser?.displayName || "A Friend in the Journey"}`
    );
  };

  const handleSendCompose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) {
      onLogin();
      return;
    }
    if (!composeTo.trim()) {
      setComposeStatus({ type: "error", text: "Please provide a valid recipient email." });
      return;
    }

    setIsSending(true);
    setComposeStatus(null);

    try {
      await sendGmailEmail(accessToken, {
        to: composeTo.trim(),
        subject: composeSubject.trim() || "Encouragement from Youth & Young Adult Turn to Talk",
        bodyText: composeBody,
        from: currentUser?.email || undefined,
      });

      setComposeStatus({
        type: "success",
        text: `Email successfully delivered to ${composeTo}!`,
      });
      setComposeTo("");
      setComposeSubject("");
      setComposeBody("");
    } catch (err: any) {
      setComposeStatus({
        type: "error",
        text: err.message || "Failed to send email through Gmail.",
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!accessToken) {
      onLogin();
      return;
    }
    if (!composeTo.trim()) {
      setComposeStatus({ type: "error", text: "Please enter a recipient before saving a draft." });
      return;
    }

    setIsSending(true);
    setComposeStatus(null);

    try {
      await createGmailDraft(accessToken, {
        to: composeTo.trim(),
        subject: composeSubject.trim() || "Draft Reflection",
        bodyText: composeBody,
        from: currentUser?.email || undefined,
      });

      setComposeStatus({
        type: "success",
        text: "Draft successfully saved to your Gmail mailbox!",
      });
    } catch (err: any) {
      setComposeStatus({
        type: "error",
        text: err.message || "Failed to save draft in Gmail.",
      });
    } finally {
      setIsSending(false);
    }
  };

  // Sync Local Journals to Firebase Firestore Database
  const handleSyncToFirestore = async () => {
    if (!currentUser) {
      onLogin();
      return;
    }

    setIsSyncingFirestore(true);
    setFirestoreStatus(null);

    try {
      let count = 0;
      for (const entry of localJournals) {
        await saveReflectionToFirestore(currentUser, entry);
        count++;
      }

      // Fetch updated cloud list
      const cloudData = await fetchUserReflections(currentUser.uid);
      setCloudReflections(cloudData);

      setFirestoreStatus({
        type: "success",
        text: `Successfully synced ${count} reflection journals to your secure Firestore cloud storage!`,
      });
    } catch (err: any) {
      console.error("Firestore sync error:", err);
      setFirestoreStatus({
        type: "error",
        text: err.message || "Unable to sync with Firestore database.",
      });
    } finally {
      setIsSyncingFirestore(false);
    }
  };

  // Pull Cloud Reflections from Firestore to Local
  const handlePullFromFirestore = async () => {
    if (!currentUser) {
      onLogin();
      return;
    }

    setIsSyncingFirestore(true);
    setFirestoreStatus(null);

    try {
      const cloudData = await fetchUserReflections(currentUser.uid);
      setCloudReflections(cloudData);

      if (cloudData.length > 0) {
        const formatted = cloudData.map((c) => ({
          id: c.id,
          timestamp: new Date().toLocaleString(),
          fruitName: c.fruitName,
          userSituation: c.userSituation,
          declaration: c.declaration,
          story: c.storySegment,
          prayer: c.prayer,
          questions: c.studyQuestions,
          userNotes: c.userNotes,
        }));
        onImportJournals(formatted);
        setFirestoreStatus({
          type: "success",
          text: `Loaded ${cloudData.length} reflections from Firestore cloud backup!`,
        });
      } else {
        setFirestoreStatus({
          type: "success",
          text: "No previous cloud reflections found in your Firestore account yet.",
        });
      }
    } catch (err: any) {
      setFirestoreStatus({
        type: "error",
        text: err.message || "Failed to fetch from Firestore.",
      });
    } finally {
      setIsSyncingFirestore(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/60 rounded-2xl p-6 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-gradient-to-br from-red-500/20 via-amber-500/10 to-indigo-500/20 rounded-2xl border border-red-500/30 text-red-400">
            <Mail className="w-9 h-9" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl md:text-2xl font-serif text-slate-100 font-semibold">
                Gmail & Workspace Hub
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-red-950 text-red-300 border border-red-800">
                Gmail OAuth + Firebase
              </span>
            </div>
            <p className="text-xs md:text-sm text-slate-400 font-light max-w-2xl leading-relaxed">
              Connect your Google Account to send devotionals, share study notes with parents and mentors, read your Gmail reflections, and sync all your journal data with Google Cloud Firestore.
            </p>
          </div>
        </div>

        {/* Account / Connect button */}
        <div className="flex-shrink-0">
          {!currentUser ? (
            <button
              onClick={onLogin}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-450 hover:to-amber-550 text-slate-950 font-bold rounded-xl text-xs shadow-lg transition-all flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google
            </button>
          ) : (
            <div className="flex items-center gap-3 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
              <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center font-bold text-xs">
                {currentUser.displayName?.[0] || currentUser.email?.[0] || "U"}
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-slate-200">
                  {currentUser.displayName || "Connected User"}
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {currentUser.email}
                </div>
              </div>
              <button
                onClick={onLogout}
                title="Disconnect Google Account"
                className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-850 transition-colors ml-1"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Grid Layout: Compose / Quick Send on Left, Inbox & Firebase Sync on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Gmail Compose & Spiritual Encouragement Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-lg space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-400" />
                <h3 className="font-serif text-base font-semibold text-slate-100">
                  Compose & Send Message via Gmail
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                Direct Google API
              </span>
            </div>

            {/* Fruit Template Picker */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono uppercase text-slate-400 font-semibold flex items-center justify-between">
                <span>Select Inspiration Template:</span>
                <span className="text-amber-400 lowercase font-normal">click to auto-fill</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FRUIT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleApplyTemplate(cat.name)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      selectedFruitTemplate === cat.name
                        ? "bg-amber-950 text-amber-300 border-amber-800"
                        : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSendCompose} className="space-y-3.5">
              {/* To input */}
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-slate-400 font-semibold">
                  Recipient Email Address
                </label>
                <input
                  type="email"
                  required
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  placeholder="mentor@apwth.org, parent@domain.com, friend@email.com"
                  className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl px-3 py-2.5 border border-slate-800 focus:border-amber-400 outline-none"
                />
              </div>

              {/* Subject input */}
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-slate-400 font-semibold">
                  Email Subject
                </label>
                <input
                  type="text"
                  required
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  placeholder="Youth & Young Adult Turn to Talk Reflection"
                  className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl px-3 py-2.5 border border-slate-800 focus:border-amber-400 outline-none"
                />
              </div>

              {/* Body textarea */}
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-slate-400 font-semibold">
                  Message Content / Reflection Note
                </label>
                <textarea
                  rows={8}
                  required
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  placeholder="Write your email body or click one of the Teen Talk & Voices templates above..."
                  className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl p-3 border border-slate-800 focus:border-amber-400 outline-none font-sans leading-relaxed resize-y"
                />
              </div>

              {/* Status Alert */}
              {composeStatus && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                    composeStatus.type === "success"
                      ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800"
                      : "bg-red-950/80 text-red-300 border border-red-800"
                  }`}
                >
                  {composeStatus.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  )}
                  <span>{composeStatus.text}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={isSending}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <FileEdit className="w-3.5 h-3.5" />
                  Save Draft
                </button>

                <button
                  type="submit"
                  disabled={isSending}
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-450 hover:to-amber-550 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {isSending ? "Sending Email..." : "Send via Gmail"}
                </button>
              </div>
            </form>

          </div>
        </div>

        {/* Right Column: Gmail Messages & Firestore Database Synchronization */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Firebase Cloud Sync Card */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                <h3 className="font-serif text-base font-semibold text-slate-100">
                  Firebase Cloud Persistence
                </h3>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                Firestore DB
              </span>
            </div>

            <p className="text-xs text-slate-400 font-light leading-relaxed">
              Back up your personal covenant declarations, journal entries, and study answers safely to your personal cloud account.
            </p>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Local Journals</span>
                <span className="text-lg font-bold text-amber-300">{localJournals.length}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Cloud Synced</span>
                <span className="text-lg font-bold text-emerald-400">{cloudReflections.length}</span>
              </div>
            </div>

            {firestoreStatus && (
              <div
                className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                  firestoreStatus.type === "success"
                    ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800"
                    : "bg-red-950/80 text-red-300 border border-red-800"
                }`}
              >
                {firestoreStatus.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span className="text-[11px]">{firestoreStatus.text}</span>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={handleSyncToFirestore}
                disabled={isSyncingFirestore}
                className="flex-1 py-2 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 font-semibold border border-emerald-800 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <CloudUpload className="w-3.5 h-3.5" />
                {isSyncingFirestore ? "Syncing..." : "Backup to Cloud"}
              </button>
              <button
                onClick={handlePullFromFirestore}
                disabled={isSyncingFirestore}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 font-semibold border border-slate-700 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Cloud className="w-3.5 h-3.5" />
                Restore from Cloud
              </button>
            </div>
          </div>

          {/* Recent Gmail Activity / Messages Viewer */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Inbox className="w-4 h-4 text-cyan-400" />
                <h3 className="font-serif text-base font-semibold text-slate-100">
                  Gmail Activity & Messages
                </h3>
              </div>
              {accessToken && (
                <button
                  onClick={loadProfileAndMessages}
                  disabled={isLoadingMessages}
                  className="text-slate-400 hover:text-cyan-300 text-xs p-1 rounded transition-colors"
                  title="Refresh Gmail"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingMessages ? "animate-spin" : ""}`} />
                </button>
              )}
            </div>

            {!accessToken ? (
              <div className="p-5 bg-slate-950 rounded-xl border border-slate-850 text-center space-y-2">
                <Mail className="w-6 h-6 text-slate-500 mx-auto" />
                <p className="text-xs text-slate-400">
                  Sign in with your Google Account above to view recent Gmail messages and reflection replies.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {profile && (
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                    <span>Account: {profile.emailAddress}</span>
                    <span className="text-amber-400">{profile.threadsTotal} total threads</span>
                  </div>
                )}

                {/* Messages List */}
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {messages.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-500 font-light">
                      {isLoadingMessages ? "Loading messages from Gmail..." : "No recent messages found."}
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        onClick={() => setSelectedMessage(msg)}
                        className="p-2.5 bg-slate-950 hover:bg-slate-850 rounded-xl border border-slate-850 cursor-pointer transition-colors space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-200 truncate max-w-[200px]">
                            {msg.subject || "(No Subject)"}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {msg.date ? new Date(msg.date).toLocaleDateString() : ""}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-light line-clamp-1">
                          {msg.snippet}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Message Detail Modal */}
      <AnimatePresence>
        {selectedMessage && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-serif text-base font-semibold text-slate-100 truncate">
                  {selectedMessage.subject}
                </h3>
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="text-slate-500 hover:text-slate-300 p-1"
                >
                  ✕
                </button>
              </div>

              <div className="text-xs space-y-1 font-mono text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-850">
                <div>From: {selectedMessage.from}</div>
                <div>To: {selectedMessage.to}</div>
                <div>Date: {selectedMessage.date}</div>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-850 text-xs md:text-sm text-slate-300 font-light leading-relaxed max-h-60 overflow-y-auto">
                {selectedMessage.snippet}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold rounded-xl"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
