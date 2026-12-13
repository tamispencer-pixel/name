import React, { useState, useEffect } from "react";
import {
  FileText,
  Presentation,
  CheckSquare,
  Video,
  Plus,
  RefreshCw,
  Trash2,
  Edit3,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Copy,
  Check,
  Search,
  Settings,
  ShieldCheck,
  ClipboardList,
  Inbox,
  Calendar,
  Table,
  GraduationCap
} from "lucide-react";
import { APWTHLogo } from "./APWTHLogo";
import { GoogleSlidesBrowser } from "./GoogleSlidesBrowser";
import { GoogleDocsManager } from "./GoogleDocsManager";
import {
  GOOGLE_CLASSROOM_CODES,
  TUESDAY_MEET_URL
} from "../data/classMeetingData";

interface GoogleWorkspaceSuiteHubProps {
  currentUser: any;
  accessToken: string | null;
  onLogin: () => void;
  onLogout?: () => void;
  onOpenEnrollment?: () => void;
}

interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
}

interface GoogleTaskList {
  id: string;
  title: string;
}

interface GoogleTaskItem {
  id: string;
  title: string;
  notes?: string;
  status: "needsAction" | "completed";
  due?: string;
}

interface GoogleMeetSpace {
  name: string;
  meetingUri: string;
  meetingCode: string;
  config?: {
    accessType?: "ACCESS_TYPE_UNSPECIFIED" | "OPEN" | "TRUSTED" | "RESTRICTED";
  };
}

interface PendingConfirmAction {
  title: string;
  description: string;
  confirmLabel: string;
  isDestructive?: boolean;
  onConfirm: () => Promise<void>;
}

export const GoogleWorkspaceSuiteHub: React.FC<GoogleWorkspaceSuiteHubProps> = ({
  currentUser,
  accessToken,
  onLogin,
  onOpenEnrollment
}) => {
  const [activeProduct, setActiveProduct] = useState<
    "docs" | "slides" | "calendar" | "sheets" | "tasks" | "meet" | "forms"
  >("docs");
  const [statusBanner, setStatusBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [confirmModal, setConfirmModal] = useState<PendingConfirmAction | null>(null);
  const [isExecutingConfirm, setIsExecutingConfirm] = useState(false);

  // ---------------------------------------------------------------------------
  // 1. GOOGLE DOCS STATE
  // ---------------------------------------------------------------------------
  const [docsList, setDocsList] = useState<DriveFileItem[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [selectedDocTitle, setSelectedDocTitle] = useState<string>("");
  const [selectedDocContent, setSelectedDocContent] = useState<string>("");
  const [newDocTitle, setNewDocTitle] = useState("Second Chances Academy — Teen Talk, Expressions & Voices Syllabus");
  const [newDocInitialBody, setNewDocInitialBody] = useState(
    "A PLACE WHERE THERE'S HOPE (501c3)\nSecond Chances Academy: Teen Talk, Expressions & Voices\nOversight: Founder & Executive Director\nYouth Life Skills & Plan B Academy: 'Prepare a strong Plan B, build honest work habits, and save wisely.'\n\nModule Notes & Counselor Referral Log:\n• Primary Delivery: Online Meeting (By Appointment Only)\n• Community Library & Regional Parks (Lennox Outreach Initiated 14th): Pending Official HHS & County MOU / To Be Announced (TBA)\n"
  );
  const [appendDocText, setAppendDocText] = useState("");

  // ---------------------------------------------------------------------------
  // 2. GOOGLE SLIDES STATE
  // ---------------------------------------------------------------------------
  const [slidesList, setSlidesList] = useState<DriveFileItem[]>([]);
  const [isLoadingSlides, setIsLoadingSlides] = useState(false);
  const [selectedPresentationId, setSelectedPresentationId] = useState<string | null>(null);
  const [selectedPresentationTitle, setSelectedPresentationTitle] = useState<string>("");
  const [presentationSlidesSummary, setPresentationSlidesSummary] = useState<Array<{ objectId: string; index: number; text: string }>>([]);
  const [newDeckTitle, setNewDeckTitle] = useState("Second Chances Academy: Teen Talk, Expressions & Voices Presentation");
  const [newSlideHeadline, setNewSlideHeadline] = useState("Youth Life Skills: Keep Your Plan B & Save");

  // ---------------------------------------------------------------------------
  // 3. GOOGLE TASKS STATE
  // ---------------------------------------------------------------------------
  const [taskLists, setTaskLists] = useState<GoogleTaskList[]>([]);
  const [selectedTaskListId, setSelectedTaskListId] = useState<string>("@default");
  const [tasks, setTasks] = useState<GoogleTaskItem[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskNotes, setNewTaskNotes] = useState("");
  const [newTaskListTitle, setNewTaskListTitle] = useState("");

  // ---------------------------------------------------------------------------
  // 4. GOOGLE MEET STATE
  // ---------------------------------------------------------------------------
  const [createdMeetSpaces, setCreatedMeetSpaces] = useState<GoogleMeetSpace[]>([]);
  const [isCreatingMeet, setIsCreatingMeet] = useState(false);
  const [lookupSpaceCode, setLookupSpaceCode] = useState("");
  const [inspectedSpace, setInspectedSpace] = useState<GoogleMeetSpace | null>(null);
  const [selectedAccessType, setSelectedAccessType] = useState<"OPEN" | "TRUSTED" | "RESTRICTED">("TRUSTED");
  const [copiedMeetUri, setCopiedMeetUri] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // 5. GOOGLE FORMS & CLASSROOM STATE
  // ---------------------------------------------------------------------------
  const [formsList, setFormsList] = useState<DriveFileItem[]>([]);
  const [isLoadingForms, setIsLoadingForms] = useState(false);
  const [selectedFormId, setSelectedFormId] = useState<string>("");
  const [inspectedFormMeta, setInspectedFormMeta] = useState<any>(null);
  const [formResponses, setFormResponses] = useState<any[]>([]);
  const [newFormTitle, setNewFormTitle] = useState("APWTH Youth Mentorship Intake & Referral Form");
  const [classroomCourses, setClassroomCourses] = useState<any[]>([]);
  const [isLoadingClassrooms, setIsLoadingClassrooms] = useState(false);

  // ---------------------------------------------------------------------------
  // 6. GOOGLE CALENDAR STATE
  // ---------------------------------------------------------------------------
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [isLoadingCalendar, setIsLoadingCalendar] = useState(false);
  const [newEventSummary, setNewEventSummary] = useState("Tuesday 6:00 PM PST Youth Sanctuary Circle");
  const [newEventDate, setNewEventDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newEventTime, setNewEventTime] = useState("18:00");
  const [newEventLocation, setNewEventLocation] = useState("Zoom Waiting Room / Google Meet");

  // ---------------------------------------------------------------------------
  // 7. GOOGLE SHEETS STATE
  // ---------------------------------------------------------------------------
  const [sheetsList, setSheetsList] = useState<DriveFileItem[]>([]);
  const [isLoadingSheets, setIsLoadingSheets] = useState(false);
  const [selectedSheetId, setSelectedSheetId] = useState<string | null>(null);
  const [selectedSheetTitle, setSelectedSheetTitle] = useState<string>("");
  const [sheetTabs, setSheetTabs] = useState<string[]>([]);
  const [selectedSheetTab, setSelectedSheetTab] = useState<string>("");
  const [sheetRows, setSheetRows] = useState<string[][]>([]);
  const [newSpreadsheetTitle, setNewSpreadsheetTitle] = useState(
    "APWTH Youth Grants, Attendance & Referral Ledger"
  );

  const showMessage = (type: "success" | "error", text: string) => {
    setStatusBanner({ type, text });
    setTimeout(() => setStatusBanner(null), 5000);
  };

  // Load initial data when accessToken becomes available
  useEffect(() => {
    if (accessToken) {
      fetchGoogleDocs();
      fetchGoogleSlides();
      fetchTaskListsAndTasks();
      fetchGoogleForms();
      fetchCalendarEvents();
      fetchGoogleSheets();
      fetchClassroomCourses();
    }
  }, [accessToken]);

  // ===========================================================================
  // GOOGLE CALENDAR API METHODS
  // ===========================================================================
  const fetchCalendarEvents = async () => {
    if (!accessToken) return;
    setIsLoadingCalendar(true);
    try {
      const timeMin = encodeURIComponent(new Date(Date.now() - 86400000).toISOString());
      const res = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${timeMin}&singleEvents=true&orderBy=startTime&maxResults=15`,
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to load Google Calendar events");
      setCalendarEvents(data.items || []);
    } catch (err: any) {
      showMessage("error", `Google Calendar: ${err.message}`);
    } finally {
      setIsLoadingCalendar(false);
    }
  };

  const requestCreateCalendarEvent = () => {
    if (!accessToken) return onLogin();
    if (!newEventSummary.trim() || !newEventDate) return;
    setConfirmModal({
      title: `Schedule Calendar Event: "${newEventSummary.trim()}"?`,
      description: `This will create an event on your primary Google Calendar for ${newEventDate} at ${newEventTime} (${newEventLocation || "Online"}). Please confirm before writing to your calendar.`,
      confirmLabel: "Confirm & Schedule Event",
      onConfirm: async () => {
        const startLocal = new Date(`${newEventDate}T${newEventTime}:00`);
        const endLocal = new Date(startLocal.getTime() + 60 * 60 * 1000);
        const res = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            summary: newEventSummary.trim(),
            location: newEventLocation.trim() || "Online Meeting",
            description:
              "Scheduled via A Place Where There's Hope — Second Chances Academy (501c3 • intake@apwth.org).",
            start: { dateTime: startLocal.toISOString() },
            end: { dateTime: endLocal.toISOString() }
          })
        });
        const created = await res.json();
        if (!res.ok) throw new Error(created.error?.message || "Failed to create Calendar event");
        showMessage("success", `Scheduled "${created.summary || newEventSummary.trim()}" on Google Calendar!`);
        await fetchCalendarEvents();
      }
    });
  };

  // ===========================================================================
  // GOOGLE SHEETS API METHODS (Inspects tab names before reading ranges)
  // ===========================================================================
  const fetchGoogleSheets = async () => {
    if (!accessToken) return;
    setIsLoadingSheets(true);
    try {
      const q = encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false");
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=15&fields=files(id,name,mimeType,modifiedTime,webViewLink)&orderBy=modifiedTime desc`,
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to list Google Sheets");
      setSheetsList(data.files || []);
    } catch (err: any) {
      showMessage("error", `Google Sheets: ${err.message}`);
    } finally {
      setIsLoadingSheets(false);
    }
  };

  const inspectGoogleSheet = async (spreadsheetId: string, preferredTab?: string) => {
    if (!accessToken) return;
    setIsLoadingSheets(true);
    try {
      const safeId = encodeURIComponent(spreadsheetId);
      const metaRes = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${safeId}?fields=properties.title,sheets.properties.title`,
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      );
      const metaData = await metaRes.json();
      if (!metaRes.ok) throw new Error(metaData.error?.message || "Failed to read spreadsheet metadata");

      const tabs: string[] = (metaData.sheets || [])
        .map((s: any) => s?.properties?.title)
        .filter(Boolean);
      const activeTabName =
        (preferredTab && tabs.includes(preferredTab) ? preferredTab : tabs[0]) || "";

      setSelectedSheetId(spreadsheetId);
      setSelectedSheetTitle(metaData.properties?.title || "Untitled Spreadsheet");
      setSheetTabs(tabs);
      setSelectedSheetTab(activeTabName);

      if (activeTabName) {
        const quotedTab = `'${activeTabName.replace(/'/g, "''")}'!A1:H25`;
        const valRes = await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${safeId}/values/${encodeURIComponent(quotedTab)}`,
          {
            headers: { Authorization: `Bearer ${accessToken}` }
          }
        );
        const valData = await valRes.json();
        if (!valRes.ok) throw new Error(valData.error?.message || "Failed to read sheet rows");
        setSheetRows(Array.isArray(valData.values) ? valData.values : []);
      } else {
        setSheetRows([]);
      }
    } catch (err: any) {
      showMessage("error", `Inspect Google Sheet failed: ${err.message}`);
    } finally {
      setIsLoadingSheets(false);
    }
  };

  const requestCreateGoogleSheet = () => {
    if (!accessToken) return onLogin();
    if (!newSpreadsheetTitle.trim()) return;
    setConfirmModal({
      title: `Create Google Sheet: "${newSpreadsheetTitle.trim()}"?`,
      description:
        "This will create a new Google Sheets tracking ledger in your connected Google Workspace Drive.",
      confirmLabel: "Confirm & Create Spreadsheet",
      onConfirm: async () => {
        const res = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            properties: { title: newSpreadsheetTitle.trim() },
            sheets: [{ properties: { title: "Program_Tracker" } }]
          })
        });
        const created = await res.json();
        if (!res.ok) throw new Error(created.error?.message || "Failed to create Google Sheet");
        showMessage("success", `Created Google Sheet "${created.properties?.title || newSpreadsheetTitle.trim()}"!`);
        await fetchGoogleSheets();
        if (created.spreadsheetId) {
          await inspectGoogleSheet(created.spreadsheetId, "Program_Tracker");
        }
      }
    });
  };

  // ===========================================================================
  // GOOGLE CLASSROOM API METHODS
  // ===========================================================================
  const fetchClassroomCourses = async () => {
    if (!accessToken) return;
    setIsLoadingClassrooms(true);
    try {
      const res = await fetch("https://classroom.googleapis.com/v1/courses?courseStates=ACTIVE", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to list Google Classroom courses");
      setClassroomCourses(Array.isArray(data.courses) ? data.courses : []);
    } catch (err: any) {
      showMessage("error", `Google Classroom: ${err.message}`);
    } finally {
      setIsLoadingClassrooms(false);
    }
  };

  // ===========================================================================
  // GOOGLE FORMS API METHODS
  // ===========================================================================
  const fetchGoogleForms = async () => {
    if (!accessToken) return;
    setIsLoadingForms(true);
    try {
      const q = encodeURIComponent("mimeType='application/vnd.google-apps.form' and trashed=false");
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=15&fields=files(id,name,mimeType,modifiedTime,webViewLink)&orderBy=modifiedTime desc`,
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to list Google Forms");
      setFormsList(data.files || []);
    } catch (err: any) {
      showMessage("error", `Google Forms: ${err.message}`);
    } finally {
      setIsLoadingForms(false);
    }
  };

  const inspectGoogleForm = async (formId: string) => {
    if (!accessToken || !formId.trim()) return;
    setIsLoadingForms(true);
    try {
      const safeId = encodeURIComponent(formId.trim());
      const [metaRes, respRes] = await Promise.all([
        fetch(`https://forms.googleapis.com/v1/forms/${safeId}`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        }),
        fetch(`https://forms.googleapis.com/v1/forms/${safeId}/responses`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
      ]);
      const metaData = await metaRes.json();
      if (!metaRes.ok) throw new Error(metaData.error?.message || "Failed to read Google Form");
      const respData = await respRes.json();
      setSelectedFormId(formId.trim());
      setInspectedFormMeta(metaData);
      setFormResponses(Array.isArray(respData.responses) ? respData.responses : []);
    } catch (err: any) {
      showMessage("error", `Read Google Form failed: ${err.message}`);
    } finally {
      setIsLoadingForms(false);
    }
  };

  const requestCreateGoogleForm = () => {
    if (!accessToken) return onLogin();
    if (!newFormTitle.trim()) return;
    setConfirmModal({
      title: `Create New Google Form: "${newFormTitle.trim()}"?`,
      description:
        "This will create a new blank Google Form in your connected Google Workspace Drive for youth program intake or feedback.",
      confirmLabel: "Confirm & Create Google Form",
      onConfirm: async () => {
        const res = await fetch("https://forms.googleapis.com/v1/forms", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            info: {
              title: newFormTitle.trim(),
              documentTitle: newFormTitle.trim()
            }
          })
        });
        const created = await res.json();
        if (!res.ok) throw new Error(created.error?.message || "Failed to create Google Form");
        showMessage("success", `Created Google Form "${created.info?.title || newFormTitle.trim()}"!`);
        await fetchGoogleForms();
        if (created.formId) {
          await inspectGoogleForm(created.formId);
        }
      }
    });
  };

  // ===========================================================================
  // GOOGLE DOCS API METHODS
  // ===========================================================================
  const fetchGoogleDocs = async () => {
    if (!accessToken) return;
    setIsLoadingDocs(true);
    try {
      const q = encodeURIComponent("mimeType='application/vnd.google-apps.document' and trashed=false");
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=15&fields=files(id,name,mimeType,modifiedTime,webViewLink)&orderBy=modifiedTime desc`,
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to list Google Docs");
      setDocsList(data.files || []);
    } catch (err: any) {
      showMessage("error", `Google Docs: ${err.message}`);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  const inspectGoogleDoc = async (docId: string) => {
    if (!accessToken) return;
    setIsLoadingDocs(true);
    try {
      const res = await fetch(`https://docs.googleapis.com/v1/documents/${docId}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to read Google Doc");
      setSelectedDocId(docId);
      setSelectedDocTitle(data.title || "Untitled Document");

      // Extract plain text from structural elements
      let extracted = "";
      const content = data.body?.content || [];
      content.forEach((el: any) => {
        if (el.paragraph?.elements) {
          el.paragraph.elements.forEach((run: any) => {
            if (run.textRun?.content) {
              extracted += run.textRun.content;
            }
          });
        }
      });
      setSelectedDocContent(extracted.trim() || "(Document is currently empty)");
    } catch (err: any) {
      showMessage("error", `Read Google Doc failed: ${err.message}`);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  const handleCreateGoogleDoc = async () => {
    if (!accessToken) return onLogin();
    if (!newDocTitle.trim()) return;
    setIsLoadingDocs(true);
    try {
      const createRes = await fetch("https://docs.googleapis.com/v1/documents", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ title: newDocTitle.trim() })
      });
      const created = await createRes.json();
      if (!createRes.ok) throw new Error(created.error?.message || "Could not create Google Doc");

      const docId = created.documentId;

      if (newDocInitialBody.trim()) {
        await fetch(`https://docs.googleapis.com/v1/documents/${docId}:batchUpdate`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            requests: [
              {
                insertText: {
                  location: { index: 1 },
                  text: newDocInitialBody
                }
              }
            ]
          })
        });
      }

      showMessage("success", `Created Google Doc "${created.title}"!`);
      await fetchGoogleDocs();
      await inspectGoogleDoc(docId);
    } catch (err: any) {
      showMessage("error", `Create Google Doc error: ${err.message}`);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  const requestAppendToGoogleDoc = () => {
    if (!selectedDocId || !appendDocText.trim()) return;
    setConfirmModal({
      title: `Update Google Doc: "${selectedDocTitle}"?`,
      description: `You are about to insert new text into "${selectedDocTitle}" (${appendDocText.trim().length} characters). Please confirm this modification.`,
      confirmLabel: "Confirm & Update Document",
      onConfirm: async () => {
        const res = await fetch(`https://docs.googleapis.com/v1/documents/${selectedDocId}:batchUpdate`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            requests: [
              {
                insertText: {
                  location: { index: 1 },
                  text: `${appendDocText.trim()}\n\n`
                }
              }
            ]
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error?.message || "Failed to update document");
        setAppendDocText("");
        showMessage("success", `Updated "${selectedDocTitle}" in Google Docs!`);
        await inspectGoogleDoc(selectedDocId);
      }
    });
  };

  const requestDeleteDriveFile = (fileId: string, fileName: string, kind: "doc" | "slide") => {
    setConfirmModal({
      title: `Delete "${fileName}" from Google Drive?`,
      description: `Are you sure you want to permanently delete "${fileName}"? This action cannot be undone.`,
      confirmLabel: "Delete File",
      isDestructive: true,
      onConfirm: async () => {
        const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error?.message || "Failed to delete file");
        }
        showMessage("success", `Deleted "${fileName}" from Google Drive.`);
        if (kind === "doc") {
          if (selectedDocId === fileId) {
            setSelectedDocId(null);
            setSelectedDocTitle("");
            setSelectedDocContent("");
          }
          await fetchGoogleDocs();
        } else {
          if (selectedPresentationId === fileId) {
            setSelectedPresentationId(null);
            setSelectedPresentationTitle("");
            setPresentationSlidesSummary([]);
          }
          await fetchGoogleSlides();
        }
      }
    });
  };

  // ===========================================================================
  // GOOGLE SLIDES API METHODS
  // ===========================================================================
  const fetchGoogleSlides = async () => {
    if (!accessToken) return;
    setIsLoadingSlides(true);
    try {
      const q = encodeURIComponent("mimeType='application/vnd.google-apps.presentation' and trashed=false");
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=15&fields=files(id,name,mimeType,modifiedTime,webViewLink)&orderBy=modifiedTime desc`,
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to list Google Slides");
      setSlidesList(data.files || []);
    } catch (err: any) {
      showMessage("error", `Google Slides: ${err.message}`);
    } finally {
      setIsLoadingSlides(false);
    }
  };

  const inspectPresentation = async (presentationId: string) => {
    if (!accessToken) return;
    setIsLoadingSlides(true);
    try {
      const res = await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to load presentation");
      setSelectedPresentationId(presentationId);
      setSelectedPresentationTitle(data.title || "Untitled Presentation");

      const slidesArr = (data.slides || []).map((slide: any, idx: number) => {
        let slideText = "";
        (slide.pageElements || []).forEach((pe: any) => {
          const textElements = pe.shape?.text?.textElements || [];
          textElements.forEach((te: any) => {
            if (te.textRun?.content) {
              slideText += te.textRun.content;
            }
          });
        });
        return {
          objectId: slide.objectId,
          index: idx + 1,
          text: slideText.trim() || "(Visual Slide / Title Layout)"
        };
      });
      setPresentationSlidesSummary(slidesArr);
    } catch (err: any) {
      showMessage("error", `Inspect Slides error: ${err.message}`);
    } finally {
      setIsLoadingSlides(false);
    }
  };

  const handleCreatePresentation = async () => {
    if (!accessToken) return onLogin();
    if (!newDeckTitle.trim()) return;
    setIsLoadingSlides(true);
    try {
      const res = await fetch("https://slides.googleapis.com/v1/presentations", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ title: newDeckTitle.trim() })
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.error?.message || "Failed to create presentation");
      showMessage("success", `Created Google Slides deck "${created.title}"!`);
      await fetchGoogleSlides();
      await inspectPresentation(created.presentationId);
    } catch (err: any) {
      showMessage("error", `Create Slides error: ${err.message}`);
    } finally {
      setIsLoadingSlides(false);
    }
  };

  const requestAddSlideToPresentation = () => {
    if (!selectedPresentationId) return;
    setConfirmModal({
      title: `Modify Presentation: "${selectedPresentationTitle}"?`,
      description: `You are about to add a new slide ("${newSlideHeadline || "Academy Module Slide"}") to "${selectedPresentationTitle}". Please confirm this update.`,
      confirmLabel: "Confirm & Add Slide",
      onConfirm: async () => {
        const slideId = `slide_${Date.now()}`;
        const textBoxId = `textbox_${Date.now()}`;
        const res = await fetch(
          `https://slides.googleapis.com/v1/presentations/${selectedPresentationId}:batchUpdate`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              requests: [
                {
                  createSlide: {
                    objectId: slideId,
                    slideLayoutReference: { predefinedLayout: "BLANK" }
                  }
                },
                {
                  createShape: {
                    objectId: textBoxId,
                    shapeType: "TEXT_BOX",
                    elementProperties: {
                      pageObjectId: slideId,
                      size: {
                        width: { magnitude: 600, unit: "PT" },
                        height: { magnitude: 220, unit: "PT" }
                      },
                      transform: {
                        scaleX: 1,
                        scaleY: 1,
                        translateX: 50,
                        translateY: 60,
                        unit: "PT"
                      }
                    }
                  }
                },
                {
                  insertText: {
                    objectId: textBoxId,
                    insertionIndex: 0,
                    text: `${newSlideHeadline}\n\nA Place Where There's Hope — Second Chances Academy: Teen Talk, Expressions & Voices\nFounder & Executive Director • Multi-State 501(c)(3) Compliant`
                  }
                }
              ]
            })
          }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error?.message || "Failed to add slide");
        showMessage("success", `Added new slide to "${selectedPresentationTitle}"!`);
        await inspectPresentation(selectedPresentationId);
      }
    });
  };

  // ===========================================================================
  // GOOGLE TASKS API METHODS
  // ===========================================================================
  const fetchTaskListsAndTasks = async (targetListId?: string) => {
    if (!accessToken) return;
    setIsLoadingTasks(true);
    try {
      const listsRes = await fetch("https://tasks.googleapis.com/tasks/v1/users/@me/lists", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const listsData = await listsRes.json();
      if (!listsRes.ok) throw new Error(listsData.error?.message || "Failed to fetch Google Task lists");
      const items: GoogleTaskList[] = listsData.items || [];
      setTaskLists(items);

      const listIdToUse = targetListId || (items[0]?.id ?? "@default");
      setSelectedTaskListId(listIdToUse);

      const tasksRes = await fetch(
        `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(listIdToUse)}/tasks?showCompleted=true&maxResults=30`,
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      );
      const tasksData = await tasksRes.json();
      if (!tasksRes.ok) throw new Error(tasksData.error?.message || "Failed to fetch tasks");
      setTasks(tasksData.items || []);
    } catch (err: any) {
      showMessage("error", `Google Tasks: ${err.message}`);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  const handleCreateTaskList = async () => {
    if (!accessToken) return onLogin();
    if (!newTaskListTitle.trim()) return;
    setIsLoadingTasks(true);
    try {
      const res = await fetch("https://tasks.googleapis.com/tasks/v1/users/@me/lists", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ title: newTaskListTitle.trim() })
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.error?.message || "Could not create task list");
      setNewTaskListTitle("");
      showMessage("success", `Created Google Task List "${created.title}"!`);
      await fetchTaskListsAndTasks(created.id);
    } catch (err: any) {
      showMessage("error", `Create Task List error: ${err.message}`);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  const handleCreateTask = async (customTitle?: string, customNotes?: string) => {
    if (!accessToken) return onLogin();
    const titleToUse = (customTitle ?? newTaskTitle).trim();
    const notesToUse = (customNotes ?? newTaskNotes).trim();
    if (!titleToUse) return;
    setIsLoadingTasks(true);
    try {
      const res = await fetch(
        `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(selectedTaskListId)}/tasks`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            title: titleToUse,
            notes: notesToUse || "Logged via A Place Where There's Hope — Founder & Executive Director Desk"
          })
        }
      );
      const created = await res.json();
      if (!res.ok) throw new Error(created.error?.message || "Failed to create task");
      if (!customTitle) {
        setNewTaskTitle("");
        setNewTaskNotes("");
      }
      showMessage("success", `Added task "${created.title}" to Google Tasks!`);
      await fetchTaskListsAndTasks(selectedTaskListId);
    } catch (err: any) {
      showMessage("error", `Create Task error: ${err.message}`);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  const requestToggleTaskStatus = (task: GoogleTaskItem) => {
    const nextStatus = task.status === "completed" ? "needsAction" : "completed";
    setConfirmModal({
      title: `Update Google Task Status?`,
      description: `Mark "${task.title}" as ${nextStatus === "completed" ? "Completed" : "Needs Action"} in your Google Tasks?`,
      confirmLabel: "Confirm Status Update",
      onConfirm: async () => {
        const res = await fetch(
          `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(selectedTaskListId)}/tasks/${encodeURIComponent(task.id)}`,
          {
            method: "PATCH",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: nextStatus })
          }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error?.message || "Failed to update task");
        showMessage("success", `Updated task "${task.title}"!`);
        await fetchTaskListsAndTasks(selectedTaskListId);
      }
    });
  };

  const requestDeleteTask = (task: GoogleTaskItem) => {
    setConfirmModal({
      title: `Delete Task "${task.title}"?`,
      description: `Are you sure you want to permanently delete the task "${task.title}" from your Google Tasks list?`,
      confirmLabel: "Delete Task",
      isDestructive: true,
      onConfirm: async () => {
        const res = await fetch(
          `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(selectedTaskListId)}/tasks/${encodeURIComponent(task.id)}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${accessToken}` }
          }
        );
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error?.message || "Failed to delete task");
        }
        showMessage("success", `Deleted task "${task.title}".`);
        await fetchTaskListsAndTasks(selectedTaskListId);
      }
    });
  };

  // ===========================================================================
  // GOOGLE MEET API METHODS
  // ===========================================================================
  const handleCreateMeetSpace = async () => {
    if (!accessToken) return onLogin();
    setIsCreatingMeet(true);
    try {
      const res = await fetch("https://meet.googleapis.com/v2/spaces", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({})
      });
      const space: GoogleMeetSpace = await res.json();
      if (!res.ok) throw new Error((space as any).error?.message || "Failed to create Google Meet space");
      setCreatedMeetSpaces((prev) => [space, ...prev]);
      setInspectedSpace(space);
      showMessage("success", `Created Google Meet Room (${space.meetingCode}) for Online Meeting!`);
    } catch (err: any) {
      showMessage("error", `Google Meet: ${err.message}`);
    } finally {
      setIsCreatingMeet(false);
    }
  };

  const handleLookupMeetSpace = async () => {
    if (!accessToken) return onLogin();
    if (!lookupSpaceCode.trim()) return;
    setIsCreatingMeet(true);
    try {
      const normalized = lookupSpaceCode.trim().startsWith("spaces/")
        ? lookupSpaceCode.trim()
        : `spaces/${lookupSpaceCode.trim()}`;
      const res = await fetch(`https://meet.googleapis.com/v2/spaces/${encodeURIComponent(normalized.replace(/^spaces\//, ""))}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const space = await res.json();
      if (!res.ok) throw new Error(space.error?.message || "Could not find Google Meet space");
      setInspectedSpace(space);
      showMessage("success", `Loaded Google Meet space ${space.meetingCode || space.name}.`);
    } catch (err: any) {
      showMessage("error", `Meet Lookup error: ${err.message}`);
    } finally {
      setIsCreatingMeet(false);
    }
  };

  const requestUpdateMeetSpaceSettings = (space: GoogleMeetSpace) => {
    setConfirmModal({
      title: `Update Google Meet Space Settings (${space.meetingCode})?`,
      description: `You are about to change the meeting space access setting for "${space.meetingCode}" (${space.name}) to "${selectedAccessType}". Please confirm this modification.`,
      confirmLabel: "Confirm & Update Meet Settings",
      onConfirm: async () => {
        const res = await fetch(
          `https://meet.googleapis.com/v2/${space.name}?updateMask=config.accessType`,
          {
            method: "PATCH",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              name: space.name,
              config: {
                accessType: selectedAccessType
              }
            })
          }
        );
        const updated = await res.json();
        if (!res.ok) throw new Error(updated.error?.message || "Failed to update Google Meet settings");
        setInspectedSpace(updated);
        setCreatedMeetSpaces((prev) => prev.map((s) => (s.name === updated.name ? updated : s)));
        showMessage("success", `Updated Google Meet space ${space.meetingCode} access type to ${selectedAccessType}!`);
      }
    });
  };

  const handleExecuteConfirmedAction = async () => {
    if (!confirmModal) return;
    setIsExecutingConfirm(true);
    try {
      await confirmModal.onConfirm();
      setConfirmModal(null);
    } catch (err: any) {
      showMessage("error", err.message || "Operation failed");
      setConfirmModal(null);
    } finally {
      setIsExecutingConfirm(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Executive Workspace Header */}
      <div className="bg-gradient-to-r from-[#0b132b] via-[#111d3b] to-[#0b132b] border-2 border-amber-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-4">
            <APWTHLogo size="md" showText={false} />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                  Multi-State 501(c)(3) Workspace Suite
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                  Docs · Slides · Calendar · Sheets · Tasks · Meet · Forms · Classroom
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
                Executive Director Google Workspace Command Center
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-0.5">
                Create and edit <strong>Google Docs</strong> (Syllabus &amp; MOU Letters), build <strong>Google Slides</strong> workshop decks, schedule <strong>Google Calendar</strong> sessions, manage <strong>Google Sheets</strong> ledgers, track <strong>Google Tasks</strong>, launch <strong>Google Meet</strong> rooms, and sync <strong>Forms &amp; Classroom</strong> courses.
              </p>
            </div>
          </div>

          {/* Official Sign in with Google Button or Connected Badge */}
          <div className="shrink-0">
            {!accessToken ? (
              <button
                onClick={onLogin}
                className=" inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs sm:text-sm shadow-lg transition cursor-pointer"
              >
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 block">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                </svg>
                <span>Sign in with Google</span>
              </button>
            ) : (
              <div className="bg-slate-950/90 border border-emerald-500/40 rounded-2xl px-4 py-2.5 flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <div className="text-left">
                  <div className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                    Google Workspace Connected
                  </div>
                  <div className="text-xs text-slate-200 font-semibold">
                    {currentUser?.displayName || "Founder & Executive Director"}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Product Switcher Tabs */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveProduct("docs")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeProduct === "docs"
                ? "bg-blue-500 text-white shadow-lg"
                : "bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-blue-500/40"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Google Docs (Syllabus & MOU Letters)</span>
          </button>

          <button
            onClick={() => setActiveProduct("slides")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeProduct === "slides"
                ? "bg-amber-500 text-slate-950 shadow-lg"
                : "bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-amber-500/40"
            }`}
          >
            <Presentation className="w-4 h-4" />
            <span>Google Slides (Academy Presentations)</span>
          </button>

          <button
            onClick={() => setActiveProduct("tasks")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeProduct === "tasks"
                ? "bg-emerald-500 text-slate-950 shadow-lg"
                : "bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-emerald-500/40"
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>Google Tasks (Referrals & MOU Checklist)</span>
          </button>

          <button
            onClick={() => setActiveProduct("meet")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeProduct === "meet"
                ? "bg-cyan-500 text-slate-950 shadow-lg"
                : "bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-cyan-500/40"
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Google Meet (Tuesday 6 PM PST)</span>
          </button>

          <button
            onClick={() => setActiveProduct("calendar")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeProduct === "calendar"
                ? "bg-sky-500 text-slate-950 shadow-lg"
                : "bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-sky-500/40"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Google Calendar (Schedule)</span>
          </button>

          <button
            onClick={() => setActiveProduct("sheets")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeProduct === "sheets"
                ? "bg-teal-500 text-slate-950 shadow-lg"
                : "bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-teal-500/40"
            }`}
          >
            <Table className="w-4 h-4" />
            <span>Google Sheets (Ledgers)</span>
          </button>

          <button
            onClick={() => setActiveProduct("forms")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeProduct === "forms"
                ? "bg-purple-500 text-white shadow-lg"
                : "bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-purple-500/40"
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Google Forms &amp; Classroom</span>
          </button>
        </div>
      </div>

      {/* Status Notification Banner */}
      {statusBanner && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-semibold ${
            statusBanner.type === "success"
              ? "bg-emerald-950/70 border-emerald-500/50 text-emerald-200"
              : "bg-rose-950/70 border-rose-500/50 text-rose-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {statusBanner.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{statusBanner.text}</span>
          </div>
          <button onClick={() => setStatusBanner(null)} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Prompt Sign-In Card if Not Authenticated */}
      {!accessToken && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center space-y-4">
          <p className="text-sm text-slate-300 max-w-xl mx-auto">
            Sign in with your Google account above to create, read, and manage your live <strong>Google Docs</strong>, <strong>Google Slides</strong>, <strong>Google Tasks</strong>, and <strong>Google Meet</strong> rooms directly from A Place Where There's Hope.
          </p>
          <button
            onClick={onLogin}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition cursor-pointer"
          >
            <span>Connect Google Workspace Now</span>
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 1: GOOGLE DOCS                                                  */}
      {/* =================================================================== */}
      {activeProduct === "docs" && (
        <GoogleDocsManager
          accessToken={accessToken}
          onLogin={onLogin}
          onRequestConfirm={(action) => setConfirmModal(action)}
          showMessage={showMessage}
        />
      )}

      {/* =================================================================== */}
      {/* TAB 2: GOOGLE SLIDES                                                */}
      {/* =================================================================== */}
      {activeProduct === "slides" && (
        <GoogleSlidesBrowser
          accessToken={accessToken}
          onLogin={onLogin}
          onRequestConfirm={(action) => setConfirmModal(action)}
          showMessage={showMessage}
        />
      )}

      {/* =================================================================== */}
      {/* TAB 3: GOOGLE TASKS                                                 */}
      {/* =================================================================== */}
      {activeProduct === "tasks" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-emerald-400" />
                <span>Add Action Item to Google Tasks</span>
              </h3>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono uppercase text-slate-400">
                  Target Task List
                </label>
                <select
                  value={selectedTaskListId}
                  onChange={(e) => fetchTaskListsAndTasks(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {taskLists.length === 0 ? (
                    <option value="@default">Default Tasks List</option>
                  ) : (
                    taskLists.map((tl) => (
                      <option key={tl.id} value={tl.id}>
                        {tl.title}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Task title (e.g., Follow up on Lennox Library MOU - TBA)..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={2}
                value={newTaskNotes}
                onChange={(e) => setNewTaskNotes(e.target.value)}
                placeholder="Notes (e.g., Coordinate with assigned DCFS/Prop 36 counselor or volunteer tutor)..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200"
              />
              <button
                onClick={() => handleCreateTask()}
                disabled={isLoadingTasks || !newTaskTitle.trim()}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold text-xs transition cursor-pointer"
              >
                + Add Task to Google Tasks
              </button>

              {/* Quick-Add Compliance Presets */}
              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  1-Click Executive Compliance Tasks:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() =>
                      handleCreateTask(
                        "Submit HHS & Lennox Library MOU Letter (Pending / TBA)",
                        "Lennox park outreach initiated on the 14th; confirm library room & regional park MOU schedule."
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-amber-300 cursor-pointer"
                  >
                    + Lennox MOU Follow-Up
                  </button>
                  <button
                    onClick={() =>
                      handleCreateTask(
                        "Coordinate Assigned Counselor & Volunteer Tutor Referrals",
                        "Confirm pending referral slots for DCFS, Prop 36, and ADHD student support (TBA)."
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-cyan-300 cursor-pointer"
                  >
                    + Counselor Referral Check
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold uppercase font-mono text-slate-300">
                Create New Google Task List
              </h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTaskListTitle}
                  onChange={(e) => setNewTaskListTitle(e.target.value)}
                  placeholder="New list name (e.g., APWTH Multi-State MOUs)..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
                <button
                  onClick={handleCreateTaskList}
                  disabled={!newTaskListTitle.trim()}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold text-xs cursor-pointer"
                >
                  Create List
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                  Live Google Tasks Synchronizer
                </span>
                <h3 className="text-lg font-bold text-white">
                  Active Tasks ({tasks.length})
                </h3>
              </div>
              <button
                onClick={() => fetchTaskListsAndTasks(selectedTaskListId)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingTasks ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {tasks.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No tasks found in this Google Task list. Add a task on the left!
                </div>
              ) : (
                tasks.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => requestToggleTaskStatus(t)}
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition cursor-pointer ${
                          t.status === "completed"
                            ? "bg-emerald-500 border-emerald-400 text-slate-950"
                            : "border-slate-600 hover:border-emerald-400"
                        }`}
                        title="Toggle completion status (Requires Confirmation)"
                      >
                        {t.status === "completed" && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>
                      <div>
                        <div
                          className={`text-xs font-bold ${
                            t.status === "completed" ? "line-through text-slate-500" : "text-slate-100"
                          }`}
                        >
                          {t.title}
                        </div>
                        {t.notes && (
                          <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{t.notes}</p>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => requestDeleteTask(t)}
                      className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950 text-rose-400 shrink-0 cursor-pointer"
                      title="Delete Task (Requires Confirmation)"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: GOOGLE MEET                                                  */}
      {/* =================================================================== */}
      {activeProduct === "meet" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  Create Official Google Meet Space
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Generate a real Google Meet room for <strong>Founder & Executive Director Online Meetings</strong> (strictly by appointment) or <strong>Assigned Counselor / Volunteer Referral Sessions</strong>.
              </p>
              <button
                onClick={handleCreateMeetSpace}
                disabled={isCreatingMeet}
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Video className="w-4 h-4" />
                <span>{isCreatingMeet ? "Creating Google Meet Space..." : "Create Instant Google Meet Space"}</span>
              </button>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold uppercase font-mono text-slate-300">
                Lookup Existing Google Meet Space
              </h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={lookupSpaceCode}
                  onChange={(e) => setLookupSpaceCode(e.target.value)}
                  placeholder="Enter space ID or spaces/..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
                <button
                  onClick={handleLookupMeetSpace}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold cursor-pointer"
                >
                  Inspect
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              Active Google Meet Spaces & Access Controls
            </h3>

            {inspectedSpace ? (
              <div className="p-5 rounded-2xl bg-slate-950 border border-cyan-500/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold">
                      Google Meet Space Active • By Appointment Only
                    </span>
                    <h4 className="text-lg font-bold text-white mt-0.5">
                      Meeting Code: {inspectedSpace.meetingCode}
                    </h4>
                    <div className="text-[11px] font-mono text-slate-400">{inspectedSpace.name}</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(inspectedSpace.meetingUri);
                        setCopiedMeetUri(inspectedSpace.meetingUri);
                        setTimeout(() => setCopiedMeetUri(null), 2500);
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedMeetUri === inspectedSpace.meetingUri ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied Link</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Meet Link</span>
                        </>
                      )}
                    </button>
                    <a
                      href={inspectedSpace.meetingUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Join Google Meet</span>
                    </a>
                  </div>
                </div>

                {/* Modify Space Access Settings (Protected by Confirmation Modal) */}
                <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="text-xs text-slate-300">
                    <span className="font-bold text-white">Space Access Level: </span>
                    <span className="font-mono text-amber-300">
                      {inspectedSpace.config?.accessType || "DEFAULT (Private / By Invite)"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedAccessType}
                      onChange={(e) => setSelectedAccessType(e.target.value as any)}
                      className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="TRUSTED">TRUSTED (Invited & Org Users)</option>
                      <option value="RESTRICTED">RESTRICTED (Strictly Invited Only)</option>
                      <option value="OPEN">OPEN (Anyone with Meet Link)</option>
                    </select>
                    <button
                      onClick={() => requestUpdateMeetSpaceSettings(inspectedSpace)}
                      className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                    >
                      Update Access
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                <Video className="w-10 h-10 text-cyan-400/50 mx-auto" />
                <p>Click "Create Instant Google Meet Space" on the left to generate a live video meeting link.</p>
              </div>
            )}

            {createdMeetSpaces.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="text-xs font-mono uppercase text-slate-400 font-bold">
                  Session Meet Spaces Created This Visit ({createdMeetSpaces.length})
                </div>
                {createdMeetSpaces.map((sp) => (
                  <div
                    key={sp.name}
                    className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-white">{sp.meetingCode}</span>
                      <span className="text-slate-400 ml-2">{sp.meetingUri}</span>
                    </div>
                    <button
                      onClick={() => setInspectedSpace(sp)}
                      className="text-cyan-400 hover:underline text-xs font-semibold"
                    >
                      Manage
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4B: GOOGLE CALENDAR                                             */}
      {/* =================================================================== */}
      {activeProduct === "calendar" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900/90 border border-sky-500/30 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-sky-400" />
                <span>Schedule Session on Google Calendar</span>
              </h3>
              <input
                type="text"
                value={newEventSummary}
                onChange={(e) => setNewEventSummary(e.target.value)}
                placeholder="Session or agency meeting title..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={newEventDate}
                  onChange={(e) => setNewEventDate(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="time"
                  value={newEventTime}
                  onChange={(e) => setNewEventTime(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <input
                type="text"
                value={newEventLocation}
                onChange={(e) => setNewEventLocation(e.target.value)}
                placeholder="Location or Zoom / Meet link..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button
                onClick={requestCreateCalendarEvent}
                disabled={isLoadingCalendar || !newEventSummary.trim()}
                className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-bold text-xs transition cursor-pointer"
              >
                + Schedule on Google Calendar (Confirmation Required)
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase text-sky-400 font-bold">
                  Live Google Calendar API
                </span>
                <h3 className="text-lg font-bold text-white">
                  Upcoming Sessions &amp; Meetings ({calendarEvents.length})
                </h3>
              </div>
              <button
                onClick={fetchCalendarEvents}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingCalendar ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {calendarEvents.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No upcoming events loaded yet. Connect Google Workspace or schedule an event on the left.
                </div>
              ) : (
                calendarEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-slate-100">{ev.summary || "Untitled Event"}</div>
                      <div className="text-[11px] font-mono text-sky-300">
                        {ev.start?.dateTime
                          ? new Date(ev.start.dateTime).toLocaleString()
                          : ev.start?.date || "Scheduled"}
                      </div>
                      {ev.location && (
                        <div className="text-[11px] text-slate-400">{ev.location}</div>
                      )}
                    </div>
                    {ev.htmlLink && (
                      <a
                        href={ev.htmlLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4C: GOOGLE SHEETS                                               */}
      {/* =================================================================== */}
      {activeProduct === "sheets" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900/90 border border-teal-500/30 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Table className="w-4 h-4 text-teal-400" />
                <span>Create Google Sheets Tracking Ledger</span>
              </h3>
              <input
                type="text"
                value={newSpreadsheetTitle}
                onChange={(e) => setNewSpreadsheetTitle(e.target.value)}
                placeholder="Spreadsheet title (e.g., Grants & Intake Tracker)..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button
                onClick={requestCreateGoogleSheet}
                disabled={isLoadingSheets || !newSpreadsheetTitle.trim()}
                className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-40 text-slate-950 font-bold text-xs transition cursor-pointer"
              >
                + Create Google Sheet (Confirmation Required)
              </button>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase font-mono text-slate-300">
                  Drive Spreadsheets ({sheetsList.length})
                </h4>
                <button
                  onClick={fetchGoogleSheets}
                  className="text-xs text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${isLoadingSheets ? "animate-spin" : ""}`} />
                  <span>Refresh</span>
                </button>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {sheetsList.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    No Google Sheets loaded yet for this account.
                  </p>
                ) : (
                  sheetsList.map((sh) => (
                    <div
                      key={sh.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                        selectedSheetId === sh.id
                          ? "bg-teal-950/30 border-teal-500/60"
                          : "bg-slate-950/80 border-slate-800"
                      }`}
                    >
                      <span className="truncate font-semibold text-slate-200">{sh.name}</span>
                      <button
                        onClick={() => inspectGoogleSheet(sh.id)}
                        className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        Inspect Tabs
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase text-teal-400 font-bold">
                  Live Google Sheets Metadata &amp; Rows Reader
                </span>
                <h3 className="text-lg font-bold text-white">
                  {selectedSheetTitle || "Select a Spreadsheet to Inspect"}
                </h3>
              </div>
              {sheetTabs.length > 0 && selectedSheetId && (
                <select
                  value={selectedSheetTab}
                  onChange={(e) => inspectGoogleSheet(selectedSheetId, e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-teal-300"
                >
                  {sheetTabs.map((tab) => (
                    <option key={tab} value={tab}>
                      Sheet Tab: {tab}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {!selectedSheetId ? (
              <div className="py-12 text-center text-xs text-slate-500">
                Choose a Google Sheet on the left to inspect its discovered sheet tabs and cell rows.
              </div>
            ) : sheetRows.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Tab &ldquo;{selectedSheetTab}&rdquo; currently has no populated rows in A1:H25.
              </div>
            ) : (
              <div className="overflow-x-auto max-h-80 border border-slate-800 rounded-xl bg-slate-950">
                <table className="w-full text-left text-[11px] font-mono border-collapse">
                  <tbody>
                    {sheetRows.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b border-slate-800/70">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-2.5 py-2 ${
                              rIdx === 0 ? "text-teal-300 font-bold bg-slate-900" : "text-slate-300"
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: GOOGLE FORMS & CLASSROOM CONNECTIONS                         */}
      {/* =================================================================== */}
      {activeProduct === "forms" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            {/* Official Quick Links */}
            <div className="bg-slate-900/90 border border-purple-500/30 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-purple-400" />
                <span>Connected Enrollment, Meet &amp; Classrooms</span>
              </h3>
              <div className="space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenEnrollment) {
                      onOpenEnrollment();
                    } else {
                      window.dispatchEvent(new CustomEvent("open-public-enrollment"));
                    }
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-purple-400 text-purple-300 font-semibold cursor-pointer"
                >
                  <span>Open In-App Public Enrollment Form</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                <a
                  href={TUESDAY_MEET_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-400 text-cyan-300 font-semibold"
                >
                  <span>Tuesday 6 PM PST Google Meet</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  Official Google Classroom Join Codes (6 Active):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {GOOGLE_CLASSROOM_CODES.map((c) => (
                    <a
                      key={c.code}
                      href={c.joinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-amber-400 font-mono text-[11px] text-amber-300 font-bold"
                    >
                      {c.code}
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Live Google Classroom Courses ({classroomCourses.length})</span>
                  </span>
                  <button
                    onClick={fetchClassroomCourses}
                    className="text-[11px] text-emerald-300 hover:underline cursor-pointer"
                  >
                    {isLoadingClassrooms ? "Syncing..." : "Sync Courses"}
                  </button>
                </div>
                {classroomCourses.length > 0 ? (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {classroomCourses.map((course: any) => (
                      <a
                        key={course.id}
                        href={course.alternateLink || "https://classroom.google.com"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-emerald-400 text-[11px] text-slate-200"
                      >
                        <span className="truncate pr-2">{course.name}</span>
                        <span className="font-mono text-emerald-400 shrink-0">
                          {course.enrollmentCode || "Active"}
                        </span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Connect Google Workspace to sync active Classroom rosters directly from classroom.googleapis.com.
                  </p>
                )}
              </div>
            </div>

            {/* Create Google Form */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold uppercase font-mono text-slate-300">
                Create New Google Form
              </h4>
              <input
                type="text"
                value={newFormTitle}
                onChange={(e) => setNewFormTitle(e.target.value)}
                placeholder="Enter new Google Form title..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button
                onClick={requestCreateGoogleForm}
                disabled={isLoadingForms || !newFormTitle.trim()}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-bold text-xs transition cursor-pointer"
              >
                + Create Google Form (Confirmation Required)
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase text-purple-400 font-bold">
                  Live Google Forms API Explorer
                </span>
                <h3 className="text-lg font-bold text-white">
                  Drive Forms &amp; Confidential Responses ({formsList.length})
                </h3>
              </div>
              <button
                onClick={fetchGoogleForms}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingForms ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {formsList.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  No Google Forms returned yet for this Workspace account. Create one on the left or inspect a Form ID.
                </div>
              ) : (
                formsList.map((f) => (
                  <div
                    key={f.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                      selectedFormId === f.id
                        ? "bg-purple-950/30 border-purple-500/60"
                        : "bg-slate-950/80 border-slate-800"
                    }`}
                  >
                    <div className="truncate">
                      <div className="font-bold text-slate-100 truncate">{f.name}</div>
                      <div className="text-[10px] font-mono text-slate-500 truncate">{f.id}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => inspectGoogleForm(f.id)}
                        className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-[11px] cursor-pointer"
                      >
                        Inspect &amp; Responses
                      </button>
                      {f.webViewLink && (
                        <a
                          href={f.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {inspectedFormMeta && (
              <div className="p-4 rounded-2xl bg-slate-950 border border-purple-500/40 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div>
                    <div className="text-sm font-bold text-white">
                      {inspectedFormMeta.info?.title || "Untitled Form"}
                    </div>
                    <div className="text-[11px] font-mono text-purple-300">
                      Questions: {inspectedFormMeta.items?.length || 0} • Submissions Loaded:{" "}
                      {formResponses.length}
                    </div>
                  </div>
                  {inspectedFormMeta.responderUri && (
                    <a
                      href={inspectedFormMeta.responderUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1"
                    >
                      <span>Open Responder Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {formResponses.length === 0 ? (
                  <p className="text-slate-400 italic">No recorded form responses yet.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {formResponses.slice(0, 10).map((r: any, idx: number) => (
                      <div
                        key={r.responseId || idx}
                        className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300"
                      >
                        <div>
                          Response ID: <span className="text-purple-300">{r.responseId}</span>
                        </div>
                        <div className="text-slate-500">
                          Submitted: {r.lastSubmittedTime || r.createTime || "Recorded"}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MANDATORY USER CONFIRMATION DIALOG FOR MUTATING / DESTRUCTIVE CALLS */}
      {/* =================================================================== */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-amber-500/60 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <AlertTriangle
                className={`w-6 h-6 shrink-0 ${
                  confirmModal.isDestructive ? "text-rose-400" : "text-amber-400"
                }`}
              />
              <h4 className="text-base font-bold text-white">{confirmModal.title}</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{confirmModal.description}</p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                disabled={isExecutingConfirm}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteConfirmedAction}
                disabled={isExecutingConfirm}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition cursor-pointer ${
                  confirmModal.isDestructive
                    ? "bg-rose-600 hover:bg-rose-500 text-white"
                    : "bg-amber-500 hover:bg-amber-400 text-slate-950"
                }`}
              >
                {isExecutingConfirm ? "Processing..." : confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
