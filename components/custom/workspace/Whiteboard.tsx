"use client";

import dynamic from "next/dynamic";
import "@excalidraw/excalidraw/index.css";
import axios from "axios";
import { useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Smile, Sparkle, StickyNote } from "lucide-react";
import {
  WORKSPACE_EVENTS,
  dispatchWorkspaceEvent,
  type WorkspaceExportFormat,
} from "@/lib/workspace-events";
import AIFloatingSidebar from "./AIFloatingSidebar";

const Excalidraw = dynamic(
  async () => (await import("@excalidraw/excalidraw")).Excalidraw,
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center">
        Loading canvas...
      </div>
    ),
  }
);

type Skeleton = Record<string, unknown>;

type Permission = "owner" | "edit" | "view";

type WhiteboardProps = {
  projectId?: string;
  shareToken?: string;
  permission?: Permission;
  fullHeight?: boolean;
};

type Collaborator = {
  clientId: string;
  name: string;
  color: string;
  pointer: {
    x: number;
    y: number;
    tool: "pointer" | "laser";
    button: "up" | "down";
  } | null;
};

type SaveStatus = "idle" | "saving" | "saved" | "error" | "view-only";

let excalidrawModule: Promise<typeof import("@excalidraw/excalidraw")> | null =
  null;

const loadExcalidraw = () =>
  (excalidrawModule ??= import("@excalidraw/excalidraw"));

const PRESENCE_COLORS = [
  "#6366f1",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#ef4444",
  "#8b5cf6",
  "#84cc16",
];

const GUEST_ADJECTIVES = [
  "Brave",
  "Calm",
  "Clever",
  "Curious",
  "Eager",
  "Gentle",
  "Happy",
  "Kind",
  "Lively",
  "Quiet",
];

const GUEST_NOUNS = [
  "Otter",
  "Falcon",
  "Panda",
  "Fox",
  "Dolphin",
  "Tiger",
  "Koala",
  "Wolf",
  "Heron",
  "Lynx",
];

function hashString(value: string) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }

  return Math.abs(hash);
}

function guestIdentity() {
  const key = "looma-guest-identity";
  const stored = localStorage.getItem(key);

  if (stored) {
    try {
      const parsed = JSON.parse(stored) as { name: string; color: string };
      if (parsed?.name && parsed?.color) return parsed;
    } catch {
      // Corrupt value; regenerate below.
    }
  }

  const identity = {
    name: `${GUEST_ADJECTIVES[Math.floor(Math.random() * GUEST_ADJECTIVES.length)]} ${
      GUEST_NOUNS[Math.floor(Math.random() * GUEST_NOUNS.length)]
    }`,
    color: PRESENCE_COLORS[Math.floor(Math.random() * PRESENCE_COLORS.length)],
  };

  localStorage.setItem(key, JSON.stringify(identity));
  return identity;
}

function clientIdentity() {
  const key = "looma-client-id";
  const stored = localStorage.getItem(key);

  if (stored) return stored;

  const id = crypto.randomUUID();
  localStorage.setItem(key, id);
  return id;
}

const sceneKey = (elements: readonly any[]) =>
  elements
    .map((element) => `${element.id}:${element.version}:${element.versionNonce}`)
    .join("|");

const cleanAppState = (appState: any) => ({
  viewBackgroundColor: appState?.viewBackgroundColor,
  gridSize: appState?.gridSize,
});

/** Excalidraw's binding pass nudges arrow points off [0,0]; snap the origin back. */
function normalizeLinearElements(converted: any[]) {
  return converted.map((element: any) => {
    if (element.type !== "arrow" && element.type !== "line") {
      return element;
    }

    const points: number[][] = Array.isArray(element.points)
      ? element.points
      : [];

    if (points.length < 2) {
      return {
        ...element,
        points: [
          [0, 0],
          [element.width || 120, element.height || 0],
        ],
      };
    }

    const [offsetX, offsetY] = points[0];

    if (offsetX === 0 && offsetY === 0) return element;

    return {
      ...element,
      x: element.x + offsetX,
      y: element.y + offsetY,
      points: points.map(([x, y]) => [x - offsetX, y - offsetY]),
    };
  });
}

/** Drops new items to the right of the current scene instead of stacking at 0,0. */
function nextFreeSpot(elements: any[], gap = 80) {
  if (!elements.length) return { x: 0, y: 0 };

  const right = Math.max(
    ...elements.map((el) => (el.x ?? 0) + (el.width ?? 0))
  );
  const top = Math.min(...elements.map((el) => el.y ?? 0));

  return { x: right + gap, y: top };
}

const EMOJIS = [
  "✅", "❌", "⚠️", "💡", "🚀", "🎯", "📌", "🔥",
  "⚙️", "📝", "📊", "📈", "🔒", "🐛", "🧪", "👥",
  "⏰", "🗂️", "💬", "👍", "👎", "🎉", "🧠", "🔍",
];

const Whiteboard = ({
  projectId,
  shareToken,
  permission = "owner",
  fullHeight = false,
}: WhiteboardProps) => {
  const [excalidrawAPI, setExcalidrawAPI] = useState<any>(null);
  const params = useParams<{ projectid?: string }>();
  const boardId = projectId ?? params?.projectid;
  const readOnly = permission === "view";

  const { user } = useUser();
  const { resolvedTheme } = useTheme();
  const canvasTheme = resolvedTheme === "dark" ? "dark" : "light";

  const saveTimeRef = useRef<any>(null);
  const lastUpdatedRef = useRef<string | null>(null);
  const lastSavedKeyRef = useRef<string>("");
  const applyingRemoteRef = useRef(false);
  const hydratingRef = useRef(false);
  const filesRef = useRef<Record<string, any>>({});
  const persistRef = useRef<(() => Promise<void>) | null>(null);
  const exportSceneRef = useRef<
    ((format: WorkspaceExportFormat) => Promise<void>) | null
  >(null);
  const clientIdRef = useRef<string>("");
  const guestRef = useRef<{ name: string; color: string } | null>(null);
  const identityRef = useRef<{ name: string; color: string }>({
    name: "Guest",
    color: PRESENCE_COLORS[0],
  });
  const lastCursorSentRef = useRef(0);

  const [loaded, setLoaded] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(
    readOnly ? "view-only" : "idle"
  );
  const [ShowAISidebar, setShowAISidebar] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const appendSkeletons = async (
    skeletons: Skeleton[],
    options?: { fit?: boolean }
  ) => {
    const api = excalidrawAPI as any;
    if (!api) return false;

    const { convertToExcalidrawElements } = await loadExcalidraw();
    const elements = normalizeLinearElements(
      convertToExcalidrawElements(skeletons as any)
    );

    if (elements.length === 0) return false;

    const existing = api.getSceneElements?.() ?? [];
    api.updateScene({ elements: [...existing, ...elements] });

    if (options?.fit) {
      api.scrollToContent?.(elements, { fitToContent: true });
    }

    return true;
  };

  const insertEmoji = async (emoji: string) => {
    setEmojiOpen(false);

    const api = excalidrawAPI as any;
    const spot = nextFreeSpot(api?.getSceneElements?.() ?? []);

    const added = await appendSkeletons([
      {
        type: "text",
        x: spot.x,
        y: spot.y,
        width: 48,
        height: 48,
        text: emoji,
        fontSize: 40,
        fontFamily: 1,
        strokeColor: "#1e1e1e",
      },
    ]);

    if (added) {
      toast.add({ type: "success", title: `${emoji} added to canvas` });
    }
  };

  const insertNote = async () => {
    const api = excalidrawAPI as any;
    const spot = nextFreeSpot(api?.getSceneElements?.() ?? []);

    const added = await appendSkeletons([
      {
        type: "rectangle",
        x: spot.x,
        y: spot.y,
        width: 240,
        height: 160,
        backgroundColor: "#fff3bf",
        fillStyle: "solid",
        strokeColor: "#e8b923",
        strokeWidth: 1,
        roundness: { type: 3 },
        label: {
          text: "Note",
          fontSize: 18,
          textAlign: "left",
          verticalAlign: "top",
        },
      },
    ]);

    if (added) {
      toast.add({
        type: "success",
        title: "Note added",
        description: "Double-click the note to edit its text.",
      });
    }
  };

  const handleGenerate = async ({
    mode,
    prompt,
    instruction,
  }: {
    mode: string;
    prompt: string;
    instruction: string;
  }) => {
    setIsGenerating(true);

    try {
      const { data } = await axios.post("/api/ai", {
        mode,
        prompt,
        instruction,
      });

      if (!excalidrawAPI) throw new Error("The canvas is not ready yet.");

      const added = await appendSkeletons(data.elements ?? [], {
        fit: true,
      });

      if (!added) {
        throw new Error("The model returned no drawable elements.");
      }

      let docSaved = false;

      if (data.doc && boardId) {
        try {
          await axios.post("/api/docs", {
            projectId: boardId,
            token: shareToken,
            title: data.doc.title,
            markdown: data.doc.markdown,
          });

          docSaved = true;
          dispatchWorkspaceEvent(WORKSPACE_EVENTS.docUpdated);
        } catch {
          // The diagram is still useful without the companion doc.
        }
      }

      const creditsLabel =
        typeof data.credits === "number"
          ? `${data.credits} credit${data.credits === 1 ? "" : "s"} left`
          : null;

      toast.add({
        type: "success",
        title: docSaved ? "Diagram and doc added" : "Diagram added",
        description: [docSaved ? "Open the Doc tab to read it." : null, creditsLabel]
          .filter(Boolean)
          .join(" "),
      });
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? (error.response?.data?.message ??
          "The diagram could not be generated.")
        : error instanceof Error
          ? error.message
          : "The diagram could not be generated.";

      toast.add({
        type: "error",
        title: "Generation failed",
        description: message,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const persist = useCallback(async () => {
    const api = excalidrawAPI as any;

    if (!api || !boardId || !loaded || readOnly) return;

    const elements = api.getSceneElements();
    const key = sceneKey(elements);

    if (key === lastSavedKeyRef.current) return;

    setSaveStatus("saving");

    try {
      const { data } = await axios.post("/api/whiteboard", {
        projectId: boardId,
        token: shareToken,
        elements,
        appState: cleanAppState(api.getAppState()),
        files: filesRef.current ?? {},
      });

      lastSavedKeyRef.current = key;
      lastUpdatedRef.current = data.updatedAt ?? lastUpdatedRef.current;
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  }, [boardId, excalidrawAPI, loaded, readOnly, shareToken]);

  persistRef.current = persist;

  const scheduleSave = useCallback(() => {
    if (saveTimeRef.current) clearTimeout(saveTimeRef.current);

    saveTimeRef.current = setTimeout(() => {
      persistRef.current?.();
    }, 1200);
  }, []);

  const handleCanvasChange = (
    elements: readonly any[],
    appState: any,
    files: any
  ) => {
    filesRef.current = files ?? {};

    if (hydratingRef.current || applyingRemoteRef.current || readOnly) return;

    scheduleSave();
  };

  // Load the saved scene once the canvas is ready.
  useEffect(() => {
    if (!excalidrawAPI || !boardId) return;

    let cancelled = false;
    hydratingRef.current = true;

    (async () => {
      try {
        const { data } = await axios.get("/api/whiteboard", {
          params: { projectId: boardId, token: shareToken },
        });

        if (cancelled) return;

        const { restore } = await loadExcalidraw();
        const scene = restore(
          {
            elements: data.elements ?? [],
            appState: data.appState ?? {},
            files: data.files ?? {},
          },
          null,
          null
        );

        excalidrawAPI.updateScene({
          elements: scene.elements,
          appState: scene.appState,
        });

        if (Object.keys(scene.files).length) {
          excalidrawAPI.addFiles(Object.values(scene.files));
        }

        filesRef.current = scene.files;
        lastUpdatedRef.current = data.updatedAt ?? null;
        lastSavedKeyRef.current = sceneKey(scene.elements);
        setLoaded(true);
        setSaveStatus(readOnly ? "view-only" : "saved");

        if (scene.elements.length) {
          excalidrawAPI.scrollToContent(scene.elements, {
            fitToContent: true,
          });
        }
      } catch (error) {
        if (cancelled) return;

        const message = axios.isAxiosError(error)
          ? (error.response?.data?.error ?? "Could not load this board.")
          : "Could not load this board.";

        toast.add({ type: "error", title: "Board not loaded", description: message });
        setLoaded(true);
      } finally {
        window.setTimeout(() => {
          hydratingRef.current = false;
        }, 400);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [excalidrawAPI, boardId, readOnly, shareToken]);

  // Poll for remote changes and reconcile them into the local scene.
  useEffect(() => {
    if (!loaded || !excalidrawAPI || !boardId) return;

    let cancelled = false;

    const tick = async () => {
      if (cancelled || document.hidden) return;

      try {
        const { data } = await axios.get("/api/whiteboard", {
          params: { projectId: boardId, token: shareToken },
        });

        if (cancelled || !data.updatedAt) return;
        if (data.updatedAt === lastUpdatedRef.current) return;

        lastUpdatedRef.current = data.updatedAt;

        const { reconcileElements, restore, CaptureUpdateAction } =
          await loadExcalidraw();

        const remote = restore(
          {
            elements: data.elements ?? [],
            appState: {},
            files: data.files ?? {},
          },
          null,
          null
        );

        const local = excalidrawAPI.getSceneElements();
        const reconciled = reconcileElements(
          local,
          remote.elements as any,
          excalidrawAPI.getAppState()
        );

        applyingRemoteRef.current = true;
        excalidrawAPI.updateScene({
          elements: reconciled,
          captureUpdate: CaptureUpdateAction.NEVER,
        });

        if (Object.keys(remote.files).length) {
          filesRef.current = { ...filesRef.current, ...remote.files };
          excalidrawAPI.addFiles(Object.values(remote.files));
        }

        window.setTimeout(() => {
          applyingRemoteRef.current = false;
        }, 300);
      } catch {
        // Polling errors are transient; the next tick retries.
      }
    };

    const interval = window.setInterval(tick, 1500);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [excalidrawAPI, boardId, loaded, shareToken]);

  // Manual save plus file actions from the workspace navigation.
  useEffect(() => {
    const handleSave = () => {
      if (saveTimeRef.current) clearTimeout(saveTimeRef.current);
      persistRef.current?.();
    };

    const handleImport = () => {
      if (!readOnly) fileInputRef.current?.click();
    };

    const handleExport = (event: Event) => {
      const format = (
        event as CustomEvent<{ format?: WorkspaceExportFormat }>
      ).detail?.format;

      if (format === "json" || format === "png" || format === "svg") {
        exportSceneRef.current?.(format);
      }
    };

    window.addEventListener(WORKSPACE_EVENTS.save, handleSave);
    window.addEventListener(WORKSPACE_EVENTS.importScene, handleImport);
    window.addEventListener(WORKSPACE_EVENTS.exportScene, handleExport);

    return () => {
      window.removeEventListener(WORKSPACE_EVENTS.save, handleSave);
      window.removeEventListener(WORKSPACE_EVENTS.importScene, handleImport);
      window.removeEventListener(WORKSPACE_EVENTS.exportScene, handleExport);
    };
  }, [readOnly]);

  // Share presence and save state with the workspace navigation.
  useEffect(() => {
    dispatchWorkspaceEvent(WORKSPACE_EVENTS.presence, collaborators);
  }, [collaborators]);

  useEffect(() => {
    dispatchWorkspaceEvent(WORKSPACE_EVENTS.status, {
      status: saveStatus,
      loaded,
    });
  }, [saveStatus, loaded]);

  // Presence: heartbeat plus a collaborator list.
  useEffect(() => {
    if (!boardId) return;

    clientIdRef.current = clientIdentity();
    guestRef.current = guestIdentity();

    let cancelled = false;

    const identity = () => {
      const value =
        permission === "owner" && user?.fullName
          ? {
              name: user.fullName,
              color:
                PRESENCE_COLORS[
                  hashString(clientIdRef.current) % PRESENCE_COLORS.length
                ],
            }
          : (guestRef.current ?? {
              name: "Guest",
              color: PRESENCE_COLORS[0],
            });

      identityRef.current = value;
      return value;
    };

    const beat = async () => {
      const { name, color } = identity();

      try {
        await axios.post("/api/presence", {
          projectId: boardId,
          token: shareToken,
          clientId: clientIdRef.current,
          name,
          color,
        });
      } catch {
        // Presence is best-effort.
      }
    };

    const pull = async () => {
      try {
        const { data } = await axios.get("/api/presence", {
          params: { projectId: boardId, token: shareToken },
        });

        if (!cancelled) setCollaborators(data.collaborators ?? []);
      } catch {
        // Presence is best-effort.
      }
    };

    beat();
    pull();

    const beatTimer = window.setInterval(beat, 8000);
    const pullTimer = window.setInterval(pull, 2000);

    return () => {
      cancelled = true;
      clearInterval(beatTimer);
      clearInterval(pullTimer);
      axios
        .delete("/api/presence", {
          data: { projectId: boardId, clientId: clientIdRef.current },
        })
        .catch(() => {});
    };
  }, [boardId, permission, shareToken, user?.fullName]);

  // Cursor presence: throttled pointer updates, plus cursor rendering.
  const sendPointer = (pointer: Collaborator["pointer"] | null) => {
    if (!boardId || !clientIdRef.current) return;

    const { name, color } = identityRef.current;

    axios
      .post("/api/presence", {
        projectId: boardId,
        token: shareToken,
        clientId: clientIdRef.current,
        name,
        color,
        pointer,
      })
      .catch(() => {});
  };

  const handlePointerUpdate = ({
    pointer,
    button,
  }: {
    pointer: { x: number; y: number; tool: "pointer" | "laser" };
    button: "up" | "down";
  }) => {
    const now = performance.now();
    if (now - lastCursorSentRef.current < 150) return;
    lastCursorSentRef.current = now;

    sendPointer({
      x: pointer.x,
      y: pointer.y,
      tool: pointer.tool,
      button,
    });
  };

  useEffect(() => {
    if (!excalidrawAPI) return;

    const map = new Map<string, any>();

    collaborators.forEach((collaborator) => {
      if (collaborator.clientId === clientIdRef.current) return;
      if (!collaborator.pointer) return;

      map.set(collaborator.clientId, {
        pointer: {
          x: collaborator.pointer.x,
          y: collaborator.pointer.y,
          tool: collaborator.pointer.tool,
        },
        button: collaborator.pointer.button,
        username: collaborator.name,
        color: {
          background: collaborator.color,
          stroke: collaborator.color,
        },
      });
    });

    excalidrawAPI.updateScene({ collaborators: map });
  }, [collaborators, excalidrawAPI]);

  const exportScene = async (format: "json" | "png" | "svg") => {
    const api = excalidrawAPI as any;
    if (!api) return;

    const { exportToBlob, exportToSvg, serializeAsJSON } =
      await loadExcalidraw();

    const elements = api.getSceneElements();
    const appState = api.getAppState();
    const files = filesRef.current ?? {};
    const name = "looma-board";

    const download = (blob: Blob, filename: string) => {
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
    };

    try {
      if (format === "json") {
        download(
          new Blob(
            [serializeAsJSON(elements, appState, files, "local")],
            { type: "application/json" }
          ),
          `${name}.excalidraw`
        );
      } else if (format === "png") {
        const blob = await exportToBlob({
          elements,
          appState,
          files,
          mimeType: "image/png",
          exportPadding: 20,
        } as any);
        download(blob, `${name}.png`);
      } else {
        const svg = await exportToSvg({
          elements,
          appState,
          files,
        } as any);
        download(
          new Blob([svg.outerHTML], { type: "image/svg+xml" }),
          `${name}.svg`
        );
      }

      toast.add({ type: "success", title: `Exported ${format.toUpperCase()}` });
    } catch {
      toast.add({ type: "error", title: "Export failed" });
    }
  };

  exportSceneRef.current = exportScene;

  const importScene = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || !excalidrawAPI || readOnly) return;

    try {
      const { loadFromBlob } = await loadExcalidraw();
      const scene = await loadFromBlob(
        file,
        excalidrawAPI.getAppState(),
        excalidrawAPI.getSceneElements()
      );

      applyingRemoteRef.current = true;
      excalidrawAPI.updateScene({
        elements: scene.elements,
        appState: scene.appState,
      });

      if (Object.keys(scene.files).length) {
        filesRef.current = { ...filesRef.current, ...scene.files };
        excalidrawAPI.addFiles(Object.values(scene.files));
      }

      if (scene.elements.length) {
        excalidrawAPI.scrollToContent(scene.elements, {
          fitToContent: true,
        });
      }

      window.setTimeout(() => {
        applyingRemoteRef.current = false;
        persistRef.current?.();
      }, 400);

      toast.add({ type: "success", title: "Scene imported" });
    } catch {
      toast.add({
        type: "error",
        title: "Import failed",
        description: "Use an .excalidraw or Excalidraw JSON file.",
      });
    }
  };

  return (
    <div
      className="relative"
      style={{ height: fullHeight ? "100%" : "90vh" }}
      onPointerLeave={() => sendPointer(null)}
    >
      <Excalidraw
        //@ts-ignore
        excalidrawAPI={(api: any) => setExcalidrawAPI(api)}
        onChange={handleCanvasChange}
        onPointerUpdate={handlePointerUpdate}
        viewModeEnabled={readOnly}
        theme={canvasTheme}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".excalidraw,.json,application/json"
        hidden
        onChange={importScene}
      />

      {/* Bottom-center quick insert dock */}
      {!readOnly && (
        <div className="absolute bottom-5 left-1/2 z-50 -translate-x-1/2">
          {emojiOpen && (
            <>
              <div
                aria-hidden
                className="fixed inset-0 z-40"
                onClick={() => setEmojiOpen(false)}
              />
              <div
                role="dialog"
                aria-label="Insert emoji"
                className="absolute bottom-full left-1/2 z-50 mb-3 w-[300px] -translate-x-1/2 rounded-xl border border-border bg-popover p-2 shadow-xl"
              >
                <div className="grid grid-cols-8 gap-1">
                  {EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => insertEmoji(emoji)}
                      aria-label={`Insert ${emoji}`}
                      className="flex size-8 items-center justify-center rounded-md text-lg transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="flex items-center gap-1 rounded-full border border-border bg-card/95 p-1 shadow-lg backdrop-blur">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={emojiOpen}
              onClick={() => setEmojiOpen((open) => !open)}
              className="rounded-full gap-1.5"
            >
              <Smile aria-hidden />
              Emoji
            </Button>
            <span aria-hidden className="h-5 w-px bg-border" />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={insertNote}
              className="rounded-full gap-1.5"
            >
              <StickyNote aria-hidden />
              Note
            </Button>
          </div>
        </div>
      )}

      {!readOnly && (
        <>
          <div className="absolute right-5 bottom-15 z-50">
            <Button onClick={() => setShowAISidebar(!ShowAISidebar)}>
              <Sparkle /> AI
            </Button>
          </div>
          {ShowAISidebar && (
            <AIFloatingSidebar
              loading={isGenerating}
              onGenerate={handleGenerate}
              onClose={() => setShowAISidebar(false)}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Whiteboard;
