import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail,
  Send,
  X,
  CheckCircle2,
  AlertCircle,
  FileEdit,
  Sparkles,
  Shield,
  User,
  Heart,
  BookOpen
} from "lucide-react";
import { sendGmailEmail, createGmailDraft, formatDevotionalEmailHtml } from "../lib/gmailService";

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  accessToken: string | null;
  currentUser: any;
  onRequireAuth: () => void;
  defaultData?: {
    fruitName?: string;
    declaration?: string;
    userSituation?: string;
    storySegment?: string;
    prayer?: string;
    studyQuestions?: string[];
    userNotes?: string;
    customSubject?: string;
  };
}

export const EmailModal: React.FC<EmailModalProps> = ({
  isOpen,
  onClose,
  accessToken,
  currentUser,
  onRequireAuth,
  defaultData,
}) => {
  const [recipient, setRecipient] = useState("");
  const [recipientRole, setRecipientRole] = useState<"mentor" | "parent" | "friend" | "self" | "custom">("mentor");
  const [subject, setSubject] = useState(
    defaultData?.customSubject ||
      `Reflection: ${defaultData?.fruitName || "Life Skills"} - Teen Talk: Let's Talk • Our Voice`
  );
  const [personalMessage, setPersonalMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isDrafting, setIsDrafting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  if (!isOpen) return null;

  const handleRoleSelect = (role: "mentor" | "parent" | "friend" | "self" | "custom") => {
    setRecipientRole(role);
    if (role === "self" && currentUser?.email) {
      setRecipient(currentUser.email);
    }
  };

  const generateFullHtml = () => {
    const devotionalHtml = formatDevotionalEmailHtml({
      fruitName: defaultData?.fruitName || "Restoration",
      declaration: defaultData?.declaration || "",
      userSituation: defaultData?.userSituation || "",
      storySegment: defaultData?.storySegment || "",
      prayer: defaultData?.prayer || "",
      studyQuestions: defaultData?.studyQuestions || [],
      userNotes: (personalMessage ? `Personal Message from ${currentUser?.displayName || "Author"}:\n${personalMessage}\n\n` : "") + (defaultData?.userNotes || ""),
      senderName: currentUser?.displayName || currentUser?.email || "Youth Participant",
    });
    return devotionalHtml;
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) {
      onRequireAuth();
      return;
    }
    if (!recipient.trim()) {
      setStatusMessage({ type: "error", text: "Please provide a valid recipient email address." });
      return;
    }

    setIsSending(true);
    setStatusMessage(null);

    try {
      const htmlBody = generateFullHtml();
      await sendGmailEmail(accessToken, {
        to: recipient.trim(),
        subject: subject.trim(),
        bodyHtml: htmlBody,
        from: currentUser?.email || undefined,
      });

      setStatusMessage({
        type: "success",
        text: `Email successfully sent to ${recipient}!`,
      });
      setTimeout(() => {
        onClose();
        setStatusMessage(null);
      }, 2000);
    } catch (err: any) {
      console.error("Failed to send email via Gmail:", err);
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to send email. Please check your Gmail connection.",
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!accessToken) {
      onRequireAuth();
      return;
    }
    if (!recipient.trim()) {
      setStatusMessage({ type: "error", text: "Please enter a recipient email before saving draft." });
      return;
    }

    setIsDrafting(true);
    setStatusMessage(null);

    try {
      const htmlBody = generateFullHtml();
      await createGmailDraft(accessToken, {
        to: recipient.trim(),
        subject: subject.trim(),
        bodyHtml: htmlBody,
        from: currentUser?.email || undefined,
      });

      setStatusMessage({
        type: "success",
        text: "Draft saved to your Gmail account successfully!",
      });
    } catch (err: any) {
      console.error("Failed to save Gmail draft:", err);
      setStatusMessage({
        type: "error",
        text: err.message || "Could not save draft to Gmail.",
      });
    } finally {
      setIsDrafting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative text-slate-100 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-gradient-to-br from-amber-500/20 to-red-500/20 border border-amber-500/30 rounded-xl text-amber-400">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-slate-100">
                  Send Reflection via Gmail
                </h3>
                <p className="text-[11px] text-slate-400 font-light">
                  Share this Teen Talk, Expressions & Voices reflection & testimony with someone you trust
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-slate-300 p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!accessToken ? (
            <div className="p-6 text-center space-y-4 bg-slate-950 rounded-xl border border-slate-800">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-serif text-base text-slate-200">Connect Your Gmail Account</h4>
                <p className="text-xs text-slate-400 font-light max-w-md mx-auto mt-1">
                  To send and draft devotionals directly from your account, sign in with Google to authorize Gmail access.
                </p>
              </div>
              <button
                onClick={onRequireAuth}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-450 hover:to-amber-550 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md inline-flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Sign in with Google & Enable Gmail
              </button>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-4">
              {/* Recipient Role Presets */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase text-slate-400 font-semibold block">
                  Quick Share Presets:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleRoleSelect("mentor")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                      recipientRole === "mentor"
                        ? "bg-amber-950 text-amber-300 border-amber-800"
                        : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200"
                    }`}
                  >
                    <User className="w-3 h-3" /> Accountability Mentor
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoleSelect("parent")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                      recipientRole === "parent"
                        ? "bg-amber-950 text-amber-300 border-amber-800"
                        : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200"
                    }`}
                  >
                    <Heart className="w-3 h-3" /> Parent / Guardian
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoleSelect("self")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                      recipientRole === "self"
                        ? "bg-amber-950 text-amber-300 border-amber-800"
                        : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200"
                    }`}
                  >
                    <BookOpen className="w-3 h-3" /> Send to Myself
                  </button>
                </div>
              </div>

              {/* Recipient input */}
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-slate-400 font-semibold">
                  Recipient Email Address <span className="text-amber-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="mentor@example.com, parent@example.com"
                  className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl px-3 py-2.5 border border-slate-800 focus:border-amber-400 outline-none"
                />
              </div>

              {/* Subject input */}
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-slate-400 font-semibold">
                  Subject Line
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl px-3 py-2.5 border border-slate-800 focus:border-amber-400 outline-none"
                />
              </div>

              {/* Personal Note intro */}
              <div className="space-y-1">
                <label className="text-[11px] font-mono uppercase text-slate-400 font-semibold">
                  Add Personal Note / Message (Optional)
                </label>
                <textarea
                  rows={2}
                  value={personalMessage}
                  onChange={(e) => setPersonalMessage(e.target.value)}
                  placeholder="Hey, I wanted to share this reflection on second chances and what I'm learning..."
                  className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl p-3 border border-slate-800 focus:border-amber-400 outline-none resize-none"
                />
              </div>

              {/* Reflection summary preview card */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 text-xs space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-amber-400 font-bold uppercase">
                  <span>Attached Reflection Content</span>
                  <span>{defaultData?.fruitName || "Restoration"}</span>
                </div>
                {defaultData?.declaration && (
                  <p className="text-slate-300 italic line-clamp-2">
                    &ldquo;{defaultData.declaration}&rdquo;
                  </p>
                )}
                <span className="text-[10px] text-slate-500 block">
                  Includes formatted story, Quiet Breath Prayer, questions & personal journal notes.
                </span>
              </div>

              {/* Status Alert */}
              {statusMessage && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                    statusMessage.type === "success"
                      ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800"
                      : "bg-red-950/80 text-red-300 border border-red-800"
                  }`}
                >
                  {statusMessage.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={isDrafting || isSending}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <FileEdit className="w-3.5 h-3.5" />
                  {isDrafting ? "Saving Draft..." : "Save as Draft"}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-400 rounded-xl text-xs transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSending || isDrafting}
                    className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-450 hover:to-amber-550 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {isSending ? "Sending..." : "Send via Gmail"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
