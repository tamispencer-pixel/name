import React, { useState, useEffect } from "react";
import {
  Presentation,
  Play,
  Eye,
  Plus,
  RefreshCw,
  ExternalLink,
  Trash2,
  Maximize2,
  Minimize2,
  Search,
  Sparkles,
  Layers,
  FilePlus2,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldAlert,
  SlidersHorizontal,
  Bookmark
} from "lucide-react";
import { db, OperationType, handleFirestoreError } from "../lib/firebase";
import { collection, doc, setDoc, getDocs, query, orderBy, limit, serverTimestamp } from "firebase/firestore";

export interface GoogleSlidesBrowserProps {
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

interface DrivePresentationItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
}

interface SlideItemSummary {
  objectId: string;
  index: number;
  title: string;
  body: string;
  elementsCount: number;
}

export const GoogleSlidesBrowser: React.FC<GoogleSlidesBrowserProps> = ({
  accessToken,
  onLogin,
  onRequestConfirm,
  showMessage
}) => {
  const [presentations, setPresentations] = useState<DrivePresentationItem[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPresentation, setSelectedPresentation] = useState<DrivePresentationItem | null>(null);

  // Inspector and Review State
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [slidesSummary, setSlidesSummary] = useState<SlideItemSummary[]>([]);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [viewMode, setViewMode] = useState<"present" | "review">("present");
  const [isFullscreenViewer, setIsFullscreenViewer] = useState(false);

  // Creation State
  const [newTitle, setNewTitle] = useState("Second Chances Academy: Teen Talk, Expressions & Voices");
  const [isCreating, setIsCreating] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<"syllabus" | "planB" | "mou" | "custom">("syllabus");

  // Add Slide State
  const [newSlideHeadline, setNewSlideHeadline] = useState("Core Life Principle: Always Have a Plan B & Save");
  const [newSlideNotes, setNewSlideNotes] = useState(
    "Sam & Annita Wisdom: 'Get a job and always have something on the side. Keep your backup plan and save.'"
  );

  // Recent pinned presentations in Firestore
  const [pinnedPresentations, setPinnedPresentations] = useState<string[]>([]);

  // Load pinned presentations from Firestore when authenticated
  useEffect(() => {
    if (accessToken) {
      loadPinnedFromFirestore();
    }
  }, [accessToken]);

  const loadPinnedFromFirestore = async () => {
    try {
      const q = query(collection(db, "pinned_presentations"), orderBy("timestamp", "desc"), limit(10));
      const snapshot = await getDocs(q);
      const ids: string[] = [];
      snapshot.forEach((d) => ids.push(d.id));
      setPinnedPresentations(ids);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, "pinned_presentations");
      } catch {
        // Offline or permission gated
      }
    }
  };

  const togglePinInFirestore = async (item: DrivePresentationItem) => {
    try {
      const isPinned = pinnedPresentations.includes(item.id);
      if (isPinned) {
        setPinnedPresentations((prev) => prev.filter((id) => id !== item.id));
      } else {
        await setDoc(doc(db, "pinned_presentations", item.id), {
          title: item.name.slice(0, 150),
          presentationId: item.id,
          timestamp: serverTimestamp()
        });
        setPinnedPresentations((prev) => [item.id, ...prev]);
        showMessage("success", `Pinned "${item.name}" to quick-access registry.`);
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `pinned_presentations/${item.id}`);
      } catch {
        // local fallback
      }
      setPinnedPresentations((prev) =>
        prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [item.id, ...prev]
      );
    }
  };

  // Fetch Slides Presentations from Google Drive
  const fetchPresentations = async () => {
    if (!accessToken) return;
    setIsLoadingList(true);
    try {
      const q = encodeURIComponent("mimeType='application/vnd.google-apps.presentation' and trashed=false");
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=20&fields=files(id,name,mimeType,modifiedTime,webViewLink)&orderBy=modifiedTime desc`,
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to load Google Slides presentations.");
      const list: DrivePresentationItem[] = data.files || [];
      setPresentations(list);

      // Auto-select first deck if none selected
      if (!selectedPresentation && list.length > 0) {
        selectAndInspectPresentation(list[0]);
      }
    } catch (err: any) {
      showMessage("error", `Slides list error: ${err.message}`);
    } finally {
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchPresentations();
    }
  }, [accessToken]);

  // Inspect presentation structure via Google Slides API
  const selectAndInspectPresentation = async (item: DrivePresentationItem) => {
    setSelectedPresentation(item);
    if (!accessToken) return;
    setIsLoadingDetails(true);
    try {
      const res = await fetch(`https://slides.googleapis.com/v1/presentations/${item.id}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to load presentation slides structure.");

      const extracted: SlideItemSummary[] = (data.slides || []).map((slide: any, idx: number) => {
        let title = "";
        let body = "";
        const elementsCount = (slide.pageElements || []).length;

        (slide.pageElements || []).forEach((elem: any) => {
          const textRuns: string[] = [];
          (elem.shape?.text?.textElements || []).forEach((te: any) => {
            if (te.textRun?.content) {
              textRuns.push(te.textRun.content);
            }
          });
          const joined = textRuns.join("").trim();
          if (joined) {
            if (!title && (elem.shape?.shapeType === "TEXT_BOX" || elem.title || idx === 0)) {
              title = joined;
            } else {
              body += (body ? "\n" : "") + joined;
            }
          }
        });

        return {
          objectId: slide.objectId,
          index: idx + 1,
          title: title || `Slide ${idx + 1}`,
          body: body || "(Visual Layout or Graphic Element)",
          elementsCount
        };
      });

      setSlidesSummary(extracted);
      setActiveSlideIndex(0);
    } catch (err: any) {
      showMessage("error", `Inspect Slides: ${err.message}`);
      setSlidesSummary([]);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  // Create New Google Slides Deck
  const handleCreatePresentation = async () => {
    if (!accessToken) return onLogin();
    if (!newTitle.trim()) return;

    setIsCreating(true);
    try {
      const createRes = await fetch("https://slides.googleapis.com/v1/presentations", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ title: newTitle.trim() })
      });
      const created = await createRes.json();
      if (!createRes.ok) throw new Error(created.error?.message || "Failed to create presentation.");

      const presentationId = created.presentationId;

      // Seed initial slide content based on template
      const slide1Id = `slide_init_${Date.now()}`;
      const titleBoxId = `tb_title_${Date.now()}`;
      const bodyBoxId = `tb_body_${Date.now()}`;

      let initialTitleText = newTitle.trim();
      let initialBodyText =
        "A Place Where There's Hope (501c3)\nOversight: Founder & Executive Director\nOnline Meeting (By Appointment Only)\nPending / TBA: Regional Parks & Lennox Library";

      if (selectedTemplate === "planB") {
        initialTitleText = "Sam & Annita: Lessons For Life";
        initialBodyText =
          "Core Foundation:\n• 'Get a job and always have something on the side.'\n• Keep your backup plan (Plan B).\n• Save your resources.\n• Youth & Teen Empowerment: Real Skills for Real Futures.";
      } else if (selectedTemplate === "mou") {
        initialTitleText = "Community & County Outreach: HHS & Library MOU";
        initialBodyText =
          "Administrative Overview:\n• Formal MOU with Department of Human Health Services.\n• Lennox Library Teen Study & Regional Parks (Launched on the 14th).\n• Strictly By Appointment & Counselor Referral.";
      }

      // Add template slides via batchUpdate
      await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          requests: [
            {
              createSlide: {
                objectId: slide1Id,
                slideLayoutReference: { predefinedLayout: "BLANK" }
              }
            },
            {
              createShape: {
                objectId: titleBoxId,
                shapeType: "TEXT_BOX",
                elementProperties: {
                  pageObjectId: slide1Id,
                  size: { width: { magnitude: 620, unit: "PT" }, height: { magnitude: 70, unit: "PT" } },
                  transform: { scaleX: 1, scaleY: 1, translateX: 50, translateY: 40, unit: "PT" }
                }
              }
            },
            {
              insertText: {
                objectId: titleBoxId,
                insertionIndex: 0,
                text: initialTitleText
              }
            },
            {
              createShape: {
                objectId: bodyBoxId,
                shapeType: "TEXT_BOX",
                elementProperties: {
                  pageObjectId: slide1Id,
                  size: { width: { magnitude: 620, unit: "PT" }, height: { magnitude: 240, unit: "PT" } },
                  transform: { scaleX: 1, scaleY: 1, translateX: 50, translateY: 120, unit: "PT" }
                }
              }
            },
            {
              insertText: {
                objectId: bodyBoxId,
                insertionIndex: 0,
                text: initialBodyText
              }
            }
          ]
        })
      });

      showMessage("success", `Created presentation "${newTitle}" with initial slides!`);
      await fetchPresentations();
      const newDeckItem: DrivePresentationItem = {
        id: presentationId,
        name: newTitle.trim(),
        mimeType: "application/vnd.google-apps.presentation"
      };
      await selectAndInspectPresentation(newDeckItem);
    } catch (err: any) {
      showMessage("error", `Create Slides Deck: ${err.message}`);
    } finally {
      setIsCreating(false);
    }
  };

  // Add Slide to current presentation with Confirmation Modal
  const requestAddSlide = () => {
    if (!selectedPresentation) return;
    if (!newSlideHeadline.trim()) {
      showMessage("error", "Please provide a headline for the new slide.");
      return;
    }

    onRequestConfirm({
      title: `Add Slide to "${selectedPresentation.name}"?`,
      description: `You are about to insert a new slide with headline "${newSlideHeadline}" and notes into the presentation. This modifies the presentation in Google Drive.`,
      confirmLabel: "Confirm & Insert Slide",
      isDestructive: false,
      onConfirm: async () => {
        const slideId = `slide_user_${Date.now()}`;
        const titleBoxId = `tb_user_title_${Date.now()}`;
        const bodyBoxId = `tb_user_body_${Date.now()}`;

        const res = await fetch(
          `https://slides.googleapis.com/v1/presentations/${selectedPresentation.id}:batchUpdate`,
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
                    objectId: titleBoxId,
                    shapeType: "TEXT_BOX",
                    elementProperties: {
                      pageObjectId: slideId,
                      size: { width: { magnitude: 620, unit: "PT" }, height: { magnitude: 60, unit: "PT" } },
                      transform: { scaleX: 1, scaleY: 1, translateX: 50, translateY: 40, unit: "PT" }
                    }
                  }
                },
                {
                  insertText: {
                    objectId: titleBoxId,
                    insertionIndex: 0,
                    text: newSlideHeadline.trim()
                  }
                },
                {
                  createShape: {
                    objectId: bodyBoxId,
                    shapeType: "TEXT_BOX",
                    elementProperties: {
                      pageObjectId: slideId,
                      size: { width: { magnitude: 620, unit: "PT" }, height: { magnitude: 250, unit: "PT" } },
                      transform: { scaleX: 1, scaleY: 1, translateX: 50, translateY: 110, unit: "PT" }
                    }
                  }
                },
                {
                  insertText: {
                    objectId: bodyBoxId,
                    insertionIndex: 0,
                    text: `${newSlideNotes.trim()}\n\n— A Place Where There's Hope | Founder & Executive Director`
                  }
                }
              ]
            })
          }
        );

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error?.message || "Failed to add slide.");
        }

        showMessage("success", `Added slide "${newSlideHeadline}" successfully.`);
        await selectAndInspectPresentation(selectedPresentation);
      }
    });
  };

  // Delete Presentation with Confirmation Modal
  const requestDeletePresentation = (item: DrivePresentationItem) => {
    onRequestConfirm({
      title: `Permanently Delete Presentation "${item.name}"?`,
      description: `This action will permanently remove this Google Slides deck from your Google Drive. This cannot be undone.`,
      confirmLabel: "Delete Presentation",
      isDestructive: true,
      onConfirm: async () => {
        const res = await fetch(`https://www.googleapis.com/drive/v3/files/${item.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (!res.ok && res.status !== 204) {
          const errData = await res.json();
          throw new Error(errData.error?.message || "Failed to delete presentation.");
        }
        showMessage("success", `Deleted presentation "${item.name}".`);
        if (selectedPresentation?.id === item.id) {
          setSelectedPresentation(null);
          setSlidesSummary([]);
        }
        await fetchPresentations();
      }
    });
  };

  const filteredPresentations = presentations.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Browser Header Bar */}
      <div className="bg-slate-900/95 border border-amber-500/30 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0">
            <Presentation className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">Google Slides Presentation Browser</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                In-App Present & Review
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Present slideshows interactively, review slide element structure, and generate youth academy decks.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!accessToken ? (
            <button
              onClick={onLogin}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer"
            >
              Connect Google Account
            </button>
          ) : (
            <button
              onClick={fetchPresentations}
              disabled={isLoadingList}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
              title="Reload Slides"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingList ? "animate-spin text-amber-400" : ""}`} />
              <span>Refresh Decks</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Deck Selector (Left) + Presentation View/Presenter (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Create Deck & Browse Drive Presentations */}
        <div className="lg:col-span-4 space-y-4">
          {/* Create New Presentation Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5 font-mono uppercase">
                <FilePlus2 className="w-4 h-4 text-amber-400" />
                New Presentation
              </span>
              <span className="text-[10px] font-mono text-slate-400">OAuth Drive & Slides</span>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-medium text-slate-300">Choose Template Preset:</label>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <button
                  onClick={() => {
                    setSelectedTemplate("syllabus");
                    setNewTitle("Second Chances Academy: Teen Talk, Expressions & Voices");
                  }}
                  className={`p-2 rounded-lg border text-left cursor-pointer transition ${
                    selectedTemplate === "syllabus"
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-200"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="font-bold">Teen Talk Syllabus</div>
                  <div className="text-[9px] text-slate-400">Expressions & Voices</div>
                </button>
                <button
                  onClick={() => {
                    setSelectedTemplate("planB");
                    setNewTitle("Sam & Annita Wisdom: Keep Your Plan B & Save");
                  }}
                  className={`p-2 rounded-lg border text-left cursor-pointer transition ${
                    selectedTemplate === "planB"
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-200"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="font-bold">Plan B & Savings</div>
                  <div className="text-[9px] text-slate-400">Lessons for Life</div>
                </button>
                <button
                  onClick={() => {
                    setSelectedTemplate("mou");
                    setNewTitle("Lennox & Parks MOU Orientation (Pending/TBA)");
                  }}
                  className={`p-2 rounded-lg border text-left cursor-pointer transition ${
                    selectedTemplate === "mou"
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-200"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="font-bold">MOU Orientation</div>
                  <div className="text-[9px] text-slate-400">HHS & County Protocol</div>
                </button>
                <button
                  onClick={() => {
                    setSelectedTemplate("custom");
                    setNewTitle("Executive Director Presentation");
                  }}
                  className={`p-2 rounded-lg border text-left cursor-pointer transition ${
                    selectedTemplate === "custom"
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-200"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="font-bold">Custom Title</div>
                  <div className="text-[9px] text-slate-400">Blank Layout</div>
                </button>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-300 block mb-1">Presentation Title:</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Presentation title..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              onClick={handleCreatePresentation}
              disabled={isCreating || !newTitle.trim()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 shadow-lg"
            >
              {isCreating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Building Deck in Slides...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Create Google Slides Deck</span>
                </>
              )}
            </button>
          </div>

          {/* Presentation Library List */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white font-mono uppercase flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                Slides Library ({filteredPresentations.length})
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {pinnedPresentations.length} Pinned
              </span>
            </div>

            {/* Search Filter */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search presentations..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* List */}
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {isLoadingList ? (
                <div className="py-8 text-center text-xs text-slate-400 space-y-2">
                  <RefreshCw className="w-5 h-5 text-amber-400 animate-spin mx-auto" />
                  <p>Loading presentations from Google Drive...</p>
                </div>
              ) : filteredPresentations.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 space-y-2">
                  <Presentation className="w-8 h-8 mx-auto text-slate-600" />
                  <p>No Google Slides presentations found.</p>
                  <p className="text-[10px]">Create a new presentation above to get started!</p>
                </div>
              ) : (
                filteredPresentations.map((item) => {
                  const isSelected = selectedPresentation?.id === item.id;
                  const isPinned = pinnedPresentations.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border transition flex items-center justify-between gap-2.5 ${
                        isSelected
                          ? "bg-amber-950/40 border-amber-500/50 shadow-md"
                          : "bg-slate-950/60 border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <button
                        onClick={() => selectAndInspectPresentation(item)}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          {isPinned && <Bookmark className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />}
                          <span className="text-xs font-bold text-slate-100 truncate block">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400 font-mono">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>
                            {item.modifiedTime ? new Date(item.modifiedTime).toLocaleDateString() : "Google Slides"}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => togglePinInFirestore(item)}
                          className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                            isPinned
                              ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                              : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
                          }`}
                          title={isPinned ? "Unpin presentation" : "Pin presentation"}
                        >
                          <Bookmark className={`w-3 h-3 ${isPinned ? "fill-amber-400" : ""}`} />
                        </button>

                        {item.webViewLink && (
                          <a
                            href={item.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
                            title="Open in Google Slides editor"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}

                        <button
                          onClick={() => requestDeletePresentation(item)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-rose-400 border border-slate-700"
                          title="Delete Presentation (Confirmation Protected)"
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

        {/* Right Column: In-App Presentation Player & Structure Review */}
        <div className="lg:col-span-8 space-y-4">
          {selectedPresentation ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
              {/* Header Info & Mode Switcher */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">
                      Interactive Browser & Presenter
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-800 text-slate-300">
                      {slidesSummary.length} Slides
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white truncate max-w-lg mt-0.5">
                    {selectedPresentation.name}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {/* Mode Buttons */}
                  <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center gap-1">
                    <button
                      onClick={() => setViewMode("present")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        viewMode === "present"
                          ? "bg-amber-500 text-slate-950 shadow"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Present In-App</span>
                    </button>
                    <button
                      onClick={() => setViewMode("review")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        viewMode === "review"
                          ? "bg-amber-500 text-slate-950 shadow"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      <span>Review Structure</span>
                    </button>
                  </div>

                  {/* Open in Google Slides */}
                  <a
                    href={`https://docs.google.com/presentation/d/${selectedPresentation.id}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
                    title="Open Full Google Slides in New Tab"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  {/* Fullscreen Player Toggle */}
                  <button
                    onClick={() => setIsFullscreenViewer(!isFullscreenViewer)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                    title={isFullscreenViewer ? "Exit Fullscreen" : "Fullscreen Presenter"}
                  >
                    {isFullscreenViewer ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* VIEW MODE 1: In-App Presenter Player (Embedded Google Slides Viewer) */}
              {viewMode === "present" && (
                <div className="space-y-3">
                  <div
                    className={`relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-black transition-all ${
                      isFullscreenViewer ? "fixed inset-4 z-50 shadow-2xl h-[calc(100vh-2rem)]" : "aspect-video"
                    }`}
                  >
                    {isFullscreenViewer && (
                      <div className="absolute top-3 right-3 z-10">
                        <button
                          onClick={() => setIsFullscreenViewer(false)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900/90 text-white border border-slate-700 text-xs flex items-center gap-1.5"
                        >
                          <Minimize2 className="w-3.5 h-3.5" />
                          <span>Exit Fullscreen</span>
                        </button>
                      </div>
                    )}
                    <iframe
                      src={`https://docs.google.com/presentation/d/${selectedPresentation.id}/embed?start=false&loop=false&delayms=3000`}
                      className="w-full h-full border-0"
                      allowFullScreen
                      title={`Presenting: ${selectedPresentation.name}`}
                    />
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between text-xs text-slate-300 gap-2">
                    <div className="flex items-center gap-2">
                      <Play className="w-3.5 h-3.5 text-amber-400" />
                      <span>
                        <strong>In-App Presenter Live:</strong> Click slides above or use arrow keys/spacebar to navigate.
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      Multi-State 501(c)(3) Compliant Presenter
                    </span>
                  </div>
                </div>
              )}

              {/* VIEW MODE 2: Review Mode (Slide-by-Slide Content & Metadata Inspector) */}
              {viewMode === "review" && (
                <div className="space-y-4">
                  {isLoadingDetails ? (
                    <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                      <RefreshCw className="w-5 h-5 text-amber-400 animate-spin mx-auto" />
                      <p>Inspecting slides with Google Slides API...</p>
                    </div>
                  ) : slidesSummary.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-400">
                      No slides detected or presentation is blank. Add your first slide below!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      {/* Left: Slide selector strip */}
                      <div className="md:col-span-4 space-y-2 max-h-80 overflow-y-auto pr-1">
                        {slidesSummary.map((slide, idx) => (
                          <button
                            key={slide.objectId}
                            onClick={() => setActiveSlideIndex(idx)}
                            className={`w-full p-2.5 rounded-xl border text-left cursor-pointer transition flex items-center justify-between ${
                              activeSlideIndex === idx
                                ? "bg-amber-950/40 border-amber-500/50 text-white"
                                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <div className="text-[10px] font-mono font-bold text-amber-400">
                                Slide #{slide.index}
                              </div>
                              <div className="text-xs font-semibold truncate">{slide.title}</div>
                            </div>
                            <span className="text-[9px] font-mono text-slate-500">
                              {slide.elementsCount} elems
                            </span>
                          </button>
                        ))}
                      </div>

                      {/* Right: Slide text & notes inspector */}
                      <div className="md:col-span-8 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                        {slidesSummary[activeSlideIndex] && (
                          <>
                            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                              <span className="text-[10px] font-mono text-amber-400 uppercase font-bold">
                                Slide #{slidesSummary[activeSlideIndex].index} Details
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">
                                ID: {slidesSummary[activeSlideIndex].objectId}
                              </span>
                            </div>

                            <div className="space-y-1">
                              <div className="text-[10px] text-slate-400 uppercase font-bold font-mono">
                                Slide Headline:
                              </div>
                              <h4 className="text-sm font-bold text-white">
                                {slidesSummary[activeSlideIndex].title}
                              </h4>
                            </div>

                            <div className="space-y-1">
                              <div className="text-[10px] text-slate-400 uppercase font-bold font-mono">
                                Body Content & Bullet Points:
                              </div>
                              <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed max-h-40 overflow-y-auto">
                                {slidesSummary[activeSlideIndex].body}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Add New Slide Form (Mutating Action Protected with Confirmation Dialog) */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5 font-mono uppercase">
                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                    Add Slide to Current Deck
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    Confirmation Protected
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-medium text-slate-300 block mb-1">
                      New Slide Title / Topic:
                    </label>
                    <input
                      type="text"
                      value={newSlideHeadline}
                      onChange={(e) => setNewSlideHeadline(e.target.value)}
                      placeholder="e.g. Life Skills: Keep Your Plan B and Save"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-slate-300 block mb-1">
                      Slide Bullet Content / Wisdom:
                    </label>
                    <input
                      type="text"
                      value={newSlideNotes}
                      onChange={(e) => setNewSlideNotes(e.target.value)}
                      placeholder="e.g. Sam & Annita guidance, appointments only..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={requestAddSlide}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Insert Slide into Presentation</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-3">
              <Presentation className="w-12 h-12 text-amber-400/40 mx-auto" />
              <h4 className="text-sm font-bold text-white">Select a Presentation or Create One</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Select any Google Slides deck from the list on the left to start presenting directly within the application or review its slide elements.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
