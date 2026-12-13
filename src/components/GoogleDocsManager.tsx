import React, { useState, useEffect } from "react";
import {
  FileText,
  Plus,
  RefreshCw,
  ExternalLink,
  Trash2,
  Search,
  Eye,
  FileCode,
  Copy,
  Check,
  Clock,
  Bookmark,
  ShieldAlert,
  ChevronRight,
  BookOpen,
  Send,
  Sparkles
} from "lucide-react";
import { db, OperationType, handleFirestoreError } from "../lib/firebase";
import { collection, doc, setDoc, getDocs, query, orderBy, limit, serverTimestamp } from "firebase/firestore";

export interface GoogleDocsManagerProps {
  accessToken: string | null;
  onLogin: () => void;
  onRequestConfirm: (action: {
    title: string;
    description: string;
    confirmLabel: string;
    isDestructive?: boolean;
    onConfirm: () => Promise<void>;
  }) => void;
  showMessage: (type: "success" | "error", text: string) => void;
}

interface DriveDocItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export const GoogleDocsManager: React.FC<GoogleDocsManagerProps> = ({
  accessToken,
  onLogin,
  onRequestConfirm,
  showMessage
}) => {
  const [docsList, setDocsList] = useState<DriveDocItem[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDoc, setSelectedDoc] = useState<DriveDocItem | null>(null);

  // Inspector & Reader State
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [docContent, setDocContent] = useState("");
  const [docTitle, setDocTitle] = useState("");
  const [viewStyle, setViewStyle] = useState<"preview" | "reader">("preview");
  const [isCopied, setIsCopied] = useState(false);

  // Create Document State
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("Second Chances Academy: Teen Talk, Expressions & Voices Syllabus");
  const [selectedTemplate, setSelectedTemplate] = useState<"syllabus" | "mou" | "wisdom" | "counselor" | "blank">("syllabus");
  const [customBody, setCustomBody] = useState(
    "SECOND CHANCES ACADEMY: TEEN TALK, EXPRESSIONS & VOICES\nA Place Where There's Hope (501c3) — Multi-State Compliant\nOversight: Founder & Executive Director\n\nCore Philosophy:\nDedicated to Sam & Annita: 'Get a job and always have something on the side—keep your Plan B and save.'\n\nLocation Delivery & Appointments:\n• Primary Delivery: Online Meeting (By Appointment & Counselor Referral Only)\n• Community Centers & Regional Parks (Lennox Library Outreach Initiated 14th): Pending Official HHS & County MOU / To Be Announced (TBA).\n\nCurriculum Outline:\n1. Teen Talk: Overcoming Peer Pressure & Street Triggers\n2. Expressions: Creative Writing, Arts, & Safe Voice Outlets\n3. Financial Plan B: Saving Early & Building Self-Reliance\n"
  );

  // Append Section State
  const [appendSectionText, setAppendSectionText] = useState("");

  // Firestore Pinned Documents
  const [pinnedDocIds, setPinnedDocIds] = useState<string[]>([]);

  useEffect(() => {
    if (accessToken) {
      loadPinnedFromFirestore();
    }
  }, [accessToken]);

  const loadPinnedFromFirestore = async () => {
    try {
      const q = query(collection(db, "pinned_docs"), orderBy("timestamp", "desc"), limit(10));
      const snapshot = await getDocs(q);
      const ids: string[] = [];
      snapshot.forEach((d) => ids.push(d.id));
      setPinnedDocIds(ids);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, "pinned_docs");
      } catch {
        // Handled cleanly
      }
    }
  };

  const togglePinInFirestore = async (item: DriveDocItem) => {
    try {
      const isPinned = pinnedDocIds.includes(item.id);
      if (isPinned) {
        setPinnedDocIds((prev) => prev.filter((id) => id !== item.id));
      } else {
        await setDoc(doc(db, "pinned_docs", item.id), {
          title: item.name.slice(0, 150),
          docId: item.id,
          timestamp: serverTimestamp()
        });
        setPinnedDocIds((prev) => [item.id, ...prev]);
        showMessage("success", `Pinned "${item.name}" to quick-access documents.`);
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `pinned_docs/${item.id}`);
      } catch {
        // Non-blocking fallback
      }
      setPinnedDocIds((prev) =>
        prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [item.id, ...prev]
      );
    }
  };

  // Fetch Google Docs from Drive
  const fetchGoogleDocs = async () => {
    if (!accessToken) return;
    setIsLoadingList(true);
    try {
      const q = encodeURIComponent("mimeType='application/vnd.google-apps.document' and trashed=false");
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=25&fields=files(id,name,mimeType,modifiedTime,webViewLink)&orderBy=modifiedTime desc`,
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to list Google Docs.");
      const list: DriveDocItem[] = data.files || [];
      setDocsList(list);

      if (!selectedDoc && list.length > 0) {
        selectAndInspectDoc(list[0]);
      }
    } catch (err: any) {
      showMessage("error", `Google Docs list error: ${err.message}`);
    } finally {
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchGoogleDocs();
    }
  }, [accessToken]);

  // Read Doc Content via Google Docs API
  const selectAndInspectDoc = async (item: DriveDocItem) => {
    setSelectedDoc(item);
    if (!accessToken) return;
    setIsLoadingContent(true);
    try {
      const res = await fetch(`https://docs.googleapis.com/v1/documents/${item.id}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to fetch document content.");

      setDocTitle(data.title || item.name);

      let fullText = "";
      (data.body?.content || []).forEach((elem: any) => {
        if (elem.paragraph?.elements) {
          elem.paragraph.elements.forEach((pe: any) => {
            if (pe.textRun?.content) {
              fullText += pe.textRun.content;
            }
          });
        } else if (elem.table?.tableRows) {
          elem.table.tableRows.forEach((row: any) => {
            (row.tableCells || []).forEach((cell: any) => {
              (cell.content || []).forEach((cElem: any) => {
                (cElem.paragraph?.elements || []).forEach((pe: any) => {
                  if (pe.textRun?.content) fullText += pe.textRun.content;
                });
              });
            });
          });
        }
      });

      setDocContent(fullText.trim() || "(Document is currently blank)");
    } catch (err: any) {
      showMessage("error", `Inspect Doc: ${err.message}`);
      setDocContent("(Error loading document text from Google Docs API)");
    } finally {
      setIsLoadingContent(false);
    }
  };

  // Change Template Selection
  const applyTemplate = (tmpl: "syllabus" | "mou" | "wisdom" | "counselor" | "blank") => {
    setSelectedTemplate(tmpl);
    if (tmpl === "syllabus") {
      setNewTitle("Second Chances Academy: Teen Talk, Expressions & Voices Syllabus");
      setCustomBody(
        "SECOND CHANCES ACADEMY: TEEN TALK, EXPRESSIONS & VOICES\nA Place Where There's Hope (501c3) — Multi-State Compliant\nOversight: Founder & Executive Director\n\nCore Philosophy:\nDedicated to Sam & Annita: 'Get a job and always have something on the side—keep your Plan B and save.'\n\nLocation Delivery & Appointments:\n• Primary Delivery: Online Meeting (By Appointment & Counselor Referral Only)\n• Community Centers & Regional Parks (Lennox Library Outreach Initiated 14th): Pending Official HHS & County MOU / To Be Announced (TBA).\n\nCurriculum Outline:\n1. Teen Talk: Overcoming Peer Pressure & Street Triggers\n2. Expressions: Creative Writing, Arts, & Safe Voice Outlets\n3. Financial Plan B: Saving Early & Building Self-Reliance\n"
      );
    } else if (tmpl === "mou") {
      setNewTitle("Official Memorandum of Understanding (MOU) Request: Lennox & HHS");
      setCustomBody(
        "A PLACE WHERE THERE'S HOPE — MULTI-STATE 501(c)(3)\nOffice of the Founder & Executive Director\n\nMEMORANDUM OF UNDERSTANDING REQUEST\nTo: Department of Human Health Services & County Library Administration\nSubject: Educational & Youth Mentorship Sessions at Lennox Library & Regional Parks (Pending / TBA)\n\nFollowing our community kickoff in Lennox on the 14th, this letter serves as formal request to execute a cooperative agreement. All student sessions are strictly by appointment or counselor referral.\n"
      );
    } else if (tmpl === "wisdom") {
      setNewTitle("Lessons for Life: The Sam & Annita Life Skills Compendium");
      setCustomBody(
        "LESSONS FOR LIFE: PRACTICAL WISDOM FOR YOUTH AND ADULTS\nA Place Where There's Hope Academy\n\nFoundational Principle:\n'You told me to get a job and always give you a hustle, have something on the side. They need a little money, have your backup. Keep your plan B and save.'\n\nRules of Longevity:\n1. Never rely on a single income stream.\n2. Keep private personal matters private.\n3. Save consistently before spending on luxuries.\n"
      );
    } else if (tmpl === "counselor") {
      setNewTitle("Youth Intake & DCFS Counselor Referral Registry");
      setCustomBody(
        "DCFS & PROP 36 COUNSELOR REFERRAL LOG\nA Place Where There's Hope — Second Chances Academy\nConfidentiality Notice: Strictly by appointment and referral.\n\nIntake Protocols:\n• Counselor Agency / Department\n• Case Number & Referral Contact\n• Scheduled Session: Online Meeting Room (Appointment Only)\n• Off-Site Parks/Library: Marked Pending/TBA until final MOU.\n"
      );
    } else {
      setNewTitle("Untitled Google Doc");
      setCustomBody("");
    }
  };

  // Create Google Doc
  const handleCreateDoc = async () => {
    if (!accessToken) return onLogin();
    if (!newTitle.trim()) return;

    setIsCreating(true);
    try {
      const createRes = await fetch("https://docs.googleapis.com/v1/documents", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ title: newTitle.trim() })
      });
      const created = await createRes.json();
      if (!createRes.ok) throw new Error(created.error?.message || "Failed to create document.");

      const docId = created.documentId;

      // Insert initial body if provided
      if (customBody.trim()) {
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
                  text: customBody.trim() + "\n\n"
                }
              }
            ]
          })
        });
      }

      showMessage("success", `Created Google Doc "${newTitle}"!`);
      await fetchGoogleDocs();
      const newDocItem: DriveDocItem = {
        id: docId,
        name: newTitle.trim(),
        mimeType: "application/vnd.google-apps.document"
      };
      await selectAndInspectDoc(newDocItem);
    } catch (err: any) {
      showMessage("error", `Create Google Doc: ${err.message}`);
    } finally {
      setIsCreating(false);
    }
  };

  // Append Section with Confirmation Protected Flow
  const requestAppendSection = () => {
    if (!selectedDoc) return;
    if (!appendSectionText.trim()) {
      showMessage("error", "Please enter text to insert into the document.");
      return;
    }

    onRequestConfirm({
      title: `Insert Text into "${selectedDoc.name}"?`,
      description: `You are about to insert a new section into "${selectedDoc.name}". This will permanently modify this document in Google Drive.`,
      confirmLabel: "Confirm & Insert Text",
      isDestructive: false,
      onConfirm: async () => {
        const textToInsert = `\n\n[Addendum: ${new Date().toLocaleDateString()}]\n${appendSectionText.trim()}\n— A Place Where There's Hope | Founder & Executive Director\n`;
        const res = await fetch(`https://docs.googleapis.com/v1/documents/${selectedDoc.id}:batchUpdate`, {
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
                  text: textToInsert
                }
              }
            ]
          })
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error?.message || "Failed to insert text into Google Doc.");
        }

        setAppendSectionText("");
        showMessage("success", `Inserted text into "${selectedDoc.name}"!`);
        await selectAndInspectDoc(selectedDoc);
      }
    });
  };

  // Delete Document with Confirmation Modal
  const requestDeleteDoc = (item: DriveDocItem) => {
    onRequestConfirm({
      title: `Permanently Delete "${item.name}"?`,
      description: `This action will permanently remove this Google Doc from your Google Drive account. This action cannot be undone.`,
      confirmLabel: "Delete Document",
      isDestructive: true,
      onConfirm: async () => {
        const res = await fetch(`https://www.googleapis.com/drive/v3/files/${item.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (!res.ok && res.status !== 204) {
          const errData = await res.json();
          throw new Error(errData.error?.message || "Failed to delete Google Doc.");
        }
        showMessage("success", `Deleted "${item.name}".`);
        if (selectedDoc?.id === item.id) {
          setSelectedDoc(null);
          setDocContent("");
        }
        await fetchGoogleDocs();
      }
    });
  };

  const copyTextToClipboard = () => {
    if (!docContent) return;
    navigator.clipboard.writeText(docContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    showMessage("success", "Copied document content to clipboard.");
  };

  const filteredDocs = docsList.filter((d) => d.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-slate-900/95 border border-blue-500/30 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">Google Docs Manager</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Drive & Docs API
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              List, view in-app, read structured text, and draft new Google Docs for Syllabi, MOUs, and Counselor records.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!accessToken ? (
            <button
              onClick={onLogin}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition cursor-pointer"
            >
              Connect Google Account
            </button>
          ) : (
            <button
              onClick={fetchGoogleDocs}
              disabled={isLoadingList}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
              title="Reload Google Docs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingList ? "animate-spin text-blue-400" : ""}`} />
              <span>Refresh Docs</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid: Create/List Docs (Left) + Document Viewer/Editor (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Create New Doc & Recent Drive Docs */}
        <div className="lg:col-span-5 space-y-4">
          {/* Create Document Box */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5 font-mono uppercase">
                <Plus className="w-4 h-4 text-blue-400" />
                Create New Google Doc
              </span>
              <span className="text-[10px] font-mono text-slate-400">OAuth Drive & Docs</span>
            </div>

            {/* Template Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-slate-300">Select Template Preset:</label>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <button
                  onClick={() => applyTemplate("syllabus")}
                  className={`p-2 rounded-lg border text-left cursor-pointer transition ${
                    selectedTemplate === "syllabus"
                      ? "bg-blue-500/20 border-blue-500/50 text-blue-200"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="font-bold">Teen Talk Syllabus</div>
                  <div className="text-[9px] text-slate-400">Expressions & Voices</div>
                </button>
                <button
                  onClick={() => applyTemplate("mou")}
                  className={`p-2 rounded-lg border text-left cursor-pointer transition ${
                    selectedTemplate === "mou"
                      ? "bg-blue-500/20 border-blue-500/50 text-blue-200"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="font-bold">HHS & Lennox MOU</div>
                  <div className="text-[9px] text-slate-400">Pending / TBA Letter</div>
                </button>
                <button
                  onClick={() => applyTemplate("wisdom")}
                  className={`p-2 rounded-lg border text-left cursor-pointer transition ${
                    selectedTemplate === "wisdom"
                      ? "bg-blue-500/20 border-blue-500/50 text-blue-200"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="font-bold">Sam & Annita Wisdom</div>
                  <div className="text-[9px] text-slate-400">Plan B & Savings Guide</div>
                </button>
                <button
                  onClick={() => applyTemplate("counselor")}
                  className={`p-2 rounded-lg border text-left cursor-pointer transition ${
                    selectedTemplate === "counselor"
                      ? "bg-blue-500/20 border-blue-500/50 text-blue-200"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="font-bold">Counselor Referral</div>
                  <div className="text-[9px] text-slate-400">DCFS / Prop 36 Log</div>
                </button>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-300 block mb-1">Document Title:</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Document title..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-300 block mb-1">
                Initial Document Content:
              </label>
              <textarea
                rows={3}
                value={customBody}
                onChange={(e) => setCustomBody(e.target.value)}
                placeholder="Initial text to insert into the document..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 placeholder-slate-500 font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={handleCreateDoc}
              disabled={isCreating || !newTitle.trim()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:opacity-50 text-white font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 shadow-lg"
            >
              {isCreating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Creating Document in Drive...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Create Google Doc</span>
                </>
              )}
            </button>
          </div>

          {/* Documents List */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white font-mono uppercase flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                Google Docs List ({filteredDocs.length})
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {pinnedDocIds.length} Pinned
              </span>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Doc Items */}
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {isLoadingList ? (
                <div className="py-8 text-center text-xs text-slate-400 space-y-2">
                  <RefreshCw className="w-5 h-5 text-blue-400 animate-spin mx-auto" />
                  <p>Loading documents from Google Drive...</p>
                </div>
              ) : filteredDocs.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 space-y-2">
                  <FileText className="w-8 h-8 mx-auto text-slate-600" />
                  <p>No Google Docs found.</p>
                  <p className="text-[10px]">Create a new document above to get started!</p>
                </div>
              ) : (
                filteredDocs.map((item) => {
                  const isSelected = selectedDoc?.id === item.id;
                  const isPinned = pinnedDocIds.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border transition flex items-center justify-between gap-2.5 ${
                        isSelected
                          ? "bg-blue-950/40 border-blue-500/50 shadow-md"
                          : "bg-slate-950/60 border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <button
                        onClick={() => selectAndInspectDoc(item)}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          {isPinned && <Bookmark className="w-3 h-3 text-blue-400 fill-blue-400 shrink-0" />}
                          <span className="text-xs font-bold text-slate-100 truncate block">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400 font-mono">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>
                            {item.modifiedTime ? new Date(item.modifiedTime).toLocaleDateString() : "Google Doc"}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => togglePinInFirestore(item)}
                          className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                            isPinned
                              ? "bg-blue-500/20 border-blue-500/40 text-blue-300"
                              : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
                          }`}
                          title={isPinned ? "Unpin document" : "Pin document"}
                        >
                          <Bookmark className={`w-3 h-3 ${isPinned ? "fill-blue-400" : ""}`} />
                        </button>

                        {item.webViewLink && (
                          <a
                            href={item.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700"
                            title="Open in Google Docs editor"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}

                        <button
                          onClick={() => requestDeleteDoc(item)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-rose-400 border border-slate-700"
                          title="Delete Document (Confirmation Protected)"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: View & Edit Active Google Doc */}
        <div className="lg:col-span-7 space-y-4">
          {selectedDoc ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
              {/* Document Header & Viewer Switcher */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="min-w-0">
                  <span className="text-[10px] font-mono uppercase text-blue-400 font-bold block">
                    Active Document Viewer
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white truncate max-w-lg mt-0.5">
                    {selectedDoc.name}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {/* View Style Switcher */}
                  <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center gap-1">
                    <button
                      onClick={() => setViewStyle("preview")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        viewStyle === "preview"
                          ? "bg-blue-600 text-white shadow"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      <span>Live In-App View</span>
                    </button>
                    <button
                      onClick={() => setViewStyle("reader")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        viewStyle === "reader"
                          ? "bg-blue-600 text-white shadow"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <FileCode className="w-3 h-3" />
                      <span>Text Reader</span>
                    </button>
                  </div>

                  {/* Open in Google Docs */}
                  <a
                    href={`https://docs.google.com/document/d/${selectedDoc.id}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700"
                    title="Open Full Google Docs in New Tab"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* VIEW STYLE 1: Live In-App Document Preview (iframe) */}
              {viewStyle === "preview" && (
                <div className="space-y-3">
                  <div className="w-full h-[440px] rounded-2xl overflow-hidden border border-slate-800 bg-white">
                    <iframe
                      src={`https://docs.google.com/document/d/${selectedDoc.id}/preview`}
                      className="w-full h-full border-0"
                      title={`Preview: ${selectedDoc.name}`}
                    />
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <Eye className="w-3.5 h-3.5 text-blue-400" />
                      <span>
                        <strong>In-App Preview Live:</strong> Review layout, tables, formatting, and fonts directly.
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      Multi-State 501(c)(3) Compliant
                    </span>
                  </div>
                </div>
              )}

              {/* VIEW STYLE 2: Structured Text Reader */}
              {viewStyle === "reader" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono text-[10px]">
                      Extracted via Google Docs REST API • {docContent.split(/\s+/).filter(Boolean).length} words
                    </span>
                    <button
                      onClick={copyTextToClipboard}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer"
                    >
                      {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{isCopied ? "Copied!" : "Copy Text"}</span>
                    </button>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 max-h-[400px] overflow-y-auto font-mono text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                    {isLoadingContent ? (
                      <div className="py-12 text-center text-slate-400 space-y-2">
                        <RefreshCw className="w-5 h-5 text-blue-400 animate-spin mx-auto" />
                        <p>Extracting document content from Google Docs API...</p>
                      </div>
                    ) : (
                      docContent
                    )}
                  </div>
                </div>
              )}

              {/* Append Section to Doc (Confirmation Protected) */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5 font-mono uppercase">
                    <Send className="w-3.5 h-3.5 text-emerald-400" />
                    Insert Section / Addendum into Doc
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    Confirmation Protected
                  </span>
                </div>

                <div>
                  <textarea
                    rows={3}
                    value={appendSectionText}
                    onChange={(e) => setAppendSectionText(e.target.value)}
                    placeholder="Enter counselor notes, updated appointment dates, or syllabus addendum to prepend into this document..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={requestAppendSection}
                    disabled={!appendSectionText.trim()}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Insert Section into Google Doc</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-3">
              <FileText className="w-12 h-12 text-blue-400/40 mx-auto" />
              <h4 className="text-sm font-bold text-white">Select a Google Doc or Create One</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Select any Google Doc from your Google Drive list on the left to preview it directly or read its structured text.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
