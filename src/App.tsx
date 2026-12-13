import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { jsPDF } from "jspdf";
import {
  Heart,
  Sun,
  Hourglass,
  Sparkles,
  ShieldAlert,
  Anchor,
  Feather,
  Activity,
  Play,
  Pause,
  Tv,
  Radio,
  BookOpen,
  Send,
  Database,
  ArrowRight,
  BookMarked,
  User,
  Clock,
  Volume2,
  ListRestart,
  PlusCircle,
  BrainCircuit,
  MessageSquare,
  HelpCircle,
  Download,
  Check,
  RotateCcw,
  VolumeX,
  FileSpreadsheet,
  Search,
  Filter,
  X,
  Eye,
  FileText,
  Maximize2,
  ShieldCheck,
  Mail,
  MailCheck,
  Cloud,
  Inbox,
  Building,
  Video,
  GraduationCap,
  MapPin,
  Trophy,
  ExternalLink,
  History,
  CheckCircle2,
  Compass,
  Image as ImageIcon,
  Plug
} from "lucide-react";
import { auth, initAuth, googleSignIn, logout } from "./lib/firebase";
import { User as FirebaseUser } from "firebase/auth";
import { GmailHub } from "./components/GmailHub";
import { GoogleWorkspaceSuiteHub } from "./components/GoogleWorkspaceSuiteHub";
import { ConnectionsDirectoryHub } from "./components/ConnectionsDirectoryHub";
import { EmailModal } from "./components/EmailModal";
import { VoiceTranscribeHub } from "./components/VoiceTranscribeHub";
import { GeminiChatVoiceHub } from "./components/GeminiChatVoiceHub";
import { MusicStudioHub } from "./components/MusicStudioHub";
import { SportsLeadershipHub } from "./components/SportsLeadershipHub";
import { CommunityResourceHub } from "./components/CommunityResourceHub";
import { CourtMandatedAcademyHub } from "./components/CourtMandatedAcademyHub";
import { AdminSecurityManagementHub } from "./components/AdminSecurityManagementHub";
import { HHSLennoxYouthHub } from "./components/HHSLennoxYouthHub";
import { AnitasLifeSkillsAcademy } from "./components/AnitasLifeSkillsAcademy";
import { ClassMeetingPortal } from "./components/ClassMeetingPortal";
import { EducationalResourceHub } from "./components/EducationalResourceHub";
import { SafetyComplianceModal } from "./components/SafetyComplianceModal";
import { SecurityLockdownGuard } from "./components/SecurityLockdownGuard";
import { PrivateAccessGate } from "./components/PrivateAccessGate";
import { LittleTokensModal } from "./components/LittleTokensModal";
import { LeaderboardSection } from "./components/LeaderboardSection";
import { GoogleMapsExplorer } from "./components/GoogleMapsExplorer";
import { APWTHLogo } from "./components/APWTHLogo";
import { DailyGraceAffirmation } from "./components/DailyGraceAffirmation";
import { DailyHabitTrackerWidget } from "./components/DailyHabitTrackerWidget";
import {
  TopSocialUtilityBar,
  OrganizationCredentialsFooter,
  AppleDeveloperIcon,
  GoogleDeveloperIcon,
  DnBIcon,
  BRAND_IDENTITY,
} from "./components/BrandSocialAndCredentials";
import { LegalDocumentView } from "./components/LegalDocumentView";
import { isSuperAdmin } from "./lib/authRoles";
import { inspectContentSafety } from "./lib/safetyThreatGuard";
import {
  FRUIT_CATEGORIES,
  DATABASE_BLUEPRINT_SCHEMAS,
  CONTENT_THEMES,
  CONTENT_FORMATS,
  LIFE_STAGES,
} from "./data/categoriesData";
import {
  ZOOM_JOIN_URL,
  TUESDAY_MEET_URL,
  OFFICIAL_INTAKE_EMAIL,
} from "./data/classMeetingData";
import {
  FruitCategory,
  SessionMedium,
  DatabaseCollectionSchemaDefinition,
  ReflectionResponse,
  ContentTheme,
  ContentFormat,
  LifeStage,
} from "./types";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<
    | "explorer"
    | "class_meeting"
    | "anita_academy"
    | "educational_library"
    | "hhs_youth"
    | "chat"
    | "transcribe"
    | "music"
    | "court"
    | "community"
    | "sports"
    | "cinema"
    | "gallery"
    | "devotional"
    | "architect"
    | "workspace_suite"
    | "gmail"
    | "admin"
    | "maps"
    | "leaderboard"
    | "connections"
    | "privacy_policy"
    | "terms_conditions"
  >("explorer");

  const openLegalPage = (page: "privacy_policy" | "terms_conditions") => {
    setActiveTab(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openAdminDesk = () => {
    setActiveTab("admin");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Safety Modal & Inline App Banner State
  const [isSafetyModalOpen, setIsSafetyModalOpen] = useState(false);
  const [appBanner, setAppBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Firebase Auth & In-Memory Google Workspace OAuth Token State
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailModalData, setEmailModalData] = useState<any>(null);

  // Little Tokens State & Event Listener
  const [tokenBalance, setTokenBalance] = useState<number>(() => {
    const saved = localStorage.getItem("apwth_little_tokens_balance");
    return saved ? parseInt(saved, 10) : 150;
  });
  const [isTokensModalOpen, setIsTokensModalOpen] = useState(false);
  const [academyTitleOption, setAcademyTitleOption] = useState<string>(() => {
    return (
      localStorage.getItem("apwth_academy_title_option") ||
      "Second Chances Academy: Teen Talk, Expressions & Voices"
    );
  });

  const handleSelectAcademyTitle = (title: string) => {
    setAcademyTitleOption(title);
    localStorage.setItem("apwth_academy_title_option", title);
  };

  const handleAddTokens = (amount: number, _reason?: string) => {
    setTokenBalance((prev) => {
      const next = prev + amount;
      localStorage.setItem("apwth_little_tokens_balance", next.toString());
      return next;
    });
  };

  useEffect(() => {
    const handleEarnTokens = (e: any) => {
      const amount = e.detail?.amount || 25;
      const reason = e.detail?.reason || "Life Skills Mastery";
      handleAddTokens(amount, reason);
    };
    window.addEventListener("earn-little-tokens", handleEarnTokens);
    return () => window.removeEventListener("earn-little-tokens", handleEarnTokens);
  }, []);

  // Selection States
  const [selectedFruit, setSelectedFruit] = useState<FruitCategory>(FRUIT_CATEGORIES[0]);
  const [selectedMediaSession, setSelectedMediaSession] = useState<SessionMedium>(FRUIT_CATEGORIES[0].sessions[0]);

  // Continue Watching (persisted in localStorage for last played video + progress)
  const CONTINUE_WATCHING_STORAGE_KEY = "apwth_continue_watching_video";
  interface ContinueWatchingState {
    sessionId: string;
    fruitId: string;
    title: string;
    fruitName: string;
    author: string;
    duration?: string;
    coverUrl?: string;
    progress: number;
    updatedAt: string;
  }

  const [continueWatching, setContinueWatching] = useState<ContinueWatchingState | null>(() => {
    try {
      const saved = localStorage.getItem(CONTINUE_WATCHING_STORAGE_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved) as ContinueWatchingState;
      const matchedFruit = FRUIT_CATEGORIES.find((f) => f.id === parsed?.fruitId);
      const matchedSession = matchedFruit?.sessions.find(
        (s) => s.id === parsed?.sessionId && s.mediaType === "video"
      );
      if (!matchedFruit || !matchedSession) return null;
      return {
        sessionId: matchedSession.id,
        fruitId: matchedFruit.id,
        title: matchedSession.title,
        fruitName: matchedFruit.name,
        author: matchedSession.author,
        duration: matchedSession.duration,
        coverUrl: matchedSession.coverUrl,
        progress: Math.min(100, Math.max(0, Number(parsed.progress) || 0)),
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    } catch {
      return null;
    }
  });

  // Audio / Video Player States (Simulated and robust)
  const [isPlaying, setIsPlaying] = useState(false);
  const [playProgress, setPlayProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [studyNoteText, setStudyNoteText] = useState("");
  const playTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Devotional states
  const [reflectionQuery, setReflectionQuery] = useState("");
  const [userAgeGroup, setUserAgeGroup] = useState("Teen (16-18)");
  const [isGeneratingReflection, setIsGeneratingReflection] = useState(false);
  const [generatedReflection, setGeneratedReflection] = useState<ReflectionResponse | null>(null);
  
  // Local Journal Storage entries
  const [journalEntries, setJournalEntries] = useState<any[]>([]);
  const [currentJournalNotes, setCurrentJournalNotes] = useState("");

  // DB Advice States
  const [architectQuestion, setArchitectQuestion] = useState("");
  const [architectResponse, setArchitectResponse] = useState("");
  const [isArchitectLoading, setIsArchitectLoading] = useState(false);
  const [selectedSchema, setSelectedSchema] = useState<DatabaseCollectionSchemaDefinition>(DATABASE_BLUEPRINT_SCHEMAS[0]);

  // Google Maps Platform Quota Exceeded State
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setIsQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", handleQuota);
    return () => window.removeEventListener("gmp-quota-exceeded", handleQuota);
  }, []);

  // Global Search State & Recent Searches
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("fruits_academy_recent_searches");
      return saved
        ? JSON.parse(saved)
        : [
            "Teen Talk Syllabus",
            "Plan B & Hustle",
            "Lennox Library MOU",
            "Counting Back Change",
            "Little Tokens Leaderboard"
          ];
    } catch {
      return [
        "Teen Talk Syllabus",
        "Plan B & Hustle",
        "Lennox Library MOU",
        "Counting Back Change",
        "Little Tokens Leaderboard"
      ];
    }
  });

  const saveSearchQuery = (q: string) => {
    if (!q || !q.trim()) return;
    const trimmed = q.trim();
    const safety = inspectContentSafety(trimmed, "global_search");
    if (!safety.safe) {
      setSearchQuery("");
      setIsSearchOpen(false);
      return;
    }
    setRecentSearches((prev) => {
      const filtered = prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 5);
      localStorage.setItem("fruits_academy_recent_searches", JSON.stringify(updated));
      return updated;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem("fruits_academy_recent_searches");
  };

  // Sorting & Multi-Dimensional Taxonomy Filtering States
  const [sortBy, setSortBy] = useState<"popularity" | "newest" | "fruit">("popularity");
  const [galleryFruitFilter, setGalleryFruitFilter] = useState<string>("all");
  const [selectedThemeFilter, setSelectedThemeFilter] = useState<ContentTheme | "all">("all");
  const [selectedFormatFilter, setSelectedFormatFilter] = useState<ContentFormat | "all">("all");
  const [selectedLifeStageFilter, setSelectedLifeStageFilter] = useState<LifeStage | "all">("all");

  // Gallery Lightbox Modal State
  const [lightboxItem, setLightboxItem] = useState<{
    title: string;
    category: string;
    author: string;
    description: string;
    imageUrl: string;
    quote?: string;
    storyExcerpt?: string;
    ageGuidance?: string;
  } | null>(null);

  // Load saved journals on startup
  useEffect(() => {
    const saved = localStorage.getItem("fruits_academy_journals");
    if (saved) {
      try {
        setJournalEntries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse journals", e);
      }
    }
  }, []);

  // Listen to Firebase Auth state with in-memory token management
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setCurrentUser(user);
        setAccessToken(token);
      },
      () => {
        setCurrentUser(auth.currentUser);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Google Login with Google Docs, Slides, Tasks, Meet, Drive & Gmail scopes
  const handleGoogleLogin = async () => {
    try {
      const res = await googleSignIn();
      if (res) {
        setCurrentUser(res.user);
        setAccessToken(res.accessToken);
      }
    } catch (err: any) {
      console.error("Firebase Google Auth error:", err);
    }
  };

  // Google Logout
  const handleGoogleLogout = async () => {
    try {
      await logout();
      setCurrentUser(null);
      setAccessToken(null);
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  // Trigger Email Modal
  const openEmailModal = (data: any) => {
    setEmailModalData(data);
    setIsEmailModalOpen(true);
  };

  // Update simulated player timeline
  useEffect(() => {
    if (isPlaying) {
      playTimerRef.current = setInterval(() => {
        setPlayProgress((prev) => {
          const next = prev + 0.5 * playbackSpeed;
          if (next >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return next;
        });
      }, 200);
    } else {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    }

    return () => {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    };
  }, [isPlaying, playbackSpeed]);

  // Persist last played video and playback progress in localStorage
  useEffect(() => {
    if (selectedMediaSession.mediaType !== "video") return;
    const roundedProgress = Math.min(100, Math.max(0, Math.round(playProgress)));
    const isSameTrackedVideo = continueWatching?.sessionId === selectedMediaSession.id;
    if (!isPlaying && roundedProgress === 0 && !isSameTrackedVideo) return;

    setContinueWatching((prev) => {
      if (
        prev &&
        prev.sessionId === selectedMediaSession.id &&
        prev.fruitId === selectedFruit.id &&
        prev.progress === roundedProgress
      ) {
        return prev;
      }
      const nextState: ContinueWatchingState = {
        sessionId: selectedMediaSession.id,
        fruitId: selectedFruit.id,
        title: selectedMediaSession.title,
        fruitName: selectedFruit.name,
        author: selectedMediaSession.author,
        duration: selectedMediaSession.duration,
        coverUrl: selectedMediaSession.coverUrl,
        progress: roundedProgress,
        updatedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(CONTINUE_WATCHING_STORAGE_KEY, JSON.stringify(nextState));
      } catch {
        // Ignore storage quota errors
      }
      return nextState;
    });
  }, [selectedMediaSession, selectedFruit, playProgress, isPlaying]);

  // Helper to map icon string to Lucide items
  const renderFruitIcon = (iconName: string, className = "w-6 h-6") => {
    switch (iconName) {
      case "Heart": return <Heart className={className} />;
      case "Sun": return <Sun className={className} />;
      case "Hourglass": return <Hourglass className={className} />;
      case "Sparkles": return <Sparkles className={className} />;
      case "ShieldAlert": return <ShieldAlert className={className} />;
      case "Anchor": return <Anchor className={className} />;
      case "Feather": return <Feather className={className} />;
      case "Activity": return <Activity className={className} />;
      default: return <Heart className={className} />;
    }
  };

  // Trigger media preview immediately from explorer cards
  const playSession = (
    session: SessionMedium,
    category: FruitCategory,
    resumeFromProgress?: number
  ) => {
    setSelectedFruit(category);
    if (session.mediaType === "gallery") {
      setLightboxItem({
        title: session.title,
        category: category.name,
        author: session.author,
        description: session.description,
        imageUrl: session.coverUrl || "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=600",
        quote: session.quote,
        storyExcerpt: session.storyExcerpt,
        ageGuidance: session.ageGuidance || category.ageGuidance
      });
      setActiveTab("gallery");
      return;
    }
    const initialProgress = Math.min(100, Math.max(0, resumeFromProgress ?? 0));
    setSelectedMediaSession(session);
    setPlayProgress(initialProgress);
    setIsPlaying(true);
    setActiveTab("cinema");

    if (session.mediaType === "video") {
      const nextState: ContinueWatchingState = {
        sessionId: session.id,
        fruitId: category.id,
        title: session.title,
        fruitName: category.name,
        author: session.author,
        duration: session.duration,
        coverUrl: session.coverUrl,
        progress: Math.round(initialProgress),
        updatedAt: new Date().toISOString(),
      };
      setContinueWatching(nextState);
      try {
        localStorage.setItem(CONTINUE_WATCHING_STORAGE_KEY, JSON.stringify(nextState));
      } catch {
        // Ignore storage quota errors
      }
    }
  };

  const resumeContinueWatching = (fromBeginning = false) => {
    if (!continueWatching) return;
    const matchedFruit = FRUIT_CATEGORIES.find((f) => f.id === continueWatching.fruitId);
    const matchedSession = matchedFruit?.sessions.find(
      (s) => s.id === continueWatching.sessionId && s.mediaType === "video"
    );
    if (!matchedFruit || !matchedSession) {
      setContinueWatching(null);
      localStorage.removeItem(CONTINUE_WATCHING_STORAGE_KEY);
      return;
    }
    const startAt =
      fromBeginning || continueWatching.progress >= 100 ? 0 : continueWatching.progress;
    playSession(matchedSession, matchedFruit, startAt);
  };

  const clearContinueWatching = () => {
    setContinueWatching(null);
    try {
      localStorage.removeItem(CONTINUE_WATCHING_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  // Handle server-side reflection request via Gemini
  const submitReflectionRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionQuery.trim()) return;

    const safety = inspectContentSafety(reflectionQuery, "devotional_reflection");
    if (!safety.safe) {
      setAppBanner({ type: "error", text: "Input blocked by Youth Safety & Compliance Shield." });
      return;
    }

    setIsGeneratingReflection(true);
    try {
      const response = await fetch("/api/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fruitId: selectedFruit.name,
          lifeContext: reflectionQuery,
          userAgeGroup: userAgeGroup
        })
      });
      const data = await response.json();
      if (!response.ok && data?.threatLocked) {
        setAppBanner({ type: "error", text: "Input blocked by Youth Safety & Compliance Shield." });
        return;
      }
      setGeneratedReflection(data);
      setCurrentJournalNotes(""); // Reset draft notes
    } catch (error) {
      console.error("Error generating reflection", error);
      setAppBanner({ type: "error", text: "Unable to generate reflection right now. Please try again." });
    } finally {
      setIsGeneratingReflection(false);
    }
  };

  // Save customized reflection card to client journal
  const saveReflectionToJournal = () => {
    if (!generatedReflection) return;
    const safety = inspectContentSafety(currentJournalNotes, "journal_notes");
    if (!safety.safe) {
      setAppBanner({ type: "error", text: "Input blocked by Youth Safety & Compliance Shield." });
      return;
    }

    const newEntry = {
      id: "journal-" + Date.now(),
      timestamp: new Date().toLocaleString(),
      fruitName: selectedFruit.name,
      userSituation: reflectionQuery,
      declaration: generatedReflection.declaration,
      story: generatedReflection.storySegment,
      prayer: generatedReflection.prayer,
      questions: generatedReflection.studyQuestions,
      userNotes: currentJournalNotes
    };

    const updated = [newEntry, ...journalEntries];
    setJournalEntries(updated);
    localStorage.setItem("fruits_academy_journals", JSON.stringify(updated));
    setCurrentJournalNotes("");
    setAppBanner({ type: "success", text: "Saved successfully to your local Journal Logs!" });
    setTimeout(() => setAppBanner(null), 4000);
  };

  // Delete journal item
  const deleteJournalEntry = (id: string) => {
    const updated = journalEntries.filter((item) => item.id !== id);
    setJournalEntries(updated);
    localStorage.setItem("fruits_academy_journals", JSON.stringify(updated));
  };

  // Truncate text utility
  const truncate = (str: string, num: number) => {
    if (str.length <= num) return str;
    return str.slice(0, num) + "...";
  };

  // Query database architect help route via Gemini
  const askDatabaseArchitect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!architectQuestion.trim()) return;
    const safety = inspectContentSafety(architectQuestion, "database_architect");
    if (!safety.safe) {
      setArchitectResponse("Input blocked by Youth Safety & Compliance Shield.");
      return;
    }

    setIsArchitectLoading(true);
    try {
      const resp = await fetch("/api/db-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: architectQuestion })
      });
      const data = await resp.json();
      setArchitectResponse(data.advice);
    } catch (err) {
      console.error(err);
      setArchitectResponse("Unable to contact the Architect advisory. Please verify server connectivity.");
    } finally {
      setIsArchitectLoading(false);
    }
  };

  const downloadStudyNotes = () => {
    const textBlob = new Blob([studyNoteText], { type: 'text/plain' });
    const element = document.createElement("a");
    element.href = URL.createObjectURL(textBlob);
    element.download = `Study_Notes_${selectedMediaSession.title.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Export Journal Reflection Card as Formatted PDF
  const exportJournalPDF = (entry: any) => {
    try {
      const doc = new jsPDF();

      // Top Decorative Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 210, 32, "F");

      doc.setTextColor(245, 158, 11); // amber-500
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Youth & Young Adult Turn to Talk", 14, 16);

      doc.setTextColor(226, 232, 240); // slate-200
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("Second Chances Academy: Teen Talk, Expressions & Voices Reflection Card (Ages 13-18+)", 14, 25);

      // Metadata Bar
      doc.setTextColor(100, 116, 139); // slate-500
      doc.setFontSize(9);
      const dateStr = entry.timestamp ? new Date(entry.timestamp).toLocaleDateString() : new Date().toLocaleDateString();
      doc.text(`Pillar: ${entry.fruitName || entry.fruit || 'Restoration'} | Date: ${dateStr}`, 14, 40);

      doc.setDrawColor(203, 213, 225);
      doc.line(14, 44, 196, 44);

      let curY = 52;

      // Active Covenant Statement
      if (entry.declaration) {
        doc.setTextColor(217, 119, 6); // amber-600
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text("ACTIVE COVENANT DECLARATION:", 14, curY);
        curY += 6;
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(10);
        doc.setFont("helvetica", "italic");
        const declLines = doc.splitTextToSize(`"${entry.declaration}"`, 180);
        doc.text(declLines, 14, curY);
        curY += (declLines.length * 6) + 8;
      }

      // Life Context / Reflection Situation
      if (entry.userSituation || entry.lifeContext) {
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text("Life Context & Situation:", 14, curY);
        curY += 6;
        doc.setTextColor(71, 85, 105);
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        const ctxLines = doc.splitTextToSize(entry.userSituation || entry.lifeContext, 180);
        doc.text(ctxLines, 14, curY);
        curY += (ctxLines.length * 5) + 8;
      }

      // Redemptive Story Segment
      if (entry.story || entry.storySegment) {
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text("I. Redemptive Story Segment:", 14, curY);
        curY += 6;
        doc.setTextColor(51, 65, 85);
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        const storyLines = doc.splitTextToSize(entry.story || entry.storySegment, 180);
        doc.text(storyLines, 14, curY);
        curY += (storyLines.length * 5) + 8;
      }

      // Prayer
      if (entry.prayer) {
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text("II. Quiet Breath Prayer:", 14, curY);
        curY += 6;
        doc.setTextColor(71, 85, 105);
        doc.setFontSize(9);
        doc.setFont("helvetica", "italic");
        const prayerLines = doc.splitTextToSize(`"${entry.prayer}"`, 180);
        doc.text(prayerLines, 14, curY);
        curY += (prayerLines.length * 5) + 8;
      }

      // My Personal Journal Notes
      if (entry.userNotes || entry.notes) {
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text("III. My Personal Journal Notes & Reflection Answers:", 14, curY);
        curY += 6;
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        const noteLines = doc.splitTextToSize(entry.userNotes || entry.notes, 180);
        doc.text(noteLines, 14, curY);
        curY += (noteLines.length * 5) + 8;
      }

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        "Exported from A Place Where There's Hope (TM) (APWTH) • Searching for a second chance at life (TM) • EIN 68-0639086 • NPI# 1770386245",
        14,
        285
      );

      doc.save(`Journal_Reflection_${(entry.fruitName || 'Restoration').replace(/\s+/g, "_")}_${Date.now()}.pdf`);
    } catch (err) {
      console.error("Failed to generate PDF document", err);
      setAppBanner({ type: "error", text: "Unable to generate PDF at this moment." });
    }
  };

  // Global Search results calculation across Stories, Sessions, and Journals
  const globalSearchResults = React.useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    const results: Array<{
      id: string;
      type: "story" | "session" | "journal";
      title: string;
      subtitle: string;
      fruitName?: string;
      action: () => void;
    }> = [];

    // Search Fruit Stories
    FRUIT_CATEGORIES.forEach((cat) => {
      if (cat.name.toLowerCase().includes(query) || cat.peaceStory.toLowerCase().includes(query) || cat.definition.toLowerCase().includes(query)) {
        results.push({
          id: `story-${cat.id}`,
          type: "story",
          title: `The Peace Story of ${cat.name}`,
          subtitle: cat.peaceStory.slice(0, 110) + "...",
          fruitName: cat.name,
          action: () => {
            setSelectedFruit(cat);
            setActiveTab("explorer");
            setIsSearchOpen(false);
            setSearchQuery("");
          }
        });
      }

      cat.sessions.forEach((sess) => {
        if (sess.title.toLowerCase().includes(query) || sess.description.toLowerCase().includes(query) || (sess.storyExcerpt && sess.storyExcerpt.toLowerCase().includes(query))) {
          results.push({
            id: `sess-${sess.id}`,
            type: "session",
            title: sess.title,
            subtitle: `${sess.mediaType.toUpperCase()} Class by ${sess.author}`,
            fruitName: cat.name,
            action: () => {
              playSession(sess, cat);
              setIsSearchOpen(false);
              setSearchQuery("");
            }
          });
        }
      });
    });

    // Search Saved Journal Entries
    journalEntries.forEach((entry) => {
      if (
        (entry.declaration && entry.declaration.toLowerCase().includes(query)) ||
        (entry.userNotes && entry.userNotes.toLowerCase().includes(query)) ||
        (entry.userSituation && entry.userSituation.toLowerCase().includes(query))
      ) {
        results.push({
          id: `journal-${entry.id}`,
          type: "journal",
          title: `Journal: ${entry.declaration ? truncate(entry.declaration, 40) : entry.fruitName}`,
          subtitle: entry.userNotes || entry.userSituation || "Saved reflection entry",
          fruitName: entry.fruitName,
          action: () => {
            setActiveTab("devotional");
            setIsSearchOpen(false);
            setSearchQuery("");
          }
        });
      }
    });

    return results;
  }, [searchQuery, journalEntries]);

  // Helper to sort categories / sessions based on sortBy state
  const sortedCategories = React.useMemo(() => {
    const list = [...FRUIT_CATEGORIES];
    if (sortBy === "popularity") {
      return list.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    } else if (sortBy === "newest") {
      return list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    } else if (sortBy === "fruit") {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [sortBy]);

  const hasActiveTaxonomyFilter =
    selectedThemeFilter !== "all" ||
    selectedFormatFilter !== "all" ||
    selectedLifeStageFilter !== "all";

  const filteredTaxonomySessions = React.useMemo(() => {
    const matches: Array<{ session: SessionMedium; category: FruitCategory }> = [];
    sortedCategories.forEach((category) => {
      category.sessions.forEach((session) => {
        const themeMatch =
          selectedThemeFilter === "all" ||
          session.themes?.includes(selectedThemeFilter) ||
          category.themes?.includes(selectedThemeFilter);
        const formatMatch =
          selectedFormatFilter === "all" || session.mediaType === selectedFormatFilter;
        const lifeStageMatch =
          selectedLifeStageFilter === "all" ||
          session.lifeStages?.includes(selectedLifeStageFilter) ||
          category.lifeStages?.includes(selectedLifeStageFilter);

        if (themeMatch && formatMatch && lifeStageMatch) {
          matches.push({ session, category });
        }
      });
    });
    return matches;
  }, [sortedCategories, selectedThemeFilter, selectedFormatFilter, selectedLifeStageFilter]);

  const filteredCategories = React.useMemo(() => {
    if (!hasActiveTaxonomyFilter) return sortedCategories;
    const matchedCategoryIds = new Set(filteredTaxonomySessions.map((m) => m.category.id));
    return sortedCategories.filter((cat) => matchedCategoryIds.has(cat.id));
  }, [sortedCategories, hasActiveTaxonomyFilter, filteredTaxonomySessions]);

  // Helper to collect and sort all gallery items
  const galleryItems = React.useMemo(() => {
    let items: Array<{
      id: string;
      title: string;
      category: string;
      fruitId: string;
      author: string;
      description: string;
      imageUrl: string;
      quote?: string;
      storyExcerpt?: string;
      popularity: number;
      createdAt: string;
      ageGuidance?: string;
    }> = [];

    // Collect gallery sessions from categories
    FRUIT_CATEGORIES.forEach((cat) => {
      cat.sessions.forEach((s) => {
        if (s.mediaType === "gallery" || s.coverUrl) {
          items.push({
            id: s.id,
            title: s.title,
            category: cat.name,
            fruitId: cat.id,
            author: s.author,
            description: s.description,
            imageUrl: s.coverUrl || "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=600",
            quote: s.quote,
            storyExcerpt: s.storyExcerpt,
            popularity: s.popularity || cat.popularity || 85,
            createdAt: s.createdAt || cat.createdAt || "2026-01-01",
            ageGuidance: s.ageGuidance || cat.ageGuidance || "All Youth & Teens (13+)"
          });
        }
      });
    });

    // Apply Fruit Filter
    if (galleryFruitFilter !== "all") {
      items = items.filter((i) => i.fruitId === galleryFruitFilter);
    }

    // Apply Sorting
    if (sortBy === "popularity") {
      items.sort((a, b) => b.popularity - a.popularity);
    } else if (sortBy === "newest") {
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === "fruit") {
      items.sort((a, b) => a.category.localeCompare(b.category));
    }

    return items;
  }, [sortBy, galleryFruitFilter]);

  return (
    <SecurityLockdownGuard
      currentUser={currentUser}
      onRequireAuth={handleGoogleLogin}
    >
      <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100 selection:bg-amber-400 selection:text-[#0b0f19]">
        
        {/* Google Maps Quota Exceeded Notification Banner */}
        {isQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{" "}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{" "}
              for instructions to update your account.
            </span>
          </div>
        )}

        {/* Top-of-Page Follow Us Social Media Button-Icon Bar & Institutional Utility Links */}
        <TopSocialUtilityBar
          onOpenPrivacy={() => openLegalPage("privacy_policy")}
          onOpenTerms={() => openLegalPage("terms_conditions")}
          onAdminSignIn={openAdminDesk}
          isAdminSignedIn={Boolean(currentUser && isSuperAdmin(currentUser))}
        />

        {/* Dynamic Animated Atmospheric Header */}
      <header className="relative overflow-hidden border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-6 py-6" id="app-header">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-amber-500/5 to-cyan-500/10 opacity-60 pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <APWTHLogo size="md" showText={false} showTaglineUnderneath />
              <div>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2 gap-y-1 text-[11px] font-mono text-emerald-300 font-semibold mb-1">
                  <span>NPI# {BRAND_IDENTITY.npi}</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="inline-flex items-center gap-1 text-slate-200">
                    <DnBIcon className="w-6 h-3.5" />
                    <span>D-U-N-S&reg; Registered</span>
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="inline-flex items-center gap-1 text-slate-200">
                    <AppleDeveloperIcon className="w-3.5 h-3.5 text-white" />
                    <span>Apple Developer</span>
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="inline-flex items-center gap-1 text-slate-200">
                    <GoogleDeveloperIcon className="w-4 h-3.5" />
                    <span>Google Developer</span>
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                  {BRAND_IDENTITY.orgNameWithAcronym}
                </h1>
                <div className="text-xs font-serif italic text-amber-200/90 mt-0.5">
                  {BRAND_IDENTITY.tagline}
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-center md:justify-start gap-1.5">
                  <span className="text-xs sm:text-sm font-semibold text-amber-300">
                    {academyTitleOption}
                  </span>
                  <select
                    aria-label="Choose Academy Subtitle"
                    value={academyTitleOption}
                    onChange={(e) => handleSelectAcademyTitle(e.target.value)}
                    className="bg-slate-950/90 text-[10px] font-mono text-slate-300 border border-slate-700 rounded-lg px-2 py-0.5 outline-none focus:border-amber-400 cursor-pointer"
                    title="Switch between Teen Talk, Expressions, Voices, or All Combined"
                  >
                    <option value="Second Chances Academy: Teen Talk, Expressions & Voices">
                      All: Teen Talk • Expressions • Voices
                    </option>
                    <option value="Second Chances Academy: Teen Talk">
                      Option 1: Second Chances Academy — Teen Talk
                    </option>
                    <option value="Second Chances Academy: Expressions">
                      Option 2: Second Chances Academy — Expressions
                    </option>
                    <option value="Second Chances Academy: Voices">
                      Option 3: Second Chances Academy — Voices
                    </option>
                  </select>
                </div>
                <div className="mt-1.5 text-[11px] text-slate-400 leading-snug">
                  <span className="text-slate-300 font-medium">Multi-City:</span> {BRAND_IDENTITY.multiCityService}
                  <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
                  <span className="text-slate-300 font-medium">Online:</span> CA, OH, FL, AZ, MS
                </div>
              </div>
            </div>
            {/* Little Tokens Counter & Syllabus Quick-Insert Opener */}
            <div className="border-t md:border-t-0 md:border-l border-slate-800/80 pt-2 md:pt-0 md:pl-5 flex flex-wrap items-center justify-center gap-2 self-center">
              <button
                id="header-little-tokens-btn"
                onClick={() => setIsTokensModalOpen(true)}
                className="group inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-600/15 hover:from-amber-500/25 hover:to-yellow-500/25 border border-amber-400/35 hover:border-amber-400/60 text-amber-200 transition-all duration-200 shadow-sm cursor-pointer"
                title="View My Little Tokens & Life Skills Milestones"
              >
                <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center text-sm border border-amber-400/30 group-hover:scale-110 transition-transform">
                  🪙
                </div>
                <div className="text-left leading-tight">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-amber-400/90 font-bold">
                    <span>Little Tokens</span>
                  </div>
                  <div className="text-xs font-bold text-amber-100 flex items-center gap-1 tabular-nums">
                    <span>{tokenBalance} Tokens</span>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setActiveTab("educational_library")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-200 text-xs font-bold transition cursor-pointer"
                title="Insert or Update Syllabus Anytime (Even After Publishing)"
              >
                <GraduationCap className="w-4 h-4 text-emerald-400" />
                <span>Insert / Edit Syllabus</span>
              </button>
            </div>
          </div>

          {/* Global Search Bar Container */}
          <div className="w-full md:w-80 relative">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim()) {
                    saveSearchQuery(searchQuery);
                  }
                }}
                placeholder="Search stories, media classes, or journals..."
                className="w-full bg-slate-950/90 text-slate-200 text-xs rounded-xl pl-9 pr-8 py-2.5 border border-slate-800 focus:border-amber-400 outline-none shadow-inner placeholder:text-slate-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setIsSearchOpen(false);
                  }}
                  className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Live Search Results Dropdown Overlay */}
            <AnimatePresence>
              {/* STATE 1: Focused and Empty -> Display Last 5 Recent Searches */}
              {isSearchOpen && searchQuery.trim().length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="absolute left-0 right-0 top-full mt-2 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 p-3 space-y-3"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase text-amber-400 pb-1 border-b border-slate-800/80">
                    <span className="flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5" />
                      Recent Searches ({recentSearches.length})
                    </span>
                    {recentSearches.length > 0 && (
                      <button
                        onClick={clearRecentSearches}
                        className="text-slate-400 hover:text-slate-200 underline cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {recentSearches.length === 0 ? (
                    <div className="py-2 text-center text-xs text-slate-500 font-light">
                      No recent search history yet.
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {recentSearches.map((term, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setSearchQuery(term);
                            setIsSearchOpen(true);
                            saveSearchQuery(term);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-xs text-slate-300 flex items-center justify-between group transition cursor-pointer"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <Clock className="w-3 h-3 text-slate-500 group-hover:text-amber-400" />
                            <span className="truncate group-hover:text-amber-200">{term}</span>
                          </div>
                          <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-amber-400 opacity-0 group-hover:opacity-100 transition shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Verified Youth Mentorship Portal Link */}
                  <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                    <div className="text-[10px] font-mono uppercase text-slate-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>Official APWTH Web Portal</span>
                    </div>
                    <a
                      href="https://sites.google.com/apwth.org/youth-mentorship-portal/home"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 flex items-center justify-between group transition text-xs"
                    >
                      <div className="truncate pr-2">
                        <div className="font-semibold text-slate-200 group-hover:text-amber-300 truncate">
                          Youth Mentorship Portal Home
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono truncate">
                          sites.google.com/apwth.org/youth-mentorship-portal/home
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    </a>
                  </div>
                </motion.div>
              )}

              {/* STATE 2: Has Query -> Display Search Results */}
              {isSearchOpen && searchQuery.trim().length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="absolute left-0 right-0 top-full mt-2 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 max-h-80 overflow-y-auto p-2 divide-y divide-slate-850"
                >
                  <div className="px-2 py-1 text-[10px] font-mono text-amber-400 font-bold uppercase flex items-center justify-between">
                    <span>Search Results ({globalSearchResults.length})</span>
                    <button
                      onClick={() => setIsSearchOpen(false)}
                      className="text-slate-500 hover:text-slate-300 text-[10px] underline"
                    >
                      Close
                    </button>
                  </div>

                  {globalSearchResults.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-500 font-light">
                      No matching stories, sessions, or journals found for &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    globalSearchResults.map((res) => (
                      <div
                        key={res.id}
                        onClick={() => {
                          saveSearchQuery(searchQuery);
                          res.action();
                        }}
                        className="p-2.5 hover:bg-slate-800/80 rounded-lg cursor-pointer transition-colors flex items-start gap-2 group"
                      >
                        <span className={`p-1.5 rounded text-[10px] font-mono mt-0.5 ${
                          res.type === "story"
                            ? "bg-amber-950 text-amber-300 border border-amber-900"
                            : res.type === "session"
                            ? "bg-cyan-950 text-cyan-300 border border-cyan-900"
                            : "bg-indigo-950 text-indigo-300 border border-indigo-900"
                        }`}>
                          {res.type.toUpperCase()}
                        </span>
                        <div className="flex-grow min-w-0">
                          <h5 className="text-xs font-semibold text-slate-200 group-hover:text-amber-300 truncate">
                            {res.title}
                          </h5>
                          <p className="text-[10px] text-slate-400 line-clamp-1 font-light">
                            {res.subtitle}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </header>

      {/* Top Navigation Bar with Staggered Visual Glow */}
      <nav className="bg-slate-900 border-b border-slate-800/80 sticky top-0 z-40 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between py-1.5 gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none w-full lg:w-auto">
            <button
              id="nav-explorer"
              onClick={() => setActiveTab("explorer")}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "explorer"
                  ? "bg-slate-800 text-amber-300 border-b-2 border-amber-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Teen Talk, Expressions & Voices</span>
            </button>

            <button
              id="nav-classroom"
              onClick={() => setActiveTab("class_meeting")}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "class_meeting"
                  ? "bg-emerald-500/20 text-emerald-300 border-b-2 border-emerald-400 shadow-sm"
                  : "text-emerald-400 hover:text-emerald-200 hover:bg-emerald-950/40"
              }`}
            >
              <Video className="w-3.5 h-3.5 text-emerald-400" />
              <span>Online Meeting & Referrals (TBA)</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            </button>

            <button
              id="nav-anita"
              onClick={() => setActiveTab("anita_academy")}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "anita_academy"
                  ? "bg-amber-500/20 text-amber-300 border-b-2 border-amber-400 shadow-sm"
                  : "text-amber-400 hover:text-amber-200 hover:bg-amber-950/40"
              }`}
            >
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
              <span>Youth Life Skills &amp; Plan B Academy</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            </button>

            <button
              id="nav-library"
              onClick={() => setActiveTab("educational_library")}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "educational_library"
                  ? "bg-indigo-500/20 text-indigo-300 border-b-2 border-indigo-400 shadow-sm"
                  : "text-indigo-400 hover:text-indigo-200 hover:bg-indigo-950/40"
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
              <span>Syllabus, Encyclopedia & Phonics</span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
            </button>

            <button
              id="nav-hhs"
              onClick={() => setActiveTab("hhs_youth")}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "hhs_youth"
                  ? "bg-cyan-500/20 text-cyan-300 border-b-2 border-cyan-400 shadow-sm"
                  : "text-cyan-400 hover:text-cyan-200 hover:bg-cyan-950/40"
              }`}
            >
              <Building className="w-3.5 h-3.5 text-cyan-400" />
              <span>Command Agent & HHS MOU (TBA)</span>
            </button>

            <button
              id="nav-chat"
              onClick={() => setActiveTab("chat")}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "chat"
                  ? "bg-slate-800 text-indigo-300 border-b-2 border-indigo-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <BrainCircuit className="w-3.5 h-3.5 text-indigo-400" />
              <span>Turn to Talk AI & Voice</span>
            </button>

            <button
              id="nav-transcribe"
              onClick={() => setActiveTab("transcribe")}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "transcribe"
                  ? "bg-slate-800 text-indigo-300 border-b-2 border-indigo-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Transcribe Audio</span>
            </button>

            <button
              id="nav-music"
              onClick={() => setActiveTab("music")}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "music"
                  ? "bg-slate-800 text-purple-300 border-b-2 border-purple-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Music & Songwriting</span>
            </button>

            <button
              id="nav-court"
              onClick={() => setActiveTab("court")}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "court"
                  ? "bg-slate-800 text-cyan-300 border-b-2 border-cyan-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
              <span>Court & Structured Academy</span>
            </button>

            <button
              id="nav-community"
              onClick={() => setActiveTab("community")}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "community"
                  ? "bg-slate-800 text-emerald-300 border-b-2 border-emerald-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Community & Childcare</span>
            </button>

            <button
              id="nav-sports"
              onClick={() => setActiveTab("sports")}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "sports"
                  ? "bg-slate-800 text-amber-300 border-b-2 border-amber-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-amber-400" />
              <span>Sports & Fitness</span>
            </button>

            <button
              id="nav-cinema"
              onClick={() => setActiveTab("cinema")}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "cinema"
                  ? "bg-slate-800 text-amber-300 border-b-2 border-amber-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span>Media Classes</span>
            </button>

            <button
              id="nav-workspace-suite"
              onClick={() => setActiveTab("workspace_suite")}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "workspace_suite"
                  ? "bg-blue-500/20 text-blue-300 border-b-2 border-blue-400 shadow-sm"
                  : "text-blue-400 hover:text-blue-200 hover:bg-blue-950/40"
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-blue-400" />
              <span>Workspace (Docs, Calendar, Sheets &amp; Meet)</span>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            </button>

            <button
              id="nav-connections"
              onClick={() => setActiveTab("connections")}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "connections"
                  ? "bg-emerald-500/20 text-emerald-300 border-b-2 border-emerald-400 shadow-sm"
                  : "text-emerald-400 hover:text-emerald-200 hover:bg-emerald-950/40"
              }`}
            >
              <Plug className="w-3.5 h-3.5 text-emerald-400" />
              <span>APIs, Agencies &amp; Funding</span>
            </button>

            <button
              id="nav-maps"
              onClick={() => setActiveTab("maps")}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "maps"
                  ? "bg-amber-500/20 text-amber-300 border-b-2 border-amber-400 shadow-sm"
                  : "text-amber-400 hover:text-amber-200 hover:bg-amber-950/40"
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Community Map (Google Maps)</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            </button>

            <button
              id="nav-leaderboard"
              onClick={() => setActiveTab("leaderboard")}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "leaderboard"
                  ? "bg-yellow-500/20 text-yellow-300 border-b-2 border-yellow-400 shadow-sm"
                  : "text-yellow-400 hover:text-yellow-200 hover:bg-yellow-950/40"
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-yellow-400" />
              <span>Leaderboard (Tokens)</span>
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
            </button>

            <button
              id="nav-gmail"
              onClick={() => setActiveTab("gmail")}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "gmail"
                  ? "bg-slate-800 text-red-300 border-b-2 border-red-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <Mail className="w-3.5 h-3.5 text-red-400" />
              <span>Gmail Hub</span>
              {currentUser && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Connected" />
              )}
            </button>

            <button
              id="nav-architect"
              onClick={() => setActiveTab("architect")}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "architect"
                  ? "bg-slate-800 text-cyan-300 border-b-2 border-cyan-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Database Schema</span>
            </button>

            <button
              id="nav-admin"
              onClick={() => setActiveTab("admin")}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === "admin"
                  ? "bg-amber-500/20 text-amber-300 border-b-2 border-amber-400 shadow-sm"
                  : isSuperAdmin(currentUser)
                  ? "text-amber-400 hover:bg-amber-950/40"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin & Security</span>
              {isSuperAdmin(currentUser) && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              )}
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setIsSafetyModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg text-xs border border-slate-700 transition-colors"
              title="Safety Regulations & Privacy Protections"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Safety & Legal</span>
            </button>

            {!currentUser ? (
              <button
                onClick={handleGoogleLogin}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Google Sign-In</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-slate-950/80 px-2.5 py-1.5 rounded-lg border border-slate-800 text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-slate-300 font-mono text-[11px] truncate max-w-[130px]">
                  {currentUser.email}
                </span>
                <button
                  onClick={handleGoogleLogout}
                  className="text-slate-500 hover:text-rose-400 text-[10px] ml-1"
                  title="Sign Out"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Workspace Frame */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8">
        {appBanner && (
          <div
            className={`mb-4 p-3 rounded-xl border text-xs font-semibold flex items-center justify-between shadow-lg ${
              appBanner.type === "error"
                ? "bg-rose-950/70 border-rose-500/40 text-rose-200"
                : "bg-emerald-950/70 border-emerald-500/40 text-emerald-200"
            }`}
          >
            <span>{appBanner.text}</span>
            <button onClick={() => setAppBanner(null)} className="text-slate-400 hover:text-white ml-2">
              ✕
            </button>
          </div>
        )}
        <AnimatePresence mode="wait">
          
          {/* TAB 1: FRUITS EXPLORER & STORY DECK */}
          {activeTab === "explorer" && (
            <motion.div
              key="tab-explorer"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="bg-slate-900/40 rounded-2xl p-6 border border-slate-800/60 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/10 p-5 rounded-2xl border border-amber-500/20 flex-shrink-0">
                    <BookMarked className="w-10 h-10 text-amber-400 stroke-[1.5]" />
                  </div>
                  <div>
                    <h2 className="text-xl md:text-2xl font-serif text-amber-100 mb-1">
                      {academyTitleOption}
                    </h2>
                    <p className="text-sm text-slate-300 leading-relaxed font-light mt-1">
                      Every human being deserves a second chance to stand for truth, self-respect, and positive leadership. Select a core expression & character pillar below to explore real life-changing testimonies ("The Peace Stories") and start watching your transformational classes.
                    </p>
                  </div>
                </div>

                {/* Sort Controls Bar */}
                <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 self-end md:self-auto flex-shrink-0">
                  <Filter className="w-4 h-4 text-amber-400" />
                  <span className="text-xs text-slate-400 font-mono">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e: any) => setSortBy(e.target.value)}
                    className="bg-transparent text-xs text-amber-300 font-medium outline-none cursor-pointer"
                  >
                    <option value="popularity" className="bg-slate-900 text-slate-200">Popularity</option>
                    <option value="newest" className="bg-slate-900 text-slate-200">Newest</option>
                    <option value="fruit" className="bg-slate-900 text-slate-200">Core Expression (A-Z)</option>
                  </select>
                </div>
              </div>

              {/* Rotating Daily Grace Affirmation from the Fruits of the Spirit */}
              <DailyGraceAffirmation
                onSelectFruit={(fruitId) => {
                  const found = FRUIT_CATEGORIES.find((f) => f.id === fruitId);
                  if (found) {
                    setSelectedFruit(found);
                    document.getElementById("fruits-grid")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                  }
                }}
                onOpenSessions={() => setActiveTab("class_meeting")}
              />

              {/* Daily Character Habit Tracker (Check off daily goals & earn Little Tokens) */}
              <DailyHabitTrackerWidget
                tokenBalance={tokenBalance}
                onEarnTokens={(amount, reason) => handleAddTokens(amount, reason)}
                onOpenTokensModal={() => setIsTokensModalOpen(true)}
              />

              {/* Continue Watching (Last Played Video & Progress from localStorage) */}
              {continueWatching ? (
                <section
                  aria-label="Continue Watching"
                  className="bg-slate-900/80 rounded-2xl border border-amber-500/30 p-4 sm:p-5 shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                    <div className="relative w-full sm:w-44 h-28 sm:h-24 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shrink-0">
                      {continueWatching.coverUrl ? (
                        <img
                          src={continueWatching.coverUrl}
                          alt={continueWatching.title}
                          className="w-full h-full object-cover opacity-80"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-600">
                          <Tv className="w-8 h-8" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                      <div className="absolute bottom-0 inset-x-0 h-1 bg-slate-800">
                        <div
                          className="h-full bg-amber-400 transition-all"
                          style={{ width: `${continueWatching.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex-grow min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-semibold flex items-center gap-1.5">
                            <History className="w-3.5 h-3.5" />
                            <span>Continue Watching</span>
                          </div>
                          <h3 className="text-base sm:text-lg font-serif font-medium text-slate-100 truncate">
                            {continueWatching.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={clearContinueWatching}
                          title="Remove from Continue Watching"
                          aria-label="Remove from Continue Watching"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span>{continueWatching.fruitName}</span>
                        <span>·</span>
                        <span>{continueWatching.author}</span>
                        {continueWatching.duration && (
                          <>
                            <span>·</span>
                            <span>{continueWatching.duration}</span>
                          </>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all"
                            style={{ width: `${continueWatching.progress}%` }}
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <span className="text-[11px] font-mono text-slate-400">
                            {continueWatching.progress >= 100
                              ? "Completed (100%)"
                              : `${continueWatching.progress}% watched`}
                          </span>
                          <div className="flex items-center gap-2">
                            {continueWatching.progress > 0 && continueWatching.progress < 100 && (
                              <button
                                type="button"
                                onClick={() => resumeContinueWatching(true)}
                                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Start Over</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => resumeContinueWatching(false)}
                              className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                            >
                              <Play className="w-3.5 h-3.5 fill-slate-950" />
                              <span>
                                {continueWatching.progress >= 100
                                  ? "Watch Again"
                                  : continueWatching.progress > 0
                                  ? `Resume (${continueWatching.progress}%)`
                                  : "Resume Video"}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              ) : (
                <section
                  aria-label="Continue Watching"
                  className="bg-slate-900/50 rounded-2xl border border-slate-800 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-amber-400 shrink-0">
                      <History className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-serif font-semibold text-slate-100">
                        Continue Watching
                      </h3>
                      <p className="text-xs text-slate-400">
                        Start any Video Class below and your playback spot will stay saved right here.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFormatFilter("video")}
                    className="self-start sm:self-auto px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Tv className="w-3.5 h-3.5" />
                    <span>Browse Video Classes</span>
                  </button>
                </section>
              )}

              {/* Multi-Dimensional Content Taxonomy Filter (Theme x Format x Current Life Stage) */}
              <div className="bg-slate-900/70 rounded-2xl border border-slate-800 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-serif font-semibold text-amber-100 flex items-center gap-2">
                      <Compass className="w-4 h-4 text-amber-400" />
                      <span>Find Sessions for Your Current Life Stage</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Filter across program Theme, media Format, and Life Stage to go straight to sessions that fit where you are today.
                    </p>
                  </div>
                  {hasActiveTaxonomyFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedThemeFilter("all");
                        setSelectedFormatFilter("all");
                        setSelectedLifeStageFilter("all");
                      }}
                      className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Filters</span>
                    </button>
                  )}
                </div>

                {/* Row 1: Theme */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
                    1. Theme
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedThemeFilter("all")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                        selectedThemeFilter === "all"
                          ? "bg-amber-500 text-slate-950 font-semibold"
                          : "bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800"
                      }`}
                    >
                      All Themes
                    </button>
                    {CONTENT_THEMES.map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setSelectedThemeFilter(theme.id)}
                        title={theme.description}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                          selectedThemeFilter === theme.id
                            ? "bg-amber-500 text-slate-950 font-semibold"
                            : "bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800"
                        }`}
                      >
                        {theme.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Row 2: Format */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
                    2. Format
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedFormatFilter("all")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                        selectedFormatFilter === "all"
                          ? "bg-emerald-500 text-slate-950 font-semibold"
                          : "bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800"
                      }`}
                    >
                      All Formats
                    </button>
                    {CONTENT_FORMATS.map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setSelectedFormatFilter(fmt.id)}
                        title={fmt.description}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 cursor-pointer ${
                          selectedFormatFilter === fmt.id
                            ? "bg-emerald-500 text-slate-950 font-semibold"
                            : "bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800"
                        }`}
                      >
                        {fmt.id === "video" && <Tv className="w-3.5 h-3.5" />}
                        {fmt.id === "audio" && <Radio className="w-3.5 h-3.5" />}
                        {fmt.id === "gallery" && <ImageIcon className="w-3.5 h-3.5" />}
                        {fmt.id === "text" && <FileText className="w-3.5 h-3.5" />}
                        <span>{fmt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Row 3: Life Stage */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
                    3. Current Life Stage
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedLifeStageFilter("all")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                        selectedLifeStageFilter === "all"
                          ? "bg-sky-500 text-slate-950 font-semibold"
                          : "bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800"
                      }`}
                    >
                      All Life Stages
                    </button>
                    {LIFE_STAGES.map((stage) => (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setSelectedLifeStageFilter(stage.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                          selectedLifeStageFilter === stage.id
                            ? "bg-sky-500 text-slate-950 font-semibold"
                            : "bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800"
                        }`}
                      >
                        {stage.label} ({stage.ageRange})
                      </button>
                    ))}
                  </div>
                  {selectedLifeStageFilter !== "all" && (
                    <p className="text-xs text-sky-300/90 pt-1">
                      Stage Focus: {LIFE_STAGES.find((s) => s.id === selectedLifeStageFilter)?.focus}
                    </p>
                  )}
                </div>

                {/* Matching Filtered Sessions Shelf */}
                {hasActiveTaxonomyFilter && (
                  <div className="pt-4 border-t border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-mono uppercase tracking-wider text-amber-300">
                        Matching Sessions ({filteredTaxonomySessions.length})
                      </h4>
                      <span className="text-xs text-slate-400">
                        Showing tailored sessions &amp; matching pillars below
                      </span>
                    </div>

                    {filteredTaxonomySessions.length === 0 ? (
                      <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span>No individual sessions match that exact combination yet. Try widening Format or Theme.</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedThemeFilter("all");
                            setSelectedFormatFilter("all");
                            setSelectedLifeStageFilter("all");
                          }}
                          className="text-amber-300 hover:underline font-medium self-start sm:self-auto"
                        >
                          Show all sessions
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {filteredTaxonomySessions.map(({ session, category }) => (
                          <button
                            key={session.id}
                            type="button"
                            onClick={() => playSession(session, category)}
                            className="text-left p-4 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-400/50 transition-all flex flex-col justify-between gap-3 cursor-pointer"
                          >
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5 flex-wrap">
                                <span className="text-amber-300 uppercase">
                                  {session.mediaType === "audio"
                                    ? "Talk Radio"
                                    : session.mediaType === "gallery"
                                    ? "Gallery"
                                    : session.mediaType === "text"
                                    ? "Study Guide"
                                    : "Video"}
                                </span>
                                <span>·</span>
                                <span>{category.name}</span>
                                {session.duration && (
                                  <>
                                    <span>·</span>
                                    <span>{session.duration}</span>
                                  </>
                                )}
                              </div>
                              <h5 className="text-sm font-semibold text-slate-100 leading-snug">
                                {session.title}
                              </h5>
                              <p className="text-xs text-slate-400 line-clamp-2 font-light">
                                {session.description}
                              </p>
                              {session.lifeStageFocus && (
                                <p className="text-[11px] text-sky-300/90 pt-0.5">
                                  Focus: {session.lifeStageFocus}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                              <Play className="w-3.5 h-3.5 fill-amber-300" />
                              <span>{session.mediaType === "gallery" ? "View Story Card" : "Open Session"}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Grid representation of the 9 Fruits */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="fruits-grid">
                {filteredCategories.map((category) => {
                  const isCurrent = selectedFruit.id === category.id;
                  return (
                    <motion.div
                      whileHover={{ y: -3, scale: 1.01 }}
                      key={category.id}
                      onClick={() => setSelectedFruit(category)}
                      className={`p-5 rounded-xl transition-all duration-200 cursor-pointer border flex flex-col justify-between ${
                        isCurrent
                          ? "bg-slate-800/90 border-amber-400/60 shadow-md ring-1 ring-amber-400/10"
                          : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className={`p-2.5 rounded-lg bg-slate-950 text-amber-400`}>
                            {renderFruitIcon(category.icon, "w-5 h-5")}
                          </span>
                          <span className="text-[10px] font-mono tracking-wider uppercase text-amber-400/80 px-2 py-0.5 rounded bg-amber-950/40 border border-amber-800/40 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-amber-400" /> {category.ageGuidance || "13–18+"}
                          </span>
                        </div>
                        <h3 className="font-serif text-lg font-medium text-slate-100 mb-2">{category.name}</h3>
                        <p className="text-xs text-slate-400 line-clamp-3 font-light mb-4">{category.definition}</p>
                      </div>

                      <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-amber-300 font-semibold">
                        <span>Read Peace Story</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Active Selected Fruit Detail Drawer (Exquisite typography representing Peace Story) */}
              <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden mt-8">
                <div className="relative p-6 px-8 md:py-10 text-center md:text-left">
                  <div className="absolute top-0 right-0 p-3 text-7xl font-serif text-slate-800/10 select-none font-bold">
                    {selectedFruit.name.split(" ")[0]}
                  </div>

                  <div className="flex flex-col md:flex-row items-start gap-6 relative z-10">
                    <div className="p-4 bg-slate-950 rounded-xl text-amber-400 flex-shrink-0 self-center md:self-start border border-slate-800">
                      {renderFruitIcon(selectedFruit.icon, "w-10 h-10")}
                    </div>
                    
                    <div className="space-y-4 flex-grow">
                      <div>
                        <span className="text-xs tracking-widest font-mono text-amber-400 uppercase font-bold">
                          Selected Focal Meditative Category
                        </span>
                        <h3 className="text-2xl md:text-3xl font-serif text-slate-100 mt-1">
                          The Peace Story of {selectedFruit.name}
                        </h3>
                      </div>

                      <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 text-xs italic text-slate-300 font-light leading-relaxed">
                        &ldquo;{selectedFruit.definition}&rdquo;
                      </div>

                      <div className="space-y-3">
                        <h4 className="font-serif text-amber-300/90 text-sm font-semibold tracking-wide flex items-center gap-2">
                          <Check className="w-4 h-4" />
                          Transformational Second Chance Testimony
                        </h4>
                        <div className="text-sm md:text-base text-slate-300 leading-relaxed font-light font-sans whitespace-pre-line space-y-2">
                          {selectedFruit.peaceStory}
                        </div>
                      </div>

                      {/* Display available channels for active category */}
                      <div className="pt-6 border-t border-slate-850">
                        <h4 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-3">
                          Available Formatted Class Sessions for This Category:
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {selectedFruit.sessions.map((session) => (
                            <div
                              key={session.id}
                              onClick={() => playSession(session, selectedFruit)}
                              className="p-3 bg-slate-950 hover:bg-slate-850 rounded-xl cursor-pointer border border-slate-800 hover:border-amber-400/40 transition-all duration-200 flex flex-col justify-between"
                            >
                              <div>
                                <div className="flex items-center gap-1.5 mb-1.5">
                                  {session.mediaType === "video" ? (
                                    <span className="text-red-400 text-[10px] bg-red-950 px-1.5 py-0.5 rounded border border-red-900 flex items-center gap-0.5 font-medium">
                                      <Tv className="w-2.5 h-2.5" /> VIDEO CLASS
                                    </span>
                                  ) : (
                                    <span className="text-cyan-400 text-[10px] bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-900 flex items-center gap-0.5 font-medium">
                                      <Radio className="w-2.5 h-2.5" /> TALK RADIO
                                    </span>
                                  )}
                                  {session.duration && (
                                    <span className="text-[10px] text-slate-500 flex items-center gap-0.5">
                                      <Clock className="w-2.5 h-2.5" /> {session.duration}
                                    </span>
                                  )}
                                </div>
                                <h5 className="text-xs font-semibold text-slate-200 line-clamp-1">{session.title}</h5>
                                <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2 font-light">{session.description}</p>
                              </div>
                              <div className="mt-3 flex items-center gap-1 text-[10px] text-amber-300 font-semibold">
                                <Play className="w-3 h-3 fill-amber-300" /> Start Session
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB: CLASSROOM & MEETING HALL (EVERYBODY HAS A VOICE) */}
          {activeTab === "class_meeting" && (
            <motion.div
              key="tab-classes"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <ClassMeetingPortal
                currentUser={currentUser}
                onRequireAuth={handleGoogleLogin}
              />
            </motion.div>
          )}

          {/* TAB: ANITA'S LIFE SKILLS & SURVIVAL ACADEMY */}
          {activeTab === "anita_academy" && (
            <motion.div
              key="tab-anita"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <AnitasLifeSkillsAcademy />
            </motion.div>
          )}

          {/* TAB: EDUCATIONAL RESOURCE HUB (SYLLABUS, ENCYCLOPEDIA, ALMANAC, MATH CHARTS, FINANCIAL CALC, PHONICS, RELAXATION AUDIO) */}
          {activeTab === "educational_library" && (
            <motion.div
              key="tab-educational"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <EducationalResourceHub currentUser={currentUser} />
            </motion.div>
          )}

          {/* TAB: HHS LENNOX YOUTH STREET DIVERSION & 14 HUBS / COMMAND AGENT / KIOSK */}
          {activeTab === "hhs_youth" && (
            <motion.div
              key="tab-hhs"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <HHSLennoxYouthHub
                currentUser={currentUser}
                onRequireAuth={handleGoogleLogin}
              />
            </motion.div>
          )}

          {/* TAB 2: HIGH-FIDELITY INTERACTIVE VIDEO & TALK RADIO PLAYER */}
          {activeTab === "cinema" && (
            <motion.div
              key="tab-cinema"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              
              {/* Left Column: Playlist/Selector Panel */}
              <div className="space-y-4">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <h3 className="font-serif text-sm font-semibold tracking-wider uppercase text-slate-400 mb-3 block">
                    Choose Class Category:
                  </h3>
                  <div className="space-y-1 max-h-[180px] overflow-y-auto pr-1">
                    {FRUIT_CATEGORIES.map((fv) => (
                      <button
                        key={fv.id}
                        onClick={() => {
                          setSelectedFruit(fv);
                          if (fv.sessions.length > 0) {
                            setSelectedMediaSession(fv.sessions[0]);
                            setPlayProgress(0);
                            setIsPlaying(false);
                          }
                        }}
                        className={`w-full text-left p-2 rounded-lg text-xs font-medium flex items-center justify-between ${
                          selectedFruit.id === fv.id
                            ? "bg-slate-800 text-amber-300"
                            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          {renderFruitIcon(fv.icon, "w-3.5 h-3.5")}
                          {fv.name}
                        </span>
                        <span className="text-[9px] bg-slate-950 px-1 py-0.5 rounded text-slate-500">
                          {fv.sessions.length} items
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <h3 className="font-serif text-sm font-semibold tracking-wider uppercase text-slate-400 mb-3 block">
                    Select Medium Session:
                  </h3>
                  <div className="space-y-2">
                    {selectedFruit.sessions.map((sess) => (
                      <div
                        key={sess.id}
                        onClick={() => {
                          setSelectedMediaSession(sess);
                          setPlayProgress(0);
                          setIsPlaying(false);
                        }}
                        className={`p-3 rounded-lg cursor-pointer border transition-all ${
                          selectedMediaSession.id === sess.id
                            ? "bg-slate-800/80 border-amber-500/40"
                            : "bg-slate-950 border-slate-850 hover:bg-slate-800/20"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                            sess.mediaType === "video" ? "bg-red-950 text-red-300" : "bg-cyan-950 text-cyan-300"
                          }`}>
                            {sess.mediaType.toUpperCase()}
                          </span>
                          <span className="text-[10px] text-slate-500 flex items-center gap-0.5 font-mono">
                            <Clock className="w-3 h-3" /> {sess.duration || "N/A"}
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold text-slate-200 line-clamp-1">{sess.title}</h4>
                        <span className="text-[10px] text-slate-400 block mt-1 font-light">Host: {sess.author}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Motivational Quick Card */}
                <div className="bg-gradient-to-br from-indigo-950 to-slate-950 p-4 rounded-xl border border-indigo-800/30">
                  <div className="flex gap-2 items-start text-xs text-indigo-300 leading-relaxed font-light">
                    <Sparkles className="w-4 h-4 flex-shrink-0 text-amber-400" />
                    <div>
                      <p className="font-medium mb-1 text-indigo-200">The Power of Listening</p>
                      Let these redemptive class formats sink in. Journal your initial realizations in the Notebook tab on the right to store your progress.
                    </div>
                  </div>
                </div>
              </div>

              {/* Middle Column: Large High-Fidelity Active Media Player Case */}
              <div className="lg:col-span-2 space-y-4">
                
                {selectedMediaSession.mediaType === "video" ? (
                  /* EXQUISITE SIMULATED VIDEO PLAYER CASE */
                  <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl relative" id="video-cinema-case">
                    
                    {/* Visual Stage Container */}
                    <div className="aspect-video relative overflow-hidden bg-slate-900 group">
                      
                      {/* Video Poster or Dynamic Wave Background */}
                      {selectedMediaSession.coverUrl ? (
                        <img
                          src={selectedMediaSession.coverUrl}
                          alt="Watch banner"
                          className="w-full h-full object-cover opacity-65"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                          <Tv className="w-16 h-16 text-slate-700 animate-pulse" />
                        </div>
                      )}

                      {/* Moving light grid reflection */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-[#0a101f]/35 pointer-events-none" />

                      {/* Play overlay overlay */}
                      {!isPlaying && (
                        <button
                          onClick={() => setIsPlaying(true)}
                          className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-2xl hover:scale-105 transition-all duration-200 z-10 font-bold"
                        >
                          <Play className="w-6 h-6 fill-slate-950 ml-1" />
                        </button>
                      )}

                      {/* Captions/Subtitle Display simulation based on play progress */}
                      {isPlaying && (
                        <div className="absolute bottom-12 left-4 right-4 text-center z-10 px-4">
                          <p className="bg-slate-950/80 inline-block px-3 py-1.5 rounded-lg border border-slate-800 text-amber-200 text-xs md:text-sm font-light shadow-md max-w-xl">
                            {playProgress < 25 && `[Storytelling] Hi, I'm ${selectedMediaSession.author}. Welcome to my testimony of receiving a second chance...`}
                            {playProgress >= 25 && playProgress < 50 && `[Insight] For a long time, I didn't think any good could come from my life situation. But practicing the peace story changed me.`}
                            {playProgress >= 50 && playProgress < 75 && `[Action] That's when I learned options of ${selectedFruit.name}. I realized that self-seeking wasn't the goal—loving action was.`}
                            {playProgress >= 75 && `[Climax] Today, I instruct these structural classes to pass along this seed. Thank you for listening, and remember: it's never too late.`}
                          </p>
                        </div>
                      )}

                      {/* Watermark */}
                      <div className="absolute top-4 left-4 font-mono text-[9px] text-slate-500 flex items-center gap-1 opacity-70">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                        ACADEMY CLASSROOM SECURE TRANSMISSION
                      </div>
                      
                      {/* Category Label badge */}
                      <div className="absolute top-4 right-4 bg-slate-950/80 px-2 py-1 rounded text-[10px] font-mono border border-slate-800 text-amber-400">
                        {selectedFruit.name}
                      </div>

                    </div>

                    {/* Integrated Control Panel */}
                    <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-3">
                      
                      {/* Timeline Scrub track */}
                      <div className="space-y-1">
                        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden cursor-pointer relative" onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const clickX = e.clientX - rect.left;
                          setPlayProgress((clickX / rect.width) * 100);
                        }}>
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full relative"
                            style={{ width: `${playProgress}%` }}
                          >
                            <span className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-slate-100 shadow-md transform translate-x-1" />
                          </div>
                        </div>

                        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                          <span>
                            {Math.floor((playProgress / 100) * (selectedMediaSession.duration ? parseInt(selectedMediaSession.duration.split(":")[0]) : 15))}:
                            {String(Math.floor(((playProgress / 100) * 60) % 60)).padStart(2, '0')}
                          </span>
                          <span>{selectedMediaSession.duration || "15:00"}</span>
                        </div>
                      </div>

                      {/* Major Media Controls */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            className="p-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors flex items-center justify-center font-bold"
                            title={isPlaying ? "Pause" : "Play"}
                          >
                            {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950" />}
                          </button>

                          <button
                            onClick={() => setPlayProgress(0)}
                            className="p-2 text-slate-400 hover:text-slate-100 bg-slate-800 rounded-lg transition-colors"
                            title="Restart"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>

                          <div className="flex items-center gap-1 bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-750">
                            <button onClick={() => setIsMuted(!isMuted)} className="text-slate-400 hover:text-slate-100">
                              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                            </button>
                            <span className="text-[10px] font-mono text-slate-400">Simulated Stereo</span>
                          </div>
                        </div>

                        {/* Speech rates */}
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] font-mono text-slate-500">Speed:</span>
                          <div className="bg-slate-950 px-2 py-1 rounded-lg border border-slate-800 flex items-center gap-1.5">
                            {[0.75, 1, 1.25, 1.5].map((speed) => (
                              <button
                                key={speed}
                                onClick={() => setPlaybackSpeed(speed)}
                                className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded transition-all ${
                                  playbackSpeed === speed ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-slate-100"
                                }`}
                              >
                                {speed}x
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                ) : (
                  /* EXQUISITE SIMULATED TALK RADIO PLAYER CASE */
                  <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl p-6 relative">
                    <div className="absolute inset-0 bg-radial-gradient from-cyan-500/5 to-transparent pointer-events-none" />

                    <div className="flex flex-col items-center justify-center py-6 text-center">
                      <div className="w-20 h-20 rounded-full bg-cyan-950 border-2 border-cyan-500/40 flex items-center justify-center animate-pulse-slow mb-4 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
                        <Radio className="w-10 h-10 text-cyan-400" />
                      </div>
                      
                      <div className="space-y-1 mb-6">
                        <span className="text-[9px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
                          AM 108.0 | Live-style Talk Radio segment
                        </span>
                        <h3 className="text-xl font-serif text-slate-200">{selectedMediaSession.title}</h3>
                        <p className="text-xs text-slate-400">Coordinated by Host {selectedMediaSession.author}</p>
                      </div>

                      {/* Simulated Audio Visualizer spectrum */}
                      <div className="h-16 flex items-end justify-center gap-1.5 w-full max-w-xs mb-6 px-4">
                        {[12, 34, 18, 48, 22, 56, 32, 60, 42, 68, 48, 52, 38, 26, 12, 8, 24, 46, 58, 30].map((val, idx) => {
                          const calculatedHeight = isPlaying ? Math.min(65, val * (playProgress % 3 === 0 ? 1.1 : 0.8)) : 4;
                          return (
                            <div
                              key={idx}
                              className="w-2.5 rounded-t bg-cyan-500/30 transition-all duration-300"
                              style={{ height: `${calculatedHeight}px`, background: 'linear-gradient(to top, #0891b2, #22d3ee)' }}
                            />
                          );
                        })}
                      </div>

                      {/* Captions ticker for Talk Radio */}
                      <div className="w-full bg-slate-900 border border-slate-850 p-3 rounded-xl mb-4">
                        <p className="text-xs italic text-cyan-200 text-center font-light leading-relaxed">
                          {!isPlaying && "Station is currently on STANDBY. Press Play to tune in."}
                          {isPlaying && playProgress < 30 && `&ldquo;Welcome back to AM 108 Grace Station. I am your host, and we are talking about second chances through self-control context.&rdquo;`}
                          {isPlaying && playProgress >= 30 && playProgress < 65 && `&ldquo;In our guest segment, families callers discussed how patience rebuilt relations after deep hardships. A clean slate is real.&rdquo;`}
                          {isPlaying && playProgress >= 65 && `&ldquo;Remember callers, you can configure your custom devotional journal on Tab 4 to synthesize specific prayer points today.&rdquo;`}
                        </p>
                      </div>

                      {/* Timeline player slider */}
                      <div className="w-full space-y-1 mb-4">
                        <div className="h-1 bg-slate-900 rounded-full overflow-hidden cursor-pointer" onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setPlayProgress(((e.clientX - rect.left) / rect.width) * 100);
                        }}>
                          <div className="h-full bg-cyan-400" style={{ width: `${playProgress}%` }} />
                        </div>
                        <div className="flex justify-between text-[9px] font-mono text-slate-500">
                          <span>{playProgress < 100 ? "STREAMING ACTIVE" : "FINISHED"}</span>
                          <span>{Math.floor(playProgress)}%</span>
                        </div>
                      </div>

                      {/* Playback dial */}
                      <div className="flex gap-4">
                        <button
                          onClick={() => setIsPlaying(!isPlaying)}
                          className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-semibold rounded-full shadow-lg transition-colors flex items-center gap-2 text-xs"
                        >
                          {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950" />}
                          {isPlaying ? "PAUSE STREAM" : "LISTEN LIVE"}
                        </button>
                        <button
                          onClick={() => setPlayProgress(0)}
                          className="p-2 border border-slate-800 hover:text-slate-200 text-slate-500 rounded-full"
                          title="Rewind"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  </div>
                )}

                {/* Shared Multi-Age Activity: Active Student Reflection Notebook */}
                <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4 shadow-lg">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-sm font-semibold tracking-wide text-slate-200 flex items-center gap-2">
                      <BookMarked className="w-4 h-4 text-amber-500" />
                      In-Player Study Notebook (Multi-Age Classroom)
                    </h3>
                    <span className="text-[10px] font-mono text-slate-500">Auto-saves to text</span>
                  </div>

                  <p className="text-xs text-slate-400 font-light">
                    Take down key concepts from <strong>{selectedMediaSession.author}</strong>'s story segment. Record timestamps of deep peace stories that attracted your attention.
                  </p>

                  <textarea
                    value={studyNoteText}
                    onChange={(e) => setStudyNoteText(e.target.value)}
                    placeholder="E.g., Marcus Vance mentioned that handing him a house key was what broke his mental chains of doubt. It teaches that love should precede verification..."
                    className="w-full h-24 bg-slate-950 text-slate-200 rounded-xl p-3 text-xs md:text-sm border border-slate-805 focus:border-amber-500/50 outline-none resize-none"
                  />

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">
                      Characters: {studyNoteText.length}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          setStudyNoteText("");
                        }}
                        className="p-2 text-slate-500 hover:text-slate-350 rounded text-xs"
                      >
                        Clear Notebook
                      </button>
                      <button
                        onClick={() => openEmailModal({
                          fruitName: selectedFruit.name,
                          declaration: `Study Notes: ${selectedMediaSession.title}`,
                          storySegment: selectedMediaSession.description,
                          userNotes: studyNoteText,
                          userSituation: `Session by ${selectedMediaSession.author} (${selectedMediaSession.targetAudience})`
                        })}
                        disabled={!studyNoteText.trim()}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 disabled:opacity-50 text-red-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-700"
                      >
                        <Mail className="w-3.5 h-3.5 text-red-400" /> Email Notes
                      </button>
                      <button
                        onClick={downloadStudyNotes}
                        disabled={!studyNoteText.trim()}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 disabled:opacity-50 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-700"
                      >
                        <Download className="w-3.5 h-3.5" /> Download Notes
                      </button>
                    </div>
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* TAB 3: IMMERSIVE REDEMPTIVE ART GALLERY */}
          {activeTab === "gallery" && (
            <motion.div
              key="tab-gallery"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800/80 text-center max-w-3xl mx-auto space-y-3">
                <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest block font-semibold">
                  Sovereign Art & Lightbox Showcase
                </span>
                <h2 className="text-2xl font-serif text-slate-200">The Peace Story Canvas & Gallery</h2>
                <p className="text-xs md:text-sm text-slate-400 leading-relaxed font-light">
                  A scenic representation of redemption and peace. Click any image card below to view in full-screen Lightbox mode with full story overlays and Teen Talk, Expressions & Voices reflections.
                </p>

                {/* Filter and Sort Toolbar */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
                    <Filter className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-slate-400 font-mono">Pillar:</span>
                    <select
                      value={galleryFruitFilter}
                      onChange={(e) => setGalleryFruitFilter(e.target.value)}
                      className="bg-transparent text-amber-300 font-medium outline-none cursor-pointer"
                    >
                      <option value="all" className="bg-slate-900 text-slate-200">All 9 Core Expressions</option>
                      {FRUIT_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id} className="bg-slate-900 text-slate-200">
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
                    <span className="text-slate-400 font-mono">Sort By:</span>
                    <select
                      value={sortBy}
                      onChange={(e: any) => setSortBy(e.target.value)}
                      className="bg-transparent text-amber-300 font-medium outline-none cursor-pointer"
                    >
                      <option value="popularity" className="bg-slate-900 text-slate-200">Most Popular</option>
                      {/* Popularity option */}
                      <option value="newest" className="bg-slate-900 text-slate-200">Newest Release</option>
                      <option value="fruit" className="bg-slate-900 text-slate-200">Core Expression (A-Z)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Gallery Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {galleryItems.map((item) => (
                  <motion.div
                    key={item.id}
                    whileHover={{ y: -4 }}
                    onClick={() => setLightboxItem(item)}
                    className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-lg group cursor-pointer transition-all duration-200 hover:border-amber-500/40"
                  >
                    <div className="h-48 overflow-hidden relative">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                      <span className="absolute bottom-3 left-3 bg-indigo-950 text-indigo-300 border border-indigo-900 text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase">
                        {item.category}
                      </span>

                      {/* Lightbox Trigger Icon */}
                      <div className="absolute top-3 right-3 p-2 bg-slate-950/80 rounded-lg text-amber-400 border border-slate-800 group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors">
                        <Maximize2 className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      <h3 className="font-serif text-base text-slate-200 group-hover:text-amber-300 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed font-light line-clamp-2">
                        {item.description}
                      </p>
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-850">
                        <span>Curated by {item.author}</span>
                        <span className="text-amber-400/80">{item.ageGuidance || "Ages 13–18+"}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Quotes Wall Section */}
              <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-4">
                <h3 className="font-serif text-lg text-slate-200 border-b border-slate-800 pb-3">
                  Historic Words on Second Chances, Teen Talk, Expressions & Voices
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-850">
                    <p className="text-xs md:text-sm text-slate-350 italic font-light">
                      &ldquo;True character is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control: against such there is no law.&rdquo;
                    </p>
                    <span className="text-[10px] text-amber-500 font-mono font-semibold block mt-2 text-right">
                      - Galatians 5:22-23
                    </span>
                  </div>

                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-850">
                    <p className="text-xs md:text-sm text-slate-355 italic font-light">
                      &ldquo;Every saint has a past, and every sinner has a future. The second chance is the blueprint of true organic growth.&rdquo;
                    </p>
                    <span className="text-[10px] text-cyan-400 font-mono font-semibold block mt-2 text-right">
                      - Traditional Counsel reflection
                    </span>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 4: INTELLIGENT DEVOTIONAL REFLECTOR (GEMINI) */}
          {activeTab === "devotional" && (
            <motion.div
              key="tab-devotional"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/60 flex flex-col md:flex-row items-center gap-6">
                <div className="bg-amber-500/10 p-4 rounded-xl border border-amber-500/20 text-amber-400">
                  <BrainCircuit className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-lg md:text-xl font-serif text-amber-200">
                    Custom Redemptive Devotional & Study Planner
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed font-light">
                    Facing a life trial or looking to establish a secure ground for a second chance? Express your heart below. Our server-side Gemini counselor will synthesize an empowering personal daily declaration and study curriculum tailored to your situation.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                
                {/* Input settings Panel */}
                <div className="lg:col-span-2 space-y-4">
                  <form onSubmit={submitReflectionRequest} className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
                    <h3 className="font-serif text-sm font-semibold tracking-wide text-slate-200 border-b border-slate-855 pb-2">
                      My Situation Details:
                    </h3>

                    {/* Choose Pillar Focus */}
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5 font-semibold">
                        1. Focus Expression & Character Pillar:
                      </label>
                      <select
                        value={selectedFruit.id}
                        onChange={(e) => {
                          const found = FRUIT_CATEGORIES.find((item) => item.id === e.target.value);
                          if (found) setSelectedFruit(found);
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:border-amber-400 shadow-inner outline-none"
                      >
                        {FRUIT_CATEGORIES.map((fv) => (
                          <option key={fv.id} value={fv.id}>
                            {fv.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Describe trial */}
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5 font-semibold">
                        2. My Current Trial or Need for a Second Chance:
                      </label>
                      <textarea
                        required
                        value={reflectionQuery}
                        onChange={(e) => setReflectionQuery(e.target.value)}
                        placeholder="E.g., I'm rebuilding relations with my teenagers after years of working too much. I'm afraid they won't forgive my past absence..."
                        className="w-full h-24 bg-slate-950 border border-slate-850 rounded-lg p-3 text-xs md:text-sm text-slate-200 focus:border-amber-400 outline-none resize-none"
                      />
                      <span className="text-[10px] text-slate-500 block mt-1 font-light">
                        Describe with humble honesty. Your input stays safe.
                      </span>
                    </div>

                    {/* Age filter */}
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5 font-semibold">
                        3. Structural Age Group Guidance:
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {["Teen Team", "Young Adult", "Mature Adult", "Wise Elder"].map((age) => (
                          <button
                            key={age}
                            type="button"
                            onClick={() => setUserAgeGroup(age)}
                            className={`px-3 py-2 rounded-lg text-[10px] md:text-xs font-mono font-medium border transition-all ${
                              userAgeGroup === age
                                ? "bg-amber-600/20 text-amber-300 border-amber-500/50"
                                : "bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-800/10"
                            }`}
                          >
                            {age}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Submit generator */}
                    <button
                      type="submit"
                      disabled={isGeneratingReflection || !reflectionQuery.trim()}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-2"
                    >
                      {isGeneratingReflection ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                          Synthesizing Redemptive Grace...
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5 fill-slate-950" />
                          Generate Custom Reflection Bundle
                        </>
                      )}
                    </button>

                  </form>

                  {/* Private Local Diary Card entries logger */}
                  <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-855 pb-2">
                      <h3 className="font-serif text-sm font-semibold text-slate-200">
                        My Saved Journals ({journalEntries.length})
                      </h3>
                      <span className="text-[9px] font-mono bg-slate-950 text-slate-400 px-1.5 py-0.5 rounded border border-slate-800">
                        Local Storage Safe
                      </span>
                    </div>

                    {journalEntries.length === 0 ? (
                      <p className="text-xs text-slate-500 italic text-center py-4">
                        Your diary is quiet. Generate content above to record study reflections.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {journalEntries.map((item) => (
                          <div key={item.id} className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex flex-col justify-between gap-1">
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] text-amber-400 font-mono font-bold">
                                  {item.fruitName}
                                </span>
                                <span className="text-[9px] text-slate-500">{item.timestamp}</span>
                              </div>
                              <p className="text-[11px] text-slate-350 mt-1 line-clamp-2 italic font-light">
                                &ldquo;{item.declaration}&rdquo;
                              </p>
                              {item.userNotes && (
                                <div className="mt-1.5 p-1 px-2 bg-slate-900 border border-slate-850 rounded text-[10px] text-slate-400 font-light">
                                  <strong>My Journal notes:</strong> {truncate(item.userNotes, 80)}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center justify-end gap-2 mt-2 border-t border-slate-900 pt-1.5">
                              <button
                                onClick={() => openEmailModal({
                                  fruitName: item.fruitName,
                                  userSituation: item.userSituation,
                                  declaration: item.declaration,
                                  storySegment: item.story,
                                  prayer: item.prayer,
                                  studyQuestions: item.questions,
                                  userNotes: item.userNotes
                                })}
                                className="text-[10px] text-red-400 hover:text-red-300 font-semibold flex items-center gap-0.5"
                                title="Send reflection via Gmail"
                              >
                                <Mail className="w-3 h-3" /> Email
                              </button>
                              <span className="text-slate-800">|</span>
                              <button
                                onClick={() => exportJournalPDF(item)}
                                className="text-[10px] text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-0.5"
                                title="Export Reflection as PDF"
                              >
                                <Download className="w-3 h-3" /> PDF
                              </button>
                              <span className="text-slate-800">|</span>
                              <button
                                onClick={() => {
                                  setSelectedFruit(FRUIT_CATEGORIES.find((item_cr) => item_cr.name === item.fruitName) || FRUIT_CATEGORIES[0]);
                                  setReflectionQuery(item.userSituation);
                                  setGeneratedReflection({
                                    declaration: item.declaration,
                                    storySegment: item.story,
                                    prayer: item.prayer,
                                    studyQuestions: item.questions
                                  });
                                  setCurrentJournalNotes(item.userNotes || "");
                                }}
                                className="text-[10px] text-amber-300 font-semibold"
                              >
                                View Card
                              </button>
                              <span className="text-slate-800">|</span>
                              <button
                                onClick={() => deleteJournalEntry(item.id)}
                                className="text-[10px] text-red-400 hover:text-red-300"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Display synthesized devotional and active text drafting */}
                <div className="lg:col-span-3 space-y-4">
                  {generatedReflection ? (
                    <div className="space-y-4">
                      
                      {/* Affirmation Card Banner */}
                      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-[#121c33] rounded-2xl border-2 border-amber-400/30 p-6 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 text-slate-800/10 text-8xl font-serif select-none pointer-events-none">
                          Grace
                        </div>
                        <span className="text-[9px] tracking-wider font-mono bg-amber-500/20 text-amber-300 border border-amber-400/40 px-2 py-0.5 rounded-full font-bold">
                          MY ACTIVE COVENANT STATEMENT
                        </span>
                        
                        <h3 className="font-serif text-lg md:text-xl text-slate-100 italic mt-3 font-semibold leading-relaxed">
                          &ldquo; {generatedReflection.declaration} &rdquo;
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-2 font-mono">
                          Anchored Pillar: {selectedFruit.name} | Tailored for: {userAgeGroup}
                        </p>
                      </div>

                      {/* Inspiring Story segment detailed */}
                      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-4 shadow-md">
                        <span className="text-xs font-mono text-cyan-400 tracking-wider uppercase font-semibold block">
                          I. Simulated Story Segment of Redemption
                        </span>
                        <div className="text-xs md:text-sm text-slate-300 leading-relaxed font-light font-sans whitespace-pre-line">
                          {generatedReflection.storySegment}
                        </div>
                      </div>

                      {/* Quiet Prayer reflection */}
                      <div className="bg-[#10192e] rounded-2xl border border-slate-800 p-6 space-y-3 relative">
                        <div className="absolute bottom-4 right-4 text-indigo-400/10">
                          <Feather className="w-20 h-20" />
                        </div>
                        <span className="text-xs font-mono text-indigo-300 tracking-wider uppercase font-semibold block">
                          II. The Quiet Breath Prayer
                        </span>
                        <p className="text-xs md:text-sm text-slate-300 italic font-serif leading-relaxed pr-6">
                          &ldquo; {generatedReflection.prayer} &rdquo;
                        </p>
                      </div>

                      {/* Study questions */}
                      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-4 shadow-md">
                        <span className="text-xs font-mono text-amber-400 tracking-wider uppercase font-semibold block">
                          III. Practical Self-Reflection Journal Questions
                        </span>
                        
                        <div className="space-y-4">
                          {generatedReflection.studyQuestions.map((q, qidx) => (
                            <div key={qidx} className="p-3 bg-slate-950/80 rounded-xl border border-slate-850">
                              <p className="text-xs md:text-sm text-slate-200 font-medium mb-1.5 flex items-start gap-1.5">
                                <span className="w-5 h-5 rounded-full bg-slate-800 text-[11px] text-amber-400 flex items-center justify-center font-mono flex-shrink-0">
                                  {qidx + 1}
                                </span>
                                {q}
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Interactive Text Drafting logs to append write */}
                        <div className="space-y-2 pt-4 border-t border-slate-800">
                          <label className="text-[11px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
                            Append My Private Personal Journal Notes :
                          </label>
                          <textarea
                            value={currentJournalNotes}
                            onChange={(e) => setCurrentJournalNotes(e.target.value)}
                            placeholder="Write your private reflections or answers to study questions here before logging..."
                            className="w-full h-24 bg-slate-950 text-slate-200 rounded-lg p-3 text-xs md:text-sm border border-slate-850 focus:border-amber-400 shadow-inner outline-none resize-none"
                          />
                          
                          <div className="flex flex-wrap gap-2 justify-end">
                            <button
                              onClick={() => {
                                setReflectionQuery("");
                                setGeneratedReflection(null);
                                setCurrentJournalNotes("");
                              }}
                              className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-350"
                            >
                              Discard Reflection
                            </button>
                            <button
                              onClick={() => openEmailModal({
                                fruitName: selectedFruit.name,
                                userSituation: reflectionQuery,
                                declaration: generatedReflection.declaration,
                                storySegment: generatedReflection.storySegment,
                                prayer: generatedReflection.prayer,
                                studyQuestions: generatedReflection.studyQuestions,
                                userNotes: currentJournalNotes
                              })}
                              className="px-3 py-2 bg-slate-800 hover:bg-slate-750 text-red-300 font-semibold rounded-lg text-xs border border-slate-700 flex items-center gap-1.5 shadow-sm"
                            >
                              <Mail className="w-3.5 h-3.5 text-red-400" />
                              Email via Gmail
                            </button>
                            <button
                              onClick={() => exportJournalPDF({
                                fruitName: selectedFruit.name,
                                userSituation: reflectionQuery,
                                declaration: generatedReflection.declaration,
                                story: generatedReflection.storySegment,
                                prayer: generatedReflection.prayer,
                                questions: generatedReflection.studyQuestions,
                                userNotes: currentJournalNotes
                              })}
                              className="px-3 py-2 bg-slate-800 hover:bg-slate-750 text-cyan-300 font-semibold rounded-lg text-xs border border-slate-700 flex items-center gap-1.5 shadow-sm"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Export Reflection Card PDF
                            </button>
                            <button
                              onClick={saveReflectionToJournal}
                              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-450 hover:to-amber-550 text-slate-950 font-bold rounded-lg text-xs shadow-md transition-all flex items-center gap-1.5"
                            >
                              <PlusCircle className="w-4 h-4 fill-slate-950" />
                              Save Reflection Card to Journal Logs
                            </button>
                          </div>
                        </div>

                      </div>

                    </div>
                  ) : (
                    <div className="bg-slate-900/10 rounded-2xl border-2 border-dashed border-slate-800/80 p-12 text-center flex flex-col items-center justify-center space-y-4">
                      <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 shadow-inner">
                        <MessageSquare className="w-8 h-8 stroke-[1.5]" />
                      </div>
                      <div className="max-w-md">
                        <h3 className="font-serif text-lg text-slate-300 font-medium mb-1">Your Devotional Playground is Ready</h3>
                        <p className="text-xs text-slate-500 leading-relaxed font-light">
                          Perfect for people of all ages looking for a second chance in life. Fill out your details in the left settings pane, select an anchor Expression & Character Pillar, and click 'Generate' to query our dynamic counselor.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          )}

          {/* TAB 5: DATABASE ARCHITECT & FIRESTORE ADVICE PANEL */}
          {activeTab === "architect" && (
            <motion.div
              key="tab-architect"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              
              {/* Introduction Banner explaining database structures */}
              <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-850 flex flex-col md:flex-row items-center gap-6">
                <div className="p-4 bg-indigo-950 rounded-xl border border-indigo-900 text-indigo-400">
                  <Database className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-xl font-serif text-indigo-200">
                    Interactive Database Architect & Firestore Guideline
                  </h2>
                  <p className="text-xs md:text-sm text-slate-400 leading-relaxed font-light">
                    How do you structure database tables or Firestore collections for diverse media categories like Video, Talk Radio, and Devotional journaling? Explore our high-precision blueprints below and consult with our Gemini Database Planner.
                  </p>
                </div>
              </div>

              {/* Sub-grid: Display schemas and the consultation portal */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                
                {/* Visual Schema Explorer (Left Column) */}
                <div className="lg:col-span-3 space-y-4">
                  
                  {/* Selectors */}
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                    <h3 className="font-serif text-xs font-semibold tracking-wider text-slate-400 uppercase mb-3">
                      Interactive Collection Schema selector:
                    </h3>
                    
                    <div className="flex flex-wrap gap-1.5">
                      {DATABASE_BLUEPRINT_SCHEMAS.map((sch) => (
                        <button
                          key={sch.collectionName}
                          onClick={() => setSelectedSchema(sch)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-all ${
                            selectedSchema.collectionName === sch.collectionName
                              ? "bg-indigo-600/20 text-indigo-300 border-indigo-500/50 shadow-md"
                              : "bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-900"
                          }`}
                        >
                          /{sch.collectionName}/
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Schema Display card */}
                  <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-md overflow-hidden">
                    <div className="p-4 bg-slate-950 border-b border-slate-855 flex items-center justify-between">
                      <span className="text-xs font-mono text-indigo-300 font-bold">
                        Firestore Blueprint: /{selectedSchema.collectionName}/ [Document Collection]
                      </span>
                      <span className="text-[10px] bg-slate-900 text-slate-500 px-2 py-0.5 rounded border border-slate-800 font-mono">
                        NoSQL Document Schema
                      </span>
                    </div>

                    <div className="p-5 space-y-4">
                      <div>
                        <span className="text-[10px] tracking-widest font-mono text-slate-400 uppercase font-semibold">
                          Core Purpose of Collection
                        </span>
                        <p className="text-xs text-slate-300 font-sans mt-0.5 font-light">
                          {selectedSchema.purpose}
                        </p>
                      </div>

                      {/* Field table representation */}
                      <div className="space-y-2">
                        <span className="text-[10px] tracking-widest font-mono text-amber-400 uppercase font-bold block">
                          Document Fields & Type Declarations :
                        </span>
                        
                        <div className="border border-slate-850 rounded-xl overflow-hidden bg-slate-950 font-mono text-xs">
                          <div className="grid grid-cols-12 gap-1.5 p-2 bg-slate-900 border-b border-slate-855 text-[10px] text-slate-400 font-semibold uppercase">
                            <div className="col-span-4">Field Name</div>
                            <div className="col-span-3">Type</div>
                            <div className="col-span-5">Constraints & Use</div>
                          </div>
                          
                          <div className="divide-y divide-slate-855">
                            {selectedSchema.fields.map((field) => (
                              <div key={field.name} className="grid grid-cols-12 gap-1.5 p-2.5 items-center">
                                <div className="col-span-4 font-bold text-slate-200 break-all flex items-center gap-1">
                                  {field.isPrimary && <span className="text-amber-500" title="Primary Key">🔑</span>}
                                  {field.isForeign && <span className="text-indigo-400" title="Foreign Link">🔗</span>}
                                  {field.name}
                                </div>
                                <div className="col-span-3 text-cyan-400 text-[11px]">{field.type}</div>
                                <div className="col-span-5 text-slate-400 text-[11px] font-light font-sans">{field.description}</div>
                              </div>
                            ))}
                          </div>

                        </div>
                      </div>

                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-850">
                        <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold block">
                          Document Relations Topology:
                        </span>
                        <p className="text-xs text-slate-400 font-light mt-0.5">
                          {selectedSchema.relationships}
                        </p>
                      </div>

                      {/* Explicit Secure security rule pattern guidance */}
                      <div className="p-3.5 bg-indigo-950/20 border border-indigo-900/50 rounded-xl space-y-2">
                        <span className="text-[10px] font-mono text-indigo-300 uppercase tracking-widest font-bold flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
                          Hardened Firestore Rule Blueprint for /{selectedSchema.collectionName}/
                        </span>
                        
                        <pre className="text-[9px] font-mono text-indigo-200/90 leading-tight bg-slate-950 p-2.5 rounded border border-slate-850 overflow-x-auto">
{`match /${selectedSchema.collectionName}/{docId} {
  allow read: if isSignedIn()${selectedSchema.collectionName === 'reflections' ? ' && resource.data.userId == request.auth.uid' : ''};
  allow create: if isSignedIn() && isValid${selectedSchema.collectionName.charAt(0).toUpperCase() + selectedSchema.collectionName.slice(1, -1)}(incoming())${selectedSchema.collectionName === 'reflections' ? ' && incoming().userId == request.auth.uid' : ''};
  allow update: if isSignedIn() && isValid${selectedSchema.collectionName.charAt(0).toUpperCase() + selectedSchema.collectionName.slice(1, -1)}(incoming()) && incoming().userId == existing().userId;
  allow delete: if isSignedIn() && existing().userId == request.auth.uid;
}`}
                        </pre>
                        <span className="text-[9px] text-slate-500 block font-sans font-light">
                          * Always validates UIDs and prevents "Shadow updates" by enforcing schema structure logic before writes take place.
                        </span>
                      </div>

                    </div>
                  </div>

                </div>

                {/* DB Advisor consultation chat console (Right Column) */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-lg flex flex-col justify-between min-h-[400px]">
                    
                    <div className="space-y-4">
                      
                      <div className="flex items-center gap-2 border-b border-slate-855 pb-2.5">
                        <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
                          <BrainCircuit className="w-5 h-5 animate-pulse" />
                        </div>
                        <div>
                          <h4 className="font-serif text-sm font-semibold text-slate-200">
                            Advisory Consultant AI
                          </h4>
                          <span className="text-[9px] font-mono text-slate-500 uppercase">
                            Firestore Schema Oracle v3.5
                          </span>
                        </div>
                      </div>

                      {/* Chat body display */}
                      <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-850/80 max-h-[300px] overflow-y-auto">
                        <div className="text-xs text-indigo-300 leading-relaxed font-light">
                          <strong>Oracle Architect:</strong> Welcome! I am configured to help you model classes, select data layouts with confidence, and secure your database records. Ask me anything, such as:
                          <ul className="list-disc list-inside mt-1 space-y-0.5 text-slate-400 text-[11px]">
                            <li>&ldquo;How do I configure security rules for /{selectedSchema.collectionName}/?&rdquo;</li>
                            <li>&ldquo;Should I use a sub-collection for user notes?&rdquo;</li>
                            <li>&ldquo;What indexes should I set if querying by created dates?&rdquo;</li>
                          </ul>
                        </div>

                        {architectResponse && (
                          <div className="pt-3 border-t border-slate-900 text-xs text-slate-350 leading-relaxed font-light">
                            <strong className="text-amber-400 block mb-1">Architect Response:</strong>
                            <div className="whitespace-pre-line space-y-1 text-[11px] md:text-xs">
                              {architectResponse}
                            </div>
                          </div>
                        )}
                      </div>

                    </div>

                    {/* Chat inputs */}
                    <form onSubmit={askDatabaseArchitect} className="mt-4 pt-4 border-t border-slate-800 space-y-2">
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={architectQuestion}
                          onChange={(e) => setArchitectQuestion(e.target.value)}
                          placeholder="E.g., How do I write indexes for community_prayers?"
                          className="w-full bg-slate-950 text-slate-200 rounded-xl pl-3 pr-10 py-2.5 text-xs md:text-sm border border-slate-850 focus:border-indigo-400 shadow-inner outline-none"
                        />
                        <button
                          type="submit"
                          disabled={isArchitectLoading || !architectQuestion.trim()}
                          className="absolute right-1 text-indigo-300 hover:text-indigo-200 p-1.5 disabled:text-slate-600 cursor-pointer"
                          style={{ top: '50%', transform: 'translateY(-50%)' }}
                        >
                          <Send className="w-4 h-4 fill-indigo-950" />
                        </button>
                      </div>
                      
                      {isArchitectLoading && (
                        <div className="flex items-center justify-center gap-1 text-[10px] font-mono text-amber-400">
                          <span className="w-2.5 h-2.5 border border-amber-400 border-t-transparent rounded-full animate-spin" />
                          Consulting schemas database records...
                        </div>
                      )}
                    </form>

                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* TAB: GEMINI CHAT & VOICE HUB */}
          {activeTab === "chat" && (
            <motion.div
              key="tab-chat"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <GeminiChatVoiceHub
                currentUser={currentUser}
                onOpenEmailModal={openEmailModal}
                onRequireAuth={handleGoogleLogin}
              />
            </motion.div>
          )}

          {/* TAB: VOICE TRANSCRIBE & AUDIO ANALYSIS */}
          {activeTab === "transcribe" && (
            <motion.div
              key="tab-transcribe"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <VoiceTranscribeHub
                currentUser={currentUser}
                onOpenEmailModal={openEmailModal}
                onRequireAuth={handleGoogleLogin}
              />
            </motion.div>
          )}

          {/* TAB: MUSIC STUDIO & SONGWRITING */}
          {activeTab === "music" && (
            <motion.div
              key="tab-music"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <MusicStudioHub
                currentUser={currentUser}
                onOpenEmailModal={openEmailModal}
                onRequireAuth={handleGoogleLogin}
              />
            </motion.div>
          )}

          {/* TAB: COURT MANDATED & STRUCTURED ACADEMY */}
          {activeTab === "court" && (
            <motion.div
              key="tab-court"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <CourtMandatedAcademyHub
                currentUser={currentUser}
                onOpenEmailModal={openEmailModal}
                onRequireAuth={handleGoogleLogin}
              />
            </motion.div>
          )}

          {/* TAB: COMMUNITY RESOURCE & CHILDCARE HUB */}
          {activeTab === "community" && (
            <motion.div
              key="tab-community"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <CommunityResourceHub
                currentUser={currentUser}
                onOpenEmailModal={openEmailModal}
                onRequireAuth={handleGoogleLogin}
              />
            </motion.div>
          )}

          {/* TAB: SPORTS LEADERSHIP & ATHLETICS */}
          {activeTab === "sports" && (
            <motion.div
              key="tab-sports"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <SportsLeadershipHub
                currentUser={currentUser}
                onOpenEmailModal={openEmailModal}
              />
            </motion.div>
          )}

          {/* TAB: GOOGLE DOCS, SLIDES, TASKS, FORMS & MEET SUITE (RESTRICTED TO EXECUTIVE DIRECTOR) */}
          {activeTab === "workspace_suite" && (
            <motion.div
              key="tab-workspace-suite"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <PrivateAccessGate
                currentUser={currentUser}
                onRequireAuth={handleGoogleLogin}
                onReturnPublic={() => setActiveTab("explorer")}
                sectionTitle="Executive Director Google Workspace Suite"
                sectionDescription="Google Docs, Slides, Tasks, Forms, Drive, and Meet management tools are restricted strictly to the verified Founder & Executive Director account."
              >
                <GoogleWorkspaceSuiteHub
                  currentUser={currentUser}
                  accessToken={accessToken}
                  onLogin={handleGoogleLogin}
                  onLogout={handleGoogleLogout}
                  onOpenEnrollment={() => {
                    setActiveTab("class_meeting");
                    setTimeout(() => {
                      window.dispatchEvent(new CustomEvent("open-public-enrollment"));
                    }, 60);
                  }}
                />
              </PrivateAccessGate>
            </motion.div>
          )}

          {/* TAB: APIS, AGENCIES, GRANTS & SIGNING CENTER */}
          {activeTab === "connections" && (
            <motion.div
              key="tab-connections"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <ConnectionsDirectoryHub
                currentUser={currentUser}
                accessToken={accessToken}
                onRequireAuth={handleGoogleLogin}
                onNavigateTab={(tab) => setActiveTab(tab as any)}
                onOpenEnrollment={() => {
                  setActiveTab("class_meeting");
                  setTimeout(() => {
                    window.dispatchEvent(new CustomEvent("open-public-enrollment"));
                  }, 60);
                }}
              />
            </motion.div>
          )}

          {/* TAB 6: GMAIL & GOOGLE WORKSPACE HUB (RESTRICTED TO EXECUTIVE DIRECTOR) */}
          {activeTab === "gmail" && (
            <motion.div
              key="tab-gmail"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              <PrivateAccessGate
                currentUser={currentUser}
                onRequireAuth={handleGoogleLogin}
                onReturnPublic={() => setActiveTab("explorer")}
                sectionTitle="Confidential Communications & Gmail Hub"
                sectionDescription="Organizational email, Google Workspace administration, and participant communications are strictly confidential and locked to Executive Director authentication."
              >
                <GoogleWorkspaceSuiteHub
                  currentUser={currentUser}
                  accessToken={accessToken}
                  onLogin={handleGoogleLogin}
                  onLogout={handleGoogleLogout}
                  onOpenEnrollment={() => {
                    setActiveTab("class_meeting");
                    setTimeout(() => {
                      window.dispatchEvent(new CustomEvent("open-public-enrollment"));
                    }, 60);
                  }}
                />
                <GmailHub
                  currentUser={currentUser}
                  accessToken={accessToken}
                  onLogin={handleGoogleLogin}
                  onLogout={handleGoogleLogout}
                  localJournals={journalEntries}
                  onImportJournals={(journals) => {
                    setJournalEntries(journals);
                    localStorage.setItem("fruits_academy_journals", JSON.stringify(journals));
                  }}
                />
              </PrivateAccessGate>
            </motion.div>
          )}

          {/* TAB: ADMIN & PRODUCTION SECURITY GOVERNANCE */}
          {activeTab === "admin" && (
            <motion.div
              key="tab-admin"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <AdminSecurityManagementHub
                currentUser={currentUser}
                onRequireAuth={handleGoogleLogin}
              />
            </motion.div>
          )}

          {/* TAB: GOOGLE MAPS COMMUNITY EXPLORER */}
          {activeTab === "maps" && (
            <motion.div
              key="tab-maps"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <GoogleMapsExplorer />
            </motion.div>
          )}

          {/* TAB: LITTLE TOKENS LEADERBOARD */}
          {activeTab === "leaderboard" && (
            <motion.div
              key="tab-leaderboard"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <LeaderboardSection
                currentUser={currentUser}
                userTokenBalance={tokenBalance}
                onOpenTokensModal={() => setIsTokensModalOpen(true)}
              />
            </motion.div>
          )}

          {/* TAB: PRIVACY POLICY PAGE */}
          {activeTab === "privacy_policy" && (
            <motion.div
              key="tab-privacy-policy"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <LegalDocumentView
                mode="privacy"
                onSwitchMode={(m) => openLegalPage(m === "privacy" ? "privacy_policy" : "terms_conditions")}
                onBack={() => setActiveTab("explorer")}
              />
            </motion.div>
          )}

          {/* TAB: TERMS & CONDITIONS PAGE */}
          {activeTab === "terms_conditions" && (
            <motion.div
              key="tab-terms-conditions"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <LegalDocumentView
                mode="terms"
                onSwitchMode={(m) => openLegalPage(m === "privacy" ? "privacy_policy" : "terms_conditions")}
                onBack={() => setActiveTab("explorer")}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Institutional Sanctuary Footer with NPI#, D&B, Candid Platinum 2026, Apple & Google Developer Icons, Multi-City Service & Social Buttons */}
      <OrganizationCredentialsFooter
        onOpenSafetyModal={() => setIsSafetyModalOpen(true)}
        onOpenEnrollment={() => {
          setActiveTab("class_meeting");
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent("open-public-enrollment"));
          }, 60);
        }}
        onOpenPrivacy={() => openLegalPage("privacy_policy")}
        onOpenTerms={() => openLegalPage("terms_conditions")}
        onAdminSignIn={openAdminDesk}
        isAdminSignedIn={Boolean(currentUser && isSuperAdmin(currentUser))}
      />

      {/* SAFETY & COMPLIANCE MODAL */}
      <SafetyComplianceModal
        isOpen={isSafetyModalOpen}
        onClose={() => setIsSafetyModalOpen(false)}
      />

      {/* LIGHTBOX FULLSCREEN MODAL OVERLAY */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-50 flex items-center justify-center p-4 md:p-8"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative flex flex-col md:flex-row overflow-hidden"
            >
              {/* Close Button */}
              <button
                onClick={() => setLightboxItem(null)}
                className="absolute top-4 right-4 z-20 p-2 bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-slate-100 rounded-full border border-slate-700 transition-colors"
                title="Close Lightbox"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Lightbox Image Stage */}
              <div className="md:w-1/2 bg-slate-950 flex items-center justify-center relative min-h-[280px] md:min-h-[450px]">
                <img
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-400/40 text-[10px] font-mono font-bold uppercase rounded-full">
                    {lightboxItem.category}
                  </span>
                </div>
              </div>

              {/* Lightbox Description & Story Content */}
              <div className="md:w-1/2 p-6 md:p-8 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                      Visual Peace Story
                    </span>
                    <span className="text-[10px] font-mono text-amber-400 font-semibold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">
                      {lightboxItem.ageGuidance || "Ages 13–18+"}
                    </span>
                  </div>

                  <h2 className="font-serif text-xl md:text-2xl text-slate-100 font-semibold leading-tight">
                    {lightboxItem.title}
                  </h2>

                  <p className="text-xs text-amber-400 font-mono">
                    Curated by {lightboxItem.author}
                  </p>

                  <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850">
                    <p className="text-xs md:text-sm text-slate-300 font-light leading-relaxed">
                      {lightboxItem.description}
                    </p>
                  </div>

                  {lightboxItem.quote && (
                    <div className="p-3.5 bg-amber-950/20 border-l-2 border-amber-400 rounded-r-xl">
                      <p className="text-xs italic text-amber-200 font-serif leading-relaxed">
                        &ldquo;{lightboxItem.quote}&rdquo;
                      </p>
                    </div>
                  )}

                  {lightboxItem.storyExcerpt && (
                    <div className="p-3.5 bg-indigo-950/20 border border-indigo-900/50 rounded-xl space-y-1">
                      <span className="text-[10px] font-mono text-indigo-300 font-bold uppercase">
                        Redemptive Story Excerpt:
                      </span>
                      <p className="text-xs text-slate-300 font-light leading-relaxed">
                        {lightboxItem.storyExcerpt}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono text-[10px]">Youth & Young Adult Turn to Talk</span>
                  <button
                    onClick={() => setLightboxItem(null)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs transition-colors"
                  >
                    Close Viewer
                  </button>
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* EMAIL REFLECTION MODAL DIALOG */}
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        accessToken={accessToken}
        currentUser={currentUser}
        onRequireAuth={handleGoogleLogin}
        defaultData={emailModalData}
      />

      {/* LITTLE TOKENS & HOPE REWARDS MODAL */}
      <LittleTokensModal
        isOpen={isTokensModalOpen}
        onClose={() => setIsTokensModalOpen(false)}
        tokenBalance={tokenBalance}
        onAddTokens={handleAddTokens}
        onNavigateToAcademy={() => setActiveTab("anita_academy")}
        currentUser={currentUser}
      />

      </div>
    </SecurityLockdownGuard>
  );
}
