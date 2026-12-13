import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { jsPDF } from "jspdf";
import {
  BookOpen,
  GraduationCap,
  Calculator,
  Search,
  Volume2,
  Mic,
  MicOff,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Calendar,
  Compass,
  Download,
  RotateCcw,
  Sparkles,
  Heart,
  DollarSign,
  TrendingUp,
  Percent,
  Layers,
  FileText,
  MapPin,
  ExternalLink,
  Phone,
  Shield,
  Lightbulb,
  Music,
  Headphones,
  Award,
  ArrowRight,
  Eye,
  Smile,
  AlertTriangle,
  Play,
  Pause,
  Shuffle
} from "lucide-react";
import {
  MASTER_SYLLABUS_WEEKS,
  ENCYCLOPEDIA_ARTICLES,
  ALMANAC_ENTRIES,
  PHONICS_STORIES,
  STATE_AGENCIES_DIRECTORY,
  SyllabusModule,
  EncyclopediaArticle,
  AlmanacEntry,
  PhonicsStory,
  StateAgencyResource
} from "../data/educationalResourceData";
import { RelaxationMusicPlayer } from "./RelaxationMusicPlayer";

interface EducationalResourceHubProps {
  currentUser?: any;
}

export function EducationalResourceHub({ currentUser }: EducationalResourceHubProps) {
  const [activeSection, setActiveSection] = useState<
    "syllabus" | "encyclopedia" | "almanac" | "math_chart" | "financial_calc" | "phonics" | "state_agencies" | "audio_sanctuary"
  >("syllabus");

  // ==========================================
  // 1. SYLLABUS STATE & LIVE EDITOR (UPDATABLE AFTER PUBLISH)
  // ==========================================
  const [syllabusWeeks, setSyllabusWeeks] = useState<SyllabusModule[]>(() => {
    try {
      const saved = localStorage.getItem("apwth_live_syllabus_weeks_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return MASTER_SYLLABUS_WEEKS;
  });
  const [selectedWeek, setSelectedWeek] = useState<SyllabusModule>(() => syllabusWeeks[0] || MASTER_SYLLABUS_WEEKS[0]);
  const [isSyllabusEditorOpen, setIsSyllabusEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<"edit_current" | "add_new" | "paste_raw">("add_new");
  const [editTitle, setEditTitle] = useState("");
  const [editTheme, setEditTheme] = useState("");
  const [editTargetAges, setEditTargetAges] = useState("Ages 10 - 24");
  const [editObjectivesText, setEditObjectivesText] = useState("");
  const [editVocabText, setEditVocabText] = useState("");
  const [editLifeLesson, setEditLifeLesson] = useState("");
  const [editPracticalActivity, setEditPracticalActivity] = useState("");
  const [editDirectorNote, setEditDirectorNote] = useState("");
  const [rawPasteSyllabus, setRawPasteSyllabus] = useState("");
  const [syllabusSaveBanner, setSyllabusSaveBanner] = useState<string | null>(null);

  const openEditorForCurrentWeek = (w: SyllabusModule) => {
    setEditorMode("edit_current");
    setEditTitle(w.title);
    setEditTheme(w.theme);
    setEditTargetAges(w.targetAges);
    setEditObjectivesText(w.coreObjectives.join("\n"));
    setEditVocabText(w.vocabularyWords.join(", "));
    setEditLifeLesson(w.lifeLesson);
    setEditPracticalActivity(w.practicalActivity);
    setEditDirectorNote(w.directorNote);
    setIsSyllabusEditorOpen(true);
  };

  const openEditorForNewWeek = () => {
    setEditorMode("add_new");
    setEditTitle("");
    setEditTheme("Teen Talk, Expressions & Voices");
    setEditTargetAges("Ages 10 - 24");
    setEditObjectivesText("");
    setEditVocabText("Respect, Accountability, Voice, Expression");
    setEditLifeLesson("");
    setEditPracticalActivity("");
    setEditDirectorNote("");
    setIsSyllabusEditorOpen(true);
  };

  const handleSaveSyllabusModule = () => {
    if (editorMode === "paste_raw") {
      if (!rawPasteSyllabus.trim()) return;
      const lines = rawPasteSyllabus
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const firstLine = lines[0] || "Custom Syllabus Module";
      const restObjectives = lines.slice(1).length > 0 ? lines.slice(1) : [rawPasteSyllabus.trim()];
      const newWeekNum = syllabusWeeks.length + 1;
      const newMod: SyllabusModule = {
        week: newWeekNum,
        title: firstLine.replace(/^Week\s*\d+[:\-]?\s*/i, ""),
        theme: "Teen Talk, Expressions & Voices",
        targetAges: "Ages 10 - 24",
        coreObjectives: restObjectives,
        vocabularyWords: ["Voice", "Expression", "Dignity", "Plan B", "Leadership"],
        lifeLesson: "Your voice and your choices build your future—keep your Plan B and save.",
        practicalActivity: "Interactive group discussion, journaling, and real-life roleplay.",
        directorNote: "Inserted live by Founder & Executive Director."
      };
      const updated = [...syllabusWeeks, newMod];
      setSyllabusWeeks(updated);
      setSelectedWeek(newMod);
      localStorage.setItem("apwth_live_syllabus_weeks_v1", JSON.stringify(updated));
      setRawPasteSyllabus("");
      setIsSyllabusEditorOpen(false);
      setSyllabusSaveBanner(`Week ${newWeekNum} ("${newMod.title}") inserted & published live!`);
      setTimeout(() => setSyllabusSaveBanner(null), 4000);
      return;
    }

    if (!editTitle.trim()) return;
    const objectives = editObjectivesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const vocab = editVocabText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (editorMode === "edit_current") {
      const updatedMod: SyllabusModule = {
        ...selectedWeek,
        title: editTitle.trim(),
        theme: editTheme.trim() || "Teen Talk, Expressions & Voices",
        targetAges: editTargetAges.trim() || "Ages 10 - 24",
        coreObjectives: objectives.length > 0 ? objectives : selectedWeek.coreObjectives,
        vocabularyWords: vocab.length > 0 ? vocab : selectedWeek.vocabularyWords,
        lifeLesson: editLifeLesson.trim() || selectedWeek.lifeLesson,
        practicalActivity: editPracticalActivity.trim() || selectedWeek.practicalActivity,
        directorNote: editDirectorNote.trim() || selectedWeek.directorNote
      };
      const updatedList = syllabusWeeks.map((w) => (w.week === selectedWeek.week ? updatedMod : w));
      setSyllabusWeeks(updatedList);
      setSelectedWeek(updatedMod);
      localStorage.setItem("apwth_live_syllabus_weeks_v1", JSON.stringify(updatedList));
      setIsSyllabusEditorOpen(false);
      setSyllabusSaveBanner(`Week ${updatedMod.week} updated & published live!`);
      setTimeout(() => setSyllabusSaveBanner(null), 4000);
    } else {
      const newWeekNum = syllabusWeeks.length + 1;
      const newMod: SyllabusModule = {
        week: newWeekNum,
        title: editTitle.trim(),
        theme: editTheme.trim() || "Teen Talk, Expressions & Voices",
        targetAges: editTargetAges.trim() || "Ages 10 - 24",
        coreObjectives:
          objectives.length > 0
            ? objectives
            : ["Participate in Teen Talk, Expressions & Voices session and complete reflection."],
        vocabularyWords: vocab.length > 0 ? vocab : ["Expression", "Voice", "Respect"],
        lifeLesson:
          editLifeLesson.trim() ||
          "Get a job and always have a hustle on the side—keep your Plan B and save.",
        practicalActivity:
          editPracticalActivity.trim() ||
          "Complete workshop activity and log reflection in student journal.",
        directorNote:
          editDirectorNote.trim() ||
          "Added live by Founder & Executive Director."
      };
      const updatedList = [...syllabusWeeks, newMod];
      setSyllabusWeeks(updatedList);
      setSelectedWeek(newMod);
      localStorage.setItem("apwth_live_syllabus_weeks_v1", JSON.stringify(updatedList));
      setIsSyllabusEditorOpen(false);
      setSyllabusSaveBanner(`Week ${newWeekNum} ("${newMod.title}") added & published live!`);
      setTimeout(() => setSyllabusSaveBanner(null), 4000);
    }
  };

  // Export Syllabus as PDF
  const exportSyllabusPdf = () => {
    const doc = new jsPDF();
    doc.setFillColor(11, 15, 25);
    doc.rect(0, 0, 210, 297, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(245, 158, 11); // Amber
    doc.text("A PLACE WHERE THERE'S HOPE", 14, 20);

    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text("Second Chances Academy: Teen Talk, Expressions & Voices — Master Syllabus", 14, 28);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(148, 163, 184);
    doc.text("Founder & Executive Director • Dedicated to Sam & Annita", 14, 34);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 40);

    doc.setDrawColor(245, 158, 11);
    doc.line(14, 44, 196, 44);

    let y = 52;
    syllabusWeeks.forEach((w) => {
      if (y > 270) {
        doc.addPage();
        doc.setFillColor(11, 15, 25);
        doc.rect(0, 0, 210, 297, "F");
        y = 20;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(56, 189, 248); // Cyan
      doc.text(`Week ${w.week}: ${w.title} (${w.theme})`, 14, y);
      y += 6;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(226, 232, 240);
      const objText = `Objectives: ${w.coreObjectives.join("; ")}`;
      const splitObj = doc.splitTextToSize(objText, 180);
      doc.text(splitObj, 14, y);
      y += splitObj.length * 4.5;

      doc.setTextColor(251, 191, 36);
      doc.text(`Life Lesson: "${w.lifeLesson}"`, 14, y);
      y += 8;
    });

    doc.save("Second_Chances_Academy_Master_Syllabus.pdf");
  };

  // ==========================================
  // 2. ENCYCLOPEDIA STATE
  // ==========================================
  const [encyclopediaSearch, setEncyclopediaSearch] = useState("");
  const [encyclopediaCategory, setEncyclopediaCategory] = useState<string>("all");
  const [selectedArticle, setSelectedArticle] = useState<EncyclopediaArticle>(ENCYCLOPEDIA_ARTICLES[0]);
  const [isReadingArticle, setIsReadingArticle] = useState(false);

  const filteredArticles = ENCYCLOPEDIA_ARTICLES.filter((art) => {
    const matchesCat = encyclopediaCategory === "all" || art.category === encyclopediaCategory;
    const matchesSearch =
      art.title.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
      art.summary.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
      art.keyTerms.some((t) => t.term.toLowerCase().includes(encyclopediaSearch.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const readArticleAloud = (article: EncyclopediaArticle) => {
    if (!window.speechSynthesis) return;
    if (isReadingArticle) {
      window.speechSynthesis.cancel();
      setIsReadingArticle(false);
      return;
    }

    window.speechSynthesis.cancel();
    const textToRead = `${article.title}. ${article.summary}. ${article.content.join(" ")}. Life takeaway: ${article.lifeTakeaway}`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsReadingArticle(false);
    utterance.onerror = () => setIsReadingArticle(false);

    window.speechSynthesis.speak(utterance);
    setIsReadingArticle(true);
  };

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // ==========================================
  // 3. ALMANAC STATE
  // ==========================================
  const [almanacCategory, setAlmanacCategory] = useState<string>("all");

  const filteredAlmanac = ALMANAC_ENTRIES.filter((entry) => {
    if (almanacCategory === "all") return true;
    return entry.category === almanacCategory;
  });

  // ==========================================
  // 4. MATH CHART & PRACTICE STATE
  // ==========================================
  const [mathTab, setMathTab] = useState<"multiplication" | "division" | "addition" | "subtraction" | "change_register" | "practice">("multiplication");
  const [multiplicationRange, setMultiplicationRange] = useState<12 | 15>(12);
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number; val: number } | null>(null);

  // Math Practice Quiz State
  const [quizScore, setQuizScore] = useState(0);
  const [quizTotal, setQuizTotal] = useState(0);
  const [currentQuizProblem, setCurrentQuizProblem] = useState<{
    num1: number;
    num2: number;
    op: "×" | "÷" | "+" | "-";
    correctAnswer: number;
    options: number[];
  }>({
    num1: 6,
    num2: 7,
    op: "×",
    correctAnswer: 42,
    options: [36, 42, 48, 40]
  });
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  const generateNewProblem = (preferredOp?: "×" | "÷" | "+" | "-") => {
    const ops: Array<"×" | "÷" | "+" | "-"> = ["×", "÷", "+", "-"];
    const op = preferredOp || ops[Math.floor(Math.random() * ops.length)];
    let n1 = 0;
    let n2 = 0;
    let ans = 0;

    if (op === "×") {
      n1 = Math.floor(Math.random() * 11) + 2;
      n2 = Math.floor(Math.random() * 11) + 2;
      ans = n1 * n2;
    } else if (op === "÷") {
      n2 = Math.floor(Math.random() * 10) + 2;
      ans = Math.floor(Math.random() * 10) + 2;
      n1 = n2 * ans;
    } else if (op === "+") {
      n1 = Math.floor(Math.random() * 40) + 5;
      n2 = Math.floor(Math.random() * 40) + 5;
      ans = n1 + n2;
    } else {
      n1 = Math.floor(Math.random() * 60) + 20;
      n2 = Math.floor(Math.random() * n1) + 1;
      ans = n1 - n2;
    }

    const wrong1 = ans + (Math.random() > 0.5 ? 2 : -2);
    const wrong2 = ans + (Math.random() > 0.5 ? 4 : -4);
    const wrong3 = Math.max(1, ans + (Math.random() > 0.5 ? 10 : -6));
    const opts = Array.from(new Set([ans, wrong1, wrong2, wrong3])).slice(0, 4);
    while (opts.length < 4) {
      opts.push(ans + opts.length + 1);
    }
    opts.sort(() => Math.random() - 0.5);

    setCurrentQuizProblem({
      num1: n1,
      num2: n2,
      op,
      correctAnswer: ans,
      options: opts
    });
    setQuizFeedback(null);
  };

  const handleQuizAnswer = (chosen: number) => {
    setQuizTotal((prev) => prev + 1);
    if (chosen === currentQuizProblem.correctAnswer) {
      setQuizScore((prev) => prev + 1);
      setQuizFeedback("Correct! Excellent job!");
      setTimeout(() => generateNewProblem(), 1200);
    } else {
      setQuizFeedback(`Keep going! The answer is ${currentQuizProblem.correctAnswer}. Try the next one!`);
      setTimeout(() => generateNewProblem(), 2000);
    }
  };

  // Making Change Register Practice State
  const [registerBill, setRegisterBill] = useState<number>(20.0);
  const [itemTotal, setItemTotal] = useState<number>(14.35);
  const [userChangePence, setUserChangePence] = useState<{
    fives: number;
    ones: number;
    quarters: number;
    dimes: number;
    nickels: number;
    pennies: number;
  }>({
    fives: 0,
    ones: 0,
    quarters: 0,
    dimes: 0,
    nickels: 0,
    pennies: 0
  });
  const [registerResult, setRegisterResult] = useState<string | null>(null);

  const calculateUserChangeTotal = () => {
    const total =
      userChangePence.fives * 5 +
      userChangePence.ones * 1 +
      userChangePence.quarters * 0.25 +
      userChangePence.dimes * 0.1 +
      userChangePence.nickels * 0.05 +
      userChangePence.pennies * 0.01;
    return Math.round(total * 100) / 100;
  };

  const checkRegisterChange = () => {
    const exactDifference = Math.round((registerBill - itemTotal) * 100) / 100;
    const userTotal = calculateUserChangeTotal();
    if (Math.abs(userTotal - exactDifference) < 0.005) {
      setRegisterResult(`Perfect! Change is exactly $${exactDifference.toFixed(2)}. You counted it like a pro!`);
    } else {
      setRegisterResult(
        `Close! Change should be $${exactDifference.toFixed(2)}, but you selected $${userTotal.toFixed(2)}. Adjust your coins and bills!`
      );
    }
  };

  const resetRegisterProblem = () => {
    const totals = [6.45, 11.2, 14.35, 18.65, 8.75, 23.5];
    const pickedTotal = totals[Math.floor(Math.random() * totals.length)];
    const pickedBill = pickedTotal > 20 ? 50 : 20;
    setItemTotal(pickedTotal);
    setRegisterBill(pickedBill);
    setUserChangePence({ fives: 0, ones: 0, quarters: 0, dimes: 0, nickels: 0, pennies: 0 });
    setRegisterResult(null);
  };

  // ==========================================
  // 5. FINANCIAL CALCULATOR ("ANITA'S MONEY STATION")
  // ==========================================
  const [hourlyWage, setHourlyWage] = useState<number>(18.0);
  const [weeklyHours, setWeeklyHours] = useState<number>(35);
  const [monthlyRentShare, setMonthlyRentShare] = useState<number>(450);
  const [monthlyGroceryBudget, setMonthlyGroceryBudget] = useState<number>(260);
  const [weeklySavingsCommitment, setWeeklySavingsCommitment] = useState<number>(30);
  const [loanPrincipal, setLoanPrincipal] = useState<number>(500);
  const [loanInterestRate, setLoanInterestRate] = useState<number>(29.9);

  const grossMonthly = (hourlyWage * weeklyHours * 52) / 12;
  const estimatedTaxRate = 0.16; // Federal, State & FICA
  const netMonthly = grossMonthly * (1 - estimatedTaxRate);
  const monthlySavings = weeklySavingsCommitment * 4.33;
  const totalEssentials = monthlyRentShare + monthlyGroceryBudget + monthlySavings;
  const disposableSurplus = netMonthly - totalEssentials;

  // Credit vs Cash calculation (1 year paying minimum)
  const creditTotalCost1Year = loanPrincipal * (1 + (loanInterestRate / 100) * 1.2);

  const exportBudgetPdf = () => {
    const doc = new jsPDF();
    doc.setFillColor(11, 15, 25);
    doc.rect(0, 0, 210, 297, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(245, 158, 11);
    doc.text("A PLACE WHERE THERE'S HOPE", 14, 20);

    doc.setFontSize(13);
    doc.setTextColor(255, 255, 255);
    doc.text("Sam & Annita's Real-Life Survival & Savings Plan", 14, 28);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(148, 163, 184);
    doc.text("Core Rule: 'When you got money and need something, act like you're broke so you can save.'", 14, 34);

    doc.setDrawColor(245, 158, 11);
    doc.line(14, 40, 196, 40);

    let y = 50;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(56, 189, 248);
    doc.text("1. Monthly Income Breakdown", 14, y);
    y += 7;

    doc.setFont("helvetica", "normal");
    doc.setTextColor(255, 255, 255);
    doc.text(`Hourly Wage: $${hourlyWage.toFixed(2)}/hr  •  Weekly Hours: ${weeklyHours} hrs/wk`, 14, y);
    y += 6;
    doc.text(`Gross Monthly Income: $${grossMonthly.toFixed(2)}`, 14, y);
    y += 6;
    doc.text(`Estimated Net Take-Home (after ~16% FICA/Taxes): $${netMonthly.toFixed(2)}`, 14, y);
    y += 12;

    doc.setFont("helvetica", "bold");
    doc.setTextColor(56, 189, 248);
    doc.text("2. Sam & Annita's Essential Budget Categories", 14, y);
    y += 7;

    doc.setFont("helvetica", "normal");
    doc.setTextColor(255, 255, 255);
    doc.text(`Rent & Shelter Share: $${monthlyRentShare.toFixed(2)}`, 14, y);
    y += 6;
    doc.text(`Groceries & Wholesome Market: $${monthlyGroceryBudget.toFixed(2)}`, 14, y);
    y += 6;
    doc.text(`'Act Like You're Broke' Savings Reserve: $${monthlySavings.toFixed(2)}/month ($${(monthlySavings * 12).toFixed(2)}/year)`, 14, y);
    y += 6;
    doc.text(`Remaining Flexible Buffer: $${disposableSurplus.toFixed(2)}`, 14, y);
    y += 12;

    doc.setFont("helvetica", "bold");
    doc.setTextColor(251, 191, 36);
    doc.text("3. Sam & Annita's Life Directives", 14, y);
    y += 7;

    doc.setFont("helvetica", "normal");
    doc.setTextColor(226, 232, 240);
    const rules = [
      "• Buy wholesome staples (rice, beans, produce) before luxury snacks.",
      "• Always put your bill money aside before stepping out.",
      "• Never sign payday loan contracts or borrow at 30% interest.",
      "• Keep your hands clean, your posture dignified, and hold your head high."
    ];
    rules.forEach((r) => {
      doc.text(r, 14, y);
      y += 6;
    });

    doc.save("Sam_And_Annitas_Real_Life_Budget_Plan.pdf");
  };

  // ==========================================
  // 6. PHONICS & READING COMPANION STATE
  // ==========================================
  const [selectedStory, setSelectedStory] = useState<PhonicsStory>(PHONICS_STORIES[0]);
  const [activeParagraphIndex, setActiveParagraphIndex] = useState<number>(0);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [isReadingStory, setIsReadingStory] = useState(false);
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [speechRecognitionSupported, setSpeechRecognitionSupported] = useState(true);
  const [recognizedWords, setRecognizedWords] = useState<string[]>([]);
  const [speechFeedback, setSpeechFeedback] = useState<string | null>(null);
  const [storyQuizAnswers, setStoryQuizAnswers] = useState<Record<number, number>>({});
  const [selectedTargetWord, setSelectedTargetWord] = useState<any>(null);

  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition if available
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechRecognitionSupported(false);
    } else {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event: any) => {
        let currentTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript.toLowerCase() + " ";
        }
        const words = currentTranscript
          .trim()
          .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "")
          .split(/\s+/);
        setRecognizedWords(words);

        // Check if target words were pronounced
        const targets = selectedStory.targetWords.map((w) => w.word.toLowerCase());
        const found = targets.filter((t) => words.includes(t));
        if (found.length > 0) {
          setSpeechFeedback(`Great pronunciation! You correctly read: "${found.join(", ")}"!`);
        }
      };

      recognition.onerror = () => {
        setIsVoiceListening(false);
      };

      recognition.onend = () => {
        setIsVoiceListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, [selectedStory]);

  const toggleVoiceListening = () => {
    if (!recognitionRef.current) return;
    if (isVoiceListening) {
      recognitionRef.current.stop();
      setIsVoiceListening(false);
      setSpeechFeedback(null);
    } else {
      setRecognizedWords([]);
      setSpeechFeedback("Listening... Read the highlighted paragraph out loud!");
      try {
        recognitionRef.current.start();
        setIsVoiceListening(true);
      } catch {
        setIsVoiceListening(false);
      }
    }
  };

  const speakText = (text: string, rate = 0.9) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const readParagraphAloud = (text: string, pIndex: number) => {
    if (!window.speechSynthesis) return;
    if (isReadingStory && activeParagraphIndex === pIndex) {
      window.speechSynthesis.cancel();
      setIsReadingStory(false);
      setActiveWordIndex(null);
      return;
    }

    window.speechSynthesis.cancel();
    const words = text.split(" ");
    let currentIdx = 0;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.88;
    utterance.onboundary = (e) => {
      if (e.name === "word") {
        setActiveWordIndex(currentIdx);
        currentIdx++;
      }
    };
    utterance.onend = () => {
      setIsReadingStory(false);
      setActiveWordIndex(null);
    };
    utterance.onerror = () => {
      setIsReadingStory(false);
      setActiveWordIndex(null);
    };

    setActiveParagraphIndex(pIndex);
    setIsReadingStory(true);
    window.speechSynthesis.speak(utterance);
  };

  // ==========================================
  // 7. STATE AGENCIES STATE
  // ==========================================
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>("all");
  const [agencySearch, setAgencySearch] = useState("");

  const filteredAgencies = STATE_AGENCIES_DIRECTORY.filter((agency) => {
    const matchesState = selectedStateFilter === "all" || agency.state === selectedStateFilter;
    const matchesSearch =
      agency.name.toLowerCase().includes(agencySearch.toLowerCase()) ||
      agency.focusArea.toLowerCase().includes(agencySearch.toLowerCase()) ||
      agency.description.toLowerCase().includes(agencySearch.toLowerCase());
    return matchesState && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Flagship Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-serif font-black tracking-widest text-[10px] uppercase text-amber-300 bg-amber-950/80 px-2.5 py-1 rounded-lg border border-amber-800/80">
                A Place Where There's Hope
              </span>
              <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-800/80">
                Official Educational & Reference Library
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              Syllabus, Encyclopedia, Math Charts & Phonics Station
            </h1>
            <p className="text-sm text-slate-300 max-w-3xl mt-1.5 leading-relaxed font-light">
              Equipping young people with essential life skills, reading mastery, financial independence, and moral discernment.
              Built-in interactive reading companion, financial calculator, and peaceful relaxation audio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setActiveSection("syllabus");
                openEditorForNewWeek();
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              + Insert / Update Syllabus Live
            </button>
            <button
              onClick={exportSyllabusPdf}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 text-xs font-semibold shadow-md transition-all"
            >
              <Download className="w-4 h-4 text-amber-400" />
              Download Master Syllabus PDF
            </button>
            <button
              onClick={() => setActiveSection("audio_sanctuary")}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600/30 text-indigo-300 hover:bg-indigo-600/40 border border-indigo-500/40 text-xs font-semibold shadow-md transition-all"
            >
              <Headphones className="w-4 h-4 text-indigo-400" />
              Quiet Soul Audio Player
            </button>
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pt-6 mt-4 border-t border-slate-800/80 scrollbar-none">
          <button
            onClick={() => setActiveSection("syllabus")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSection === "syllabus"
                ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                : "bg-slate-950/50 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            1. Master Syllabus ({syllabusWeeks.length}-Week Live)
          </button>

          <button
            onClick={() => setActiveSection("encyclopedia")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSection === "encyclopedia"
                ? "bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20"
                : "bg-slate-950/50 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            2. Interactive Encyclopedia
          </button>

          <button
            onClick={() => setActiveSection("almanac")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSection === "almanac"
                ? "bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20"
                : "bg-slate-950/50 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            3. World & Parks Almanac
          </button>

          <button
            onClick={() => setActiveSection("math_chart")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSection === "math_chart"
                ? "bg-indigo-500 text-slate-950 font-bold shadow-md shadow-indigo-500/20"
                : "bg-slate-950/50 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            4. World Math Charts & Practice
          </button>

          <button
            onClick={() => setActiveSection("financial_calc")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSection === "financial_calc"
                ? "bg-yellow-500 text-slate-950 font-bold shadow-md shadow-yellow-500/20"
                : "bg-slate-950/50 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            5. Sam & Annita's Financial Station
          </button>

          <button
            onClick={() => setActiveSection("phonics")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSection === "phonics"
                ? "bg-rose-500 text-white font-bold shadow-md shadow-rose-500/20"
                : "bg-slate-950/50 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            6. Phonics & Reading Companion
          </button>

          <button
            onClick={() => setActiveSection("state_agencies")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSection === "state_agencies"
                ? "bg-purple-500 text-white font-bold shadow-md shadow-purple-500/20"
                : "bg-slate-950/50 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            7. State Agencies & Learning Activities
          </button>

          <button
            onClick={() => setActiveSection("audio_sanctuary")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSection === "audio_sanctuary"
                ? "bg-teal-500 text-slate-950 font-bold shadow-md shadow-teal-500/20"
                : "bg-slate-950/50 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            8. Relaxation & Sleep Audio
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* SECTION 1: MASTER SYLLABUS (WITH LIVE POST-PUBLISH EDITOR)   */}
      {/* ============================================================ */}
      {activeSection === "syllabus" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Live Syllabus Control Bar */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-slate-900 to-amber-950/30 border border-emerald-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-bold">
                  Live Editable Curriculum • Updates Anytime After Publishing
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Insert new syllabus weeks, paste your custom syllabus text, or edit any module below—changes publish immediately.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={openEditorForNewWeek}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition shadow-md cursor-pointer"
              >
                + Add / Insert New Syllabus Week
              </button>
              <button
                onClick={() => {
                  setEditorMode("paste_raw");
                  setIsSyllabusEditorOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 font-semibold text-xs transition cursor-pointer"
              >
                📋 Quick-Paste Full Syllabus Text
              </button>
              <button
                onClick={() => openEditorForCurrentWeek(selectedWeek)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition cursor-pointer"
              >
                ✏️ Edit Week {selectedWeek.week}
              </button>
            </div>
          </div>

          {syllabusSaveBanner && (
            <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{syllabusSaveBanner}</span>
              </div>
              <button onClick={() => setSyllabusSaveBanner(null)} className="text-emerald-300 hover:text-white text-[11px]">
                Dismiss
              </button>
            </div>
          )}

          {/* Live Syllabus Insert / Edit Drawer */}
          <AnimatePresence>
            {isSyllabusEditorOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-slate-900 border-2 border-emerald-500/50 rounded-2xl p-6 space-y-4 shadow-2xl overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                      Executive Director Live Syllabus Publisher • Multi-State Compliant
                    </span>
                    <h4 className="text-base font-bold text-white">
                      {editorMode === "paste_raw"
                        ? "Quick-Paste Syllabus Text to Insert Module"
                        : editorMode === "edit_current"
                        ? `Editing Week ${selectedWeek.week}: ${selectedWeek.title}`
                        : `Insert New Syllabus Module (Week ${syllabusWeeks.length + 1})`}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditorMode("add_new")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        editorMode === "add_new" ? "bg-emerald-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      Structured Form
                    </button>
                    <button
                      onClick={() => setEditorMode("paste_raw")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        editorMode === "paste_raw" ? "bg-amber-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      Paste Raw Text
                    </button>
                    <button
                      onClick={() => setIsSyllabusEditorOpen(false)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                {editorMode === "paste_raw" ? (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-300">
                      Paste your syllabus lesson or outline below (first line becomes the Week Title, following lines become the Core Learning Objectives):
                    </p>
                    <textarea
                      rows={6}
                      value={rawPasteSyllabus}
                      onChange={(e) => setRawPasteSyllabus(e.target.value)}
                      placeholder={"Example:\nTeen Talk & Voices: Overcoming Street Pressure & Building Plan B\nLearn how to keep a job and a side hustle.\nPractice speaking with respect and clear expression.\nBuild an emergency savings fund."}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-xs text-white focus:border-emerald-400 outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={handleSaveSyllabusModule}
                        className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg cursor-pointer"
                      >
                        Insert & Publish Syllabus Module Now
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">Module / Week Title *</label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="e.g., Teen Talk & Voices: Real-Life Plan B & Hustle"
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-400 outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Core Theme</label>
                        <input
                          type="text"
                          value={editTheme}
                          onChange={(e) => setEditTheme(e.target.value)}
                          placeholder="Teen Talk, Expressions & Voices"
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Target Ages</label>
                        <input
                          type="text"
                          value={editTargetAges}
                          onChange={(e) => setEditTargetAges(e.target.value)}
                          placeholder="Ages 10 - 24"
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-400 outline-none"
                        />
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">
                        Core Learning Objectives (One per line)
                      </label>
                      <textarea
                        rows={3}
                        value={editObjectivesText}
                        onChange={(e) => setEditObjectivesText(e.target.value)}
                        placeholder={"Get a job and always keep a hustle on the side.\nKeep your Plan B and save your money.\nSpeak with self-respect in Teen Talk & Voices circles."}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:border-emerald-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">
                        Key Vocabulary Words (Comma-separated)
                      </label>
                      <input
                        type="text"
                        value={editVocabText}
                        onChange={(e) => setEditVocabText(e.target.value)}
                        placeholder="Accountability, Expression, Plan B, Resilience"
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">Unbreakable Life Lesson</label>
                      <input
                        type="text"
                        value={editLifeLesson}
                        onChange={(e) => setEditLifeLesson(e.target.value)}
                        placeholder="Always keep your Plan B and save your money."
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">Hands-On Practical Activity</label>
                      <input
                        type="text"
                        value={editPracticalActivity}
                        onChange={(e) => setEditPracticalActivity(e.target.value)}
                        placeholder="Roleplay & Teen Talk group expression workshop"
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">Executive Director Note</label>
                      <input
                        type="text"
                        value={editDirectorNote}
                        onChange={(e) => setEditDirectorNote(e.target.value)}
                        placeholder="Sam & Annita taught me to always have a backup plan."
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-400 outline-none"
                      />
                    </div>
                    <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                      <button
                        onClick={handleSaveSyllabusModule}
                        className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg cursor-pointer"
                      >
                        Save & Publish Syllabus Live
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Syllabus Week List */}
            <div className="lg:col-span-5 space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
              {syllabusWeeks.map((w) => {
                const isSelected = selectedWeek.week === w.week;
                return (
                  <button
                    key={w.week}
                    onClick={() => setSelectedWeek(w)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      isSelected
                        ? "bg-amber-500/10 border-amber-500/80 shadow-md ring-1 ring-amber-500/40"
                        : "bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">
                        Week {w.week}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {w.targetAges}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-1.5 leading-snug">
                      {w.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                      Theme: {w.theme}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Column: Selected Week Detail Card */}
            <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                    Syllabus Module • Week {selectedWeek.week}
                  </span>
                  <h3 className="text-xl font-bold text-white mt-1">
                    {selectedWeek.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Target Cohort: <span className="text-amber-300 font-semibold">{selectedWeek.targetAges}</span> • Core Theme: {selectedWeek.theme}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => openEditorForCurrentWeek(selectedWeek)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-semibold transition cursor-pointer"
                  >
                    ✏️ Edit Week
                  </button>
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Core Objectives */}
              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Core Learning Objectives
                </h4>
                <ul className="space-y-2">
                  {selectedWeek.coreObjectives.map((obj, i) => (
                    <li key={i} className="text-xs text-slate-200 flex items-start gap-2 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Vocabulary Words */}
              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Key Vocabulary Words for Week {selectedWeek.week}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedWeek.vocabularyWords.map((v, i) => (
                    <span
                      key={i}
                      onClick={() => speakText(v)}
                      className="px-3 py-1 rounded-lg bg-indigo-950/60 text-indigo-300 border border-indigo-800/60 text-xs font-semibold cursor-pointer hover:bg-indigo-900/80 flex items-center gap-1.5 transition-colors"
                      title="Click to hear pronunciation"
                    >
                      <Volume2 className="w-3 h-3 text-indigo-400" />
                      {v}
                    </span>
                  ))}
                </div>
              </div>

              {/* Life Lesson Callout */}
              <div className="bg-amber-950/30 border border-amber-800/50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
                  <Sparkles className="w-4 h-4" />
                  Unbreakable Life Lesson
                </div>
                <p className="text-sm font-serif italic text-amber-100">
                  "{selectedWeek.lifeLesson}"
                </p>
              </div>

              {/* Practical Activity & Director Note */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase block mb-1">
                    Hands-On Practical Activity
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {selectedWeek.practicalActivity}
                  </p>
                </div>
                <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase block mb-1">
                    Executive Director Note
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed italic">
                    "{selectedWeek.directorNote}"
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ============================================================ */}
      {/* SECTION 2: INTERACTIVE ENCYCLOPEDIA                           */}
      {/* ============================================================ */}
      {activeSection === "encyclopedia" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search articles, keywords, or topics..."
                value={encyclopediaSearch}
                onChange={(e) => setEncyclopediaSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-xs text-white pl-9 pr-4 py-2.5 rounded-xl focus:border-cyan-400 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              <button
                onClick={() => setEncyclopediaCategory("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  encyclopediaCategory === "all" ? "bg-cyan-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setEncyclopediaCategory("science_nature")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  encyclopediaCategory === "science_nature" ? "bg-cyan-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                Biology & Hygiene
              </button>
              <button
                onClick={() => setEncyclopediaCategory("history_civics")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  encyclopediaCategory === "history_civics" ? "bg-cyan-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                History & Civics
              </button>
              <button
                onClick={() => setEncyclopediaCategory("language_speech")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  encyclopediaCategory === "language_speech" ? "bg-cyan-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                Language & Power
              </button>
              <button
                onClick={() => setEncyclopediaCategory("special_needs")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  encyclopediaCategory === "special_needs" ? "bg-cyan-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                ADHD & Special Needs
              </button>
            </div>
          </div>

          {/* Grid Layout: Articles Sidebar & Full Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
              {filteredArticles.map((art) => {
                const isSelected = selectedArticle.id === art.id;
                return (
                  <button
                    key={art.id}
                    onClick={() => {
                      setSelectedArticle(art);
                      if (isReadingArticle) {
                        window.speechSynthesis.cancel();
                        setIsReadingArticle(false);
                      }
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      isSelected
                        ? "bg-cyan-500/10 border-cyan-500/80 shadow-md ring-1 ring-cyan-500/40"
                        : "bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/60">
                        {art.category.replace("_", " ")}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {art.readingTime}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-1.5 leading-snug">
                      {art.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {art.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Article Detail View */}
            <div className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                    Encyclopedia Entry • {selectedArticle.readingTime}
                  </span>
                  <h2 className="text-xl font-bold text-white mt-1">
                    {selectedArticle.title}
                  </h2>
                </div>

                <button
                  onClick={() => readArticleAloud(selectedArticle)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                    isReadingArticle
                      ? "bg-red-500/20 text-red-300 border border-red-500/40 animate-pulse"
                      : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30"
                  }`}
                >
                  {isReadingArticle ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isReadingArticle ? "Pause Narration" : "Read Aloud"}</span>
                </button>
              </div>

              {/* Summary Callout */}
              <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800 text-xs text-slate-300 italic leading-relaxed">
                "{selectedArticle.summary}"
              </div>

              {/* Main Article Paragraphs */}
              <div className="space-y-4">
                {selectedArticle.content.map((p, idx) => (
                  <p key={idx} className="text-xs md:text-sm text-slate-200 leading-relaxed font-light">
                    {p}
                  </p>
                ))}
              </div>

              {/* Key Terms Glossary */}
              <div className="pt-4 border-t border-slate-800">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Key Scientific & Civic Terms
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedArticle.keyTerms.map((term, i) => (
                    <div key={i} className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                      <span className="text-xs font-bold text-cyan-300 block mb-0.5">
                        {term.term}
                      </span>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {term.definition}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Life Takeaway */}
              <div className="bg-gradient-to-r from-amber-500/10 to-transparent p-4 rounded-xl border-l-4 border-amber-400">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  Life & Survival Application
                </span>
                <p className="text-xs text-amber-100 font-medium leading-relaxed">
                  {selectedArticle.lifeTakeaway}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ============================================================ */}
      {/* SECTION 3: WORLD & PARKS ALMANAC                             */}
      {/* ============================================================ */}
      {activeSection === "almanac" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="flex flex-wrap items-center gap-2 bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <button
              onClick={() => setAlmanacCategory("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                almanacCategory === "all" ? "bg-emerald-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              All Records
            </button>
            <button
              onClick={() => setAlmanacCategory("park_nutrition")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                almanacCategory === "park_nutrition" ? "bg-emerald-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              Parks Free Lunch Program
            </button>
            <button
              onClick={() => setAlmanacCategory("emergency_disaster")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                almanacCategory === "emergency_disaster" ? "bg-emerald-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              Gym Disaster Sanctuaries
            </button>
            <button
              onClick={() => setAlmanacCategory("geography_states")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                almanacCategory === "geography_states" ? "bg-emerald-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              California & Mississippi Profiles
            </button>
            <button
              onClick={() => setAlmanacCategory("youth_organizations")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                almanacCategory === "youth_organizations" ? "bg-emerald-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              Scouts & 4-H History
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredAlmanac.map((item, idx) => (
              <div key={idx} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="pb-3 border-b border-slate-800 flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
                      {item.category.replace("_", " ")}
                    </span>
                    <h3 className="text-base font-bold text-white mt-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400">{item.subtitle}</p>
                  </div>
                  <Calendar className="w-5 h-5 text-emerald-400 shrink-0 mt-1" />
                </div>

                {/* Highlights List */}
                <ul className="space-y-2">
                  {item.highlights.map((h, i) => (
                    <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                {/* Data Points Grid */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80">
                  {item.dataPoints.map((dp, i) => (
                    <div key={i} className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {dp.label}
                      </span>
                      <span className="text-xs font-bold text-white mt-0.5 block">
                        {dp.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ============================================================ */}
      {/* SECTION 4: WORLD MATH CHARTS & PRACTICE                       */}
      {/* ============================================================ */}
      {activeSection === "math_chart" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Sub Navigation */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <button
              onClick={() => setMathTab("multiplication")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                mathTab === "multiplication" ? "bg-indigo-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              Multiplication Table (1 - {multiplicationRange})
            </button>
            <button
              onClick={() => setMathTab("division")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                mathTab === "division" ? "bg-indigo-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              Division Chart & Quotients
            </button>
            <button
              onClick={() => setMathTab("addition")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                mathTab === "addition" ? "bg-indigo-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              Addition & Mental Math
            </button>
            <button
              onClick={() => setMathTab("subtraction")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                mathTab === "subtraction" ? "bg-indigo-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              Subtraction Chart
            </button>
            <button
              onClick={() => setMathTab("change_register")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                mathTab === "change_register" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              Making Change Register
            </button>
            <button
              onClick={() => setMathTab("practice")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                mathTab === "practice" ? "bg-emerald-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              ⚡ Interactive Math Quiz
            </button>
          </div>

          {/* 4A. MULTIPLICATION TABLE */}
          {mathTab === "multiplication" && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white">
                    Interactive World Multiplication Table
                  </h3>
                  <p className="text-xs text-slate-400">
                    Hover over any cell to see factors, product, and visual grid representation.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Range:</span>
                  <button
                    onClick={() => setMultiplicationRange(12)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold ${
                      multiplicationRange === 12 ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    1 - 12
                  </button>
                  <button
                    onClick={() => setMultiplicationRange(15)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold ${
                      multiplicationRange === 15 ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    1 - 15
                  </button>
                </div>
              </div>

              {/* Dynamic Table */}
              <div className="overflow-x-auto pb-2">
                <table className="border-collapse mx-auto text-center font-mono text-xs">
                  <thead>
                    <tr>
                      <th className="p-2 bg-slate-950 text-indigo-400 border border-slate-800 font-bold">×</th>
                      {Array.from({ length: multiplicationRange }, (_, i) => i + 1).map((col) => (
                        <th
                          key={col}
                          className={`p-2 border border-slate-800 font-bold transition-colors ${
                            hoveredCell?.col === col ? "bg-indigo-600 text-white" : "bg-slate-950/80 text-indigo-300"
                          }`}
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: multiplicationRange }, (_, r) => r + 1).map((row) => (
                      <tr key={row}>
                        <th
                          className={`p-2 border border-slate-800 font-bold transition-colors ${
                            hoveredCell?.row === row ? "bg-indigo-600 text-white" : "bg-slate-950/80 text-indigo-300"
                          }`}
                        >
                          {row}
                        </th>
                        {Array.from({ length: multiplicationRange }, (_, c) => c + 1).map((col) => {
                          const val = row * col;
                          const isHovered = hoveredCell?.row === row && hoveredCell?.col === col;
                          const isInPath = hoveredCell && (hoveredCell.row === row || hoveredCell.col === col);
                          const isDiagonal = row === col;
                          return (
                            <td
                              key={col}
                              onMouseEnter={() => setHoveredCell({ row, col, val })}
                              onClick={() => speakText(`${row} times ${col} equals ${val}`)}
                              className={`p-2 border border-slate-800/80 cursor-pointer transition-all ${
                                isHovered
                                  ? "bg-amber-400 text-slate-950 font-black scale-110 shadow-lg z-10"
                                  : isInPath
                                  ? "bg-indigo-950/60 text-indigo-200"
                                  : isDiagonal
                                  ? "bg-slate-800/60 text-amber-300 font-bold"
                                  : "hover:bg-slate-800 text-slate-200"
                              }`}
                            >
                              {val}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Detail readout card */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                {hoveredCell ? (
                  <div className="flex items-center gap-4">
                    <span className="text-xl font-mono font-bold text-amber-400">
                      {hoveredCell.row} × {hoveredCell.col} = {hoveredCell.val}
                    </span>
                    <span className="text-xs text-slate-400">
                      (Explanation: {hoveredCell.row} groups of {hoveredCell.col}, or {hoveredCell.col} added {hoveredCell.row} times)
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">
                    Hover over or click any cell to hear pronunciation and breakdown.
                  </span>
                )}
                {hoveredCell && (
                  <button
                    onClick={() => speakText(`${hoveredCell.row} times ${hoveredCell.col} equals ${hoveredCell.val}`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 rounded-lg text-xs"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Pronounce
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 4B. DIVISION CHART */}
          {mathTab === "division" && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="pb-3 border-b border-slate-800">
                <h3 className="text-base font-bold text-white">
                  Division & Quotient Reference Table
                </h3>
                <p className="text-xs text-slate-400">
                  Division is splitting a whole into equal portions. Essential for splitting rent, groceries, and hourly pay.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {[2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((divisor) => (
                  <div key={divisor} className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                    <span className="text-xs font-bold font-mono text-cyan-400 block mb-2 pb-1 border-b border-slate-800">
                      Dividing by {divisor}
                    </span>
                    <div className="space-y-1 text-xs font-mono text-slate-300">
                      {Array.from({ length: 6 }, (_, i) => (i + 1) * divisor).map((dividend) => (
                        <div
                          key={dividend}
                          onClick={() => speakText(`${dividend} divided by ${divisor} equals ${dividend / divisor}`)}
                          className="flex justify-between p-1 rounded hover:bg-slate-800 cursor-pointer"
                        >
                          <span>{dividend} ÷ {divisor}</span>
                          <span className="font-bold text-white">= {dividend / divisor}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4C. ADDITION TABLE */}
          {mathTab === "addition" && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="pb-3 border-b border-slate-800">
                <h3 className="text-base font-bold text-white">
                  Addition Grid & Tens-Complement Mental Math
                </h3>
                <p className="text-xs text-slate-400">
                  Master the ten-bonds: 9+1, 8+2, 7+3, 6+4, 5+5 to calculate receipts instantly in your head.
                </p>
              </div>

              <div className="overflow-x-auto pb-2">
                <table className="border-collapse mx-auto text-center font-mono text-xs">
                  <thead>
                    <tr>
                      <th className="p-2 bg-slate-950 text-emerald-400 border border-slate-800 font-bold">+</th>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((col) => (
                        <th key={col} className="p-2 border border-slate-800 bg-slate-950 text-emerald-300 font-bold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 12 }, (_, r) => r + 1).map((row) => (
                      <tr key={row}>
                        <th className="p-2 border border-slate-800 bg-slate-950 text-emerald-300 font-bold">{row}</th>
                        {Array.from({ length: 12 }, (_, c) => c + 1).map((col) => {
                          const sum = row + col;
                          const isTen = sum === 10;
                          return (
                            <td
                              key={col}
                              onClick={() => speakText(`${row} plus ${col} equals ${sum}`)}
                              className={`p-2 border border-slate-800 cursor-pointer hover:bg-slate-800 ${
                                isTen ? "bg-emerald-950/80 text-emerald-300 font-bold border-emerald-600" : "text-slate-300"
                              }`}
                            >
                              {sum}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4D. SUBTRACTION TABLE */}
          {mathTab === "subtraction" && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="pb-3 border-b border-slate-800">
                <h3 className="text-base font-bold text-white">
                  Subtraction Difference Table
                </h3>
                <p className="text-xs text-slate-400">
                  Subtraction is finding what remains. Crucial for understanding how much you have left after paying bills.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[10, 15, 20, 50].map((base) => (
                  <div key={base} className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                    <span className="text-xs font-bold font-mono text-purple-400 block mb-2 pb-1 border-b border-slate-800">
                      Starting with ${base}.00
                    </span>
                    <div className="space-y-1 text-xs font-mono text-slate-300">
                      {[1, 2, 3, 5, 7, 9].map((deduct) => (
                        <div
                          key={deduct}
                          onClick={() => speakText(`${base} minus ${deduct} equals ${base - deduct}`)}
                          className="flex justify-between p-1 rounded hover:bg-slate-800 cursor-pointer"
                        >
                          <span>{base} - {deduct}</span>
                          <span className="font-bold text-white">= {base - deduct}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4E. MAKING CHANGE REGISTER PRACTICE */}
          {mathTab === "change_register" && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
              <div className="pb-3 border-b border-slate-800 flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">
                    Making Change Cash Register Challenge
                  </h3>
                  <p className="text-xs text-slate-400">
                    Practice counting back real money bills and coins so no register or clerk can ever shortchange you.
                  </p>
                </div>
                <button
                  onClick={resetRegisterProblem}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  New Receipt
                </button>
              </div>

              {/* Scenario Display */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">
                    Cash Transaction Receipt
                  </span>
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Item Total:</span>
                    <span className="font-mono font-bold text-white">${itemTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Customer Paid With:</span>
                    <span className="font-mono font-bold text-emerald-400">${registerBill.toFixed(2)} Bill</span>
                  </div>
                  <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-bold text-white">
                    <span>Exact Change Due:</span>
                    <span className="text-amber-400 font-mono">${(registerBill - itemTotal).toFixed(2)}</span>
                  </div>
                </div>

                <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block">
                    Your Selected Drawer Change:
                  </span>
                  <div className="text-2xl font-mono font-bold text-cyan-300">
                    ${calculateUserChangeTotal().toFixed(2)}
                  </div>
                  <button
                    onClick={checkRegisterChange}
                    className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold rounded-xl text-xs shadow-md mt-2"
                  >
                    Hand Change to Customer
                  </button>
                </div>
              </div>

              {/* Coin & Bill Buttons */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
                <button
                  onClick={() => setUserChangePence((p) => ({ ...p, fives: p.fives + 1 }))}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center hover:border-amber-400"
                >
                  <span className="text-xs font-mono font-bold text-emerald-400 block">$5 Bill</span>
                  <span className="text-[11px] text-slate-400">Qty: {userChangePence.fives}</span>
                </button>
                <button
                  onClick={() => setUserChangePence((p) => ({ ...p, ones: p.ones + 1 }))}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center hover:border-amber-400"
                >
                  <span className="text-xs font-mono font-bold text-emerald-400 block">$1 Bill</span>
                  <span className="text-[11px] text-slate-400">Qty: {userChangePence.ones}</span>
                </button>
                <button
                  onClick={() => setUserChangePence((p) => ({ ...p, quarters: p.quarters + 1 }))}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center hover:border-amber-400"
                >
                  <span className="text-xs font-mono font-bold text-slate-200 block">25¢ Quarter</span>
                  <span className="text-[11px] text-slate-400">Qty: {userChangePence.quarters}</span>
                </button>
                <button
                  onClick={() => setUserChangePence((p) => ({ ...p, dimes: p.dimes + 1 }))}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center hover:border-amber-400"
                >
                  <span className="text-xs font-mono font-bold text-slate-200 block">10¢ Dime</span>
                  <span className="text-[11px] text-slate-400">Qty: {userChangePence.dimes}</span>
                </button>
                <button
                  onClick={() => setUserChangePence((p) => ({ ...p, nickels: p.nickels + 1 }))}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center hover:border-amber-400"
                >
                  <span className="text-xs font-mono font-bold text-slate-200 block">5¢ Nickel</span>
                  <span className="text-[11px] text-slate-400">Qty: {userChangePence.nickels}</span>
                </button>
                <button
                  onClick={() => setUserChangePence((p) => ({ ...p, pennies: p.pennies + 1 }))}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center hover:border-amber-400"
                >
                  <span className="text-xs font-mono font-bold text-amber-500 block">1¢ Penny</span>
                  <span className="text-[11px] text-slate-400">Qty: {userChangePence.pennies}</span>
                </button>
              </div>

              {registerResult && (
                <div className="p-3.5 rounded-xl bg-indigo-950/60 border border-indigo-800/80 text-xs text-indigo-200">
                  {registerResult}
                </div>
              )}
            </div>
          )}

          {/* 4F. INTERACTIVE MATH QUIZ DRILL */}
          {mathTab === "practice" && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 max-w-xl mx-auto text-center">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-mono text-emerald-400 font-bold uppercase">
                  Fast Math Drill
                </span>
                <span className="text-xs font-mono font-bold text-white bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                  Score: {quizScore} / {quizTotal}
                </span>
              </div>

              <div className="py-6">
                <span className="text-4xl sm:text-5xl font-mono font-black text-amber-300 tracking-wider">
                  {currentQuizProblem.num1} {currentQuizProblem.op} {currentQuizProblem.num2} = ?
                </span>
              </div>

              {/* 4 Choices */}
              <div className="grid grid-cols-2 gap-3">
                {currentQuizProblem.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuizAnswer(opt)}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-lg font-mono font-bold text-white hover:border-amber-400 hover:bg-slate-800 transition-all shadow-md"
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {quizFeedback && (
                <div className="text-xs font-bold text-emerald-400 animate-bounce">
                  {quizFeedback}
                </div>
              )}

              <div className="flex justify-center gap-2 pt-2">
                <button
                  onClick={() => generateNewProblem("×")}
                  className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded text-xs"
                >
                  Practice ×
                </button>
                <button
                  onClick={() => generateNewProblem("÷")}
                  className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded text-xs"
                >
                  Practice ÷
                </button>
                <button
                  onClick={() => generateNewProblem("+")}
                  className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded text-xs"
                >
                  Practice +
                </button>
                <button
                  onClick={() => generateNewProblem("-")}
                  className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded text-xs"
                >
                  Practice -
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* ============================================================ */}
      {/* SECTION 5: FINANCIAL CALCULATOR ("ANITA'S MONEY STATION")     */}
      {/* ============================================================ */}
      {activeSection === "financial_calc" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-gradient-to-r from-amber-500/10 via-slate-900 to-slate-900 border border-amber-500/30 rounded-2xl p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">
                  Dedicated in Lifelong Honor to Sam & Annita
                </span>
                <h2 className="text-xl font-bold text-white mt-1">
                  Sam & Annita's Real-Life Survival & Independence Financial Calculator
                </h2>
                <p className="text-xs text-slate-300 mt-1 max-w-2xl font-light">
                  "When you got money and you need something, you act like you're broke so you can save that money.
                  Pay this bill, buy this food, put the rest away."
                </p>
              </div>
              <button
                onClick={exportBudgetPdf}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-md shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Export Budget PDF
              </button>
            </div>

            {/* Inputs & Calculation Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6">
              {/* Inputs Column */}
              <div className="lg:col-span-6 space-y-4">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  1. Earnings & Income Sliders
                </h4>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Hourly Wage:</span>
                    <span className="font-mono font-bold text-amber-400">${hourlyWage.toFixed(2)}/hour</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="35"
                    step="0.5"
                    value={hourlyWage}
                    onChange={(e) => setHourlyWage(parseFloat(e.target.value))}
                    className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />

                  <div className="flex justify-between text-xs pt-2">
                    <span className="text-slate-400">Weekly Hours:</span>
                    <span className="font-mono font-bold text-amber-400">{weeklyHours} hours/week</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="45"
                    step="1"
                    value={weeklyHours}
                    onChange={(e) => setWeeklyHours(parseInt(e.target.value))}
                    className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider pt-2">
                  2. Essential Outflows (Annita's Market & Bills)
                </h4>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Rent / Couch / Room Share:</span>
                    <span className="font-mono font-bold text-white">${monthlyRentShare}/month</span>
                  </div>
                  <input
                    type="range"
                    min="200"
                    max="1200"
                    step="25"
                    value={monthlyRentShare}
                    onChange={(e) => setMonthlyRentShare(parseInt(e.target.value))}
                    className="w-full accent-indigo-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />

                  <div className="flex justify-between text-xs pt-2">
                    <span className="text-slate-400">Grocery Market Budget:</span>
                    <span className="font-mono font-bold text-white">${monthlyGroceryBudget}/month</span>
                  </div>
                  <input
                    type="range"
                    min="150"
                    max="600"
                    step="10"
                    value={monthlyGroceryBudget}
                    onChange={(e) => setMonthlyGroceryBudget(parseInt(e.target.value))}
                    className="w-full accent-emerald-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />

                  <div className="flex justify-between text-xs pt-2">
                    <span className="text-slate-400">'Act Like You're Broke' Weekly Savings:</span>
                    <span className="font-mono font-bold text-amber-400">${weeklySavingsCommitment}/week</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="150"
                    step="5"
                    value={weeklySavingsCommitment}
                    onChange={(e) => setWeeklySavingsCommitment(parseInt(e.target.value))}
                    className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Results & Annita's Breakdown Column */}
              <div className="lg:col-span-6 space-y-4">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Monthly Financial Health Summary
                </h4>

                <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Gross Monthly Earnings:</span>
                    <span className="font-mono text-slate-300">${grossMonthly.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Estimated FICA / Taxes (~16%):</span>
                    <span className="font-mono text-red-400">-${(grossMonthly * estimatedTaxRate).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800">
                    <span>Net Take-Home Pay:</span>
                    <span className="font-mono text-emerald-400">${netMonthly.toFixed(2)}</span>
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-slate-800/80 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span>Shelter Share:</span>
                      <span className="font-mono">${monthlyRentShare.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Market & Staples:</span>
                      <span className="font-mono">${monthlyGroceryBudget.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-amber-300 font-semibold">
                      <span>Emergency Cushion Savings:</span>
                      <span className="font-mono">+${monthlySavings.toFixed(2)}/mo</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-800/60 flex items-center justify-between text-xs">
                    <span className="text-emerald-300 font-bold">1-Year Savings Accumulation:</span>
                    <span className="font-mono font-black text-emerald-400 text-sm">
                      ${(monthlySavings * 12).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Credit vs Cash Warning Box */}
                <div className="bg-red-950/20 border border-red-800/40 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4" />
                    Annita's Credit Card / Loan Trap Warning
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    If you buy a ${loanPrincipal} item on a 29.9% APR store card or payday loan, after 1 year of minimum payments
                    you will pay roughly <span className="font-bold text-red-400 font-mono">${creditTotalCost1Year.toFixed(2)}</span>.
                    You lose over ${(creditTotalCost1Year - loanPrincipal).toFixed(2)} in interest! Always buy with saved cash.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ============================================================ */}
      {/* SECTION 6: BUILT-IN PHONICS & READING COMPANION              */}
      {/* ============================================================ */}
      {activeSection === "phonics" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800">
                    Hooked on Phonics Inspired
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400">
                    Built-in Audio & Voice Recognition
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mt-1">
                  Read Along, Listen & Speak: Life Lessons Companion
                </h3>
                <p className="text-xs text-slate-400">
                  "When you read, you can hear it spoken. When you speak, the system listens and guides you until you get the correct word."
                </p>
              </div>

              {/* Story Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Select Story:</span>
                <select
                  value={selectedStory.id}
                  onChange={(e) => {
                    const found = PHONICS_STORIES.find((s) => s.id === e.target.value);
                    if (found) {
                      setSelectedStory(found);
                      setActiveParagraphIndex(0);
                      setRecognizedWords([]);
                      setSpeechFeedback(null);
                    }
                  }}
                  className="bg-slate-950 border border-slate-800 text-xs text-white px-3 py-2 rounded-xl focus:border-rose-400 outline-none"
                >
                  {PHONICS_STORIES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.gradeLevel})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Target Vocabulary Sound-Out Bar */}
            <div>
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2">
                Featured Phonics Words in This Story (Click to Sound Out Syllables):
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {selectedStory.targetWords.map((tw, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setSelectedTargetWord(tw);
                      speakText(`${tw.word}. ${tw.syllables}. ${tw.definition}`);
                    }}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-left hover:border-rose-400 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{tw.word}</span>
                      <Volume2 className="w-3.5 h-3.5 text-rose-400" />
                    </div>
                    <span className="text-[11px] font-mono text-rose-300 block mt-0.5">
                      {tw.syllables}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono block">
                      [{tw.phonetic}]
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Word Deep Breakdown */}
            {selectedTargetWord && (
              <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/40 flex items-start justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-rose-300">{selectedTargetWord.word}</span> (
                  <span className="font-mono text-slate-300">{selectedTargetWord.syllables}</span>):{" "}
                  <span className="text-slate-200">{selectedTargetWord.definition}</span>
                  <div className="text-slate-400 italic mt-1">Example: "{selectedTargetWord.example}"</div>
                </div>
                <button
                  onClick={() => speakText(selectedTargetWord.word, 0.75)}
                  className="px-2.5 py-1 bg-rose-600 text-white rounded text-[11px] font-semibold shrink-0"
                >
                  Slow Sound-Out
                </button>
              </div>
            )}

            {/* Story Paragraphs with Interactive Narration */}
            <div className="space-y-4 pt-2">
              {selectedStory.paragraphs.map((para, pIdx) => {
                const isSelected = activeParagraphIndex === pIdx;
                return (
                  <div
                    key={pIdx}
                    className={`p-4 rounded-xl border transition-all ${
                      isSelected
                        ? "bg-slate-950 border-rose-500/60 shadow-lg"
                        : "bg-slate-950/40 border-slate-800/70"
                    }`}
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/60">
                      <span className="text-[10px] font-mono font-bold text-slate-400">
                        Paragraph {pIdx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => readParagraphAloud(para, pIdx)}
                          className="flex items-center gap-1 text-[11px] font-semibold text-rose-400 hover:text-rose-300 bg-rose-950/40 px-2.5 py-1 rounded-lg border border-rose-800/50"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{isReadingStory && isSelected ? "Stop" : "Read to Me"}</span>
                        </button>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-light">
                      {para.split(" ").map((word, wIdx) => {
                        const cleanWord = word.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "");
                        const isRecognized = recognizedWords.includes(cleanWord);
                        const isTarget = selectedStory.targetWords.some(
                          (t) => t.word.toLowerCase() === cleanWord
                        );
                        return (
                          <span
                            key={wIdx}
                            onClick={() => speakText(word)}
                            className={`cursor-pointer inline-block mr-1 px-0.5 rounded transition-colors ${
                              isRecognized
                                ? "bg-emerald-500/30 text-emerald-200 font-bold"
                                : isTarget
                                ? "text-amber-300 font-semibold underline decoration-amber-500/60"
                                : "hover:text-rose-300"
                            }`}
                            title="Click word to hear"
                          >
                            {word}
                          </span>
                        );
                      })}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Voice Listening Control Bar */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleVoiceListening}
                  className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all shadow-md ${
                    isVoiceListening
                      ? "bg-red-500 text-white animate-pulse"
                      : "bg-gradient-to-r from-rose-500 to-rose-600 text-white hover:brightness-110"
                  }`}
                  title="Click to speak and practice reading aloud"
                >
                  {isVoiceListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                <div>
                  <span className="text-xs font-bold text-white block">
                    {isVoiceListening ? "Microphone Active: Listening to You Read..." : "Practice Reading Out Loud"}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {isVoiceListening
                      ? "Read the highlighted paragraph clearly into your microphone."
                      : "Click microphone to activate voice listening & word recognition."}
                  </span>
                </div>
              </div>

              {speechFeedback && (
                <div className="text-xs font-semibold text-emerald-400 bg-emerald-950/80 px-3 py-1.5 rounded-lg border border-emerald-800">
                  {speechFeedback}
                </div>
              )}
            </div>

            {/* Comprehension Quiz */}
            <div className="pt-4 border-t border-slate-800 space-y-4">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Read to Understand: Comprehension Check
              </h4>
              <div className="space-y-4">
                {selectedStory.comprehensionQuestions.map((q, qIdx) => (
                  <div key={qIdx} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                    <p className="text-xs font-bold text-white">{q.question}</p>
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isChosen = storyQuizAnswers[qIdx] === optIdx;
                        const isCorrect = optIdx === q.correctAnswer;
                        const showResult = storyQuizAnswers[qIdx] !== undefined;

                        return (
                          <button
                            key={optIdx}
                            onClick={() => setStoryQuizAnswers({ ...storyQuizAnswers, [qIdx]: optIdx })}
                            className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors border ${
                              showResult && isCorrect
                                ? "bg-emerald-950 text-emerald-300 border-emerald-700 font-bold"
                                : isChosen && !isCorrect
                                ? "bg-red-950 text-red-300 border-red-700"
                                : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {storyQuizAnswers[qIdx] !== undefined && (
                      <p className="text-[11px] text-slate-400 italic">
                        Explanation: {q.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ============================================================ */}
      {/* SECTION 7: STATE AGENCIES & LEARNING ACTIVITIES DIRECTORY     */}
      {/* ============================================================ */}
      {activeSection === "state_agencies" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search state agencies, services, or topics..."
                value={agencySearch}
                onChange={(e) => setAgencySearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-xs text-white pl-9 pr-4 py-2.5 rounded-xl focus:border-purple-400 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              <button
                onClick={() => setSelectedStateFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  selectedStateFilter === "all" ? "bg-purple-500 text-white font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                All States & Federal
              </button>
              <button
                onClick={() => setSelectedStateFilter("California")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  selectedStateFilter === "California" ? "bg-purple-500 text-white font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                California (DMH / DCFS / Compton)
              </button>
              <button
                onClick={() => setSelectedStateFilter("Mississippi")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  selectedStateFilter === "Mississippi" ? "bg-purple-500 text-white font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                Mississippi (MDE / 4-H)
              </button>
              <button
                onClick={() => setSelectedStateFilter("National / Federal")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  selectedStateFilter === "National / Federal" ? "bg-purple-500 text-white font-bold" : "text-slate-400 hover:text-white"
                }`}
              >
                National (988 / 211)
              </button>
            </div>
          </div>

          {/* Agency Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredAgencies.map((agency) => (
              <div key={agency.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="pb-3 border-b border-slate-800 flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-purple-400 font-bold bg-purple-950/60 px-2 py-0.5 rounded border border-purple-800">
                      {agency.state}
                    </span>
                    <h3 className="text-base font-bold text-white mt-1.5">
                      {agency.name}
                    </h3>
                    <p className="text-xs text-slate-400">{agency.department}</p>
                  </div>
                  <Compass className="w-5 h-5 text-purple-400 shrink-0 mt-1" />
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-light">
                  {agency.description}
                </p>

                {/* Services Provided */}
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block mb-1.5">
                    Key Public Services Offered:
                  </span>
                  <ul className="space-y-1">
                    {agency.servicesProvided.map((s, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Contacts & Hotlines */}
                <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-mono font-bold">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{agency.phone}</span>
                  </div>
                  <a
                    href={agency.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-slate-400 hover:text-white"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* Director Recommendation */}
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-300 italic">
                  <span className="font-bold text-amber-400 not-italic block mb-0.5">Director's Insight:</span>
                  "{agency.directorRecommendation}"
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ============================================================ */}
      {/* SECTION 8: RELAXATION, SLEEP & WORSHIP AUDIO SANCTUARY        */}
      {/* ============================================================ */}
      {activeSection === "audio_sanctuary" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <RelaxationMusicPlayer />
        </motion.div>
      )}
    </div>
  );
}
