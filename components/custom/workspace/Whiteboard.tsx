"use client";

import dynamic from "next/dynamic";
import "@excalidraw/excalidraw/index.css";
import axios from "axios";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Smile, Sparkle, StickyNote } from "lucide-react";
import AIFloatingSidebar from "./AIFloatingSidebar";

const Excalidraw = dynamic(
  async () => (await import("@excalidraw/excalidraw")).Excalidraw,
  {
    ssr: false,
    loading: () => <div className="flex h-full items-center justify-center">Loading canvas...</div>,
  }
);

type Skeleton = Record<string, unknown>;

let excalidrawModule: Promise<typeof import("@excalidraw/excalidraw")> | null =
  null;

const loadExcalidraw = () =>
  (excalidrawModule ??= import("@excalidraw/excalidraw"));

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


const Whiteboard = () => {
    const [excalidrawAPI, setExcalidrawAPI] = useState(null);
    const saveTimeRef = useRef<any>(null);
    const {projectid} = useParams();
    const [ShowAISidebar, setShowAISidebar] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [emojiOpen, setEmojiOpen] = useState(false);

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
            const { data } = await axios.post("/api/ai", { mode, prompt, instruction });

            if (!excalidrawAPI) throw new Error("The canvas is not ready yet.");

            const added = await appendSkeletons(data.elements ?? [], {
                fit: true,
            });

            if (!added) {
                throw new Error("The model returned no drawable elements.");
            }

            toast.add({
                type: "success",
                title: "Diagram added",
                description:
                    typeof data.credits === "number"
                        ? `${data.credits} credit${data.credits === 1 ? "" : "s"} left`
                        : undefined,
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
    const handleCanvasChange = (elements: readonly any[], appState: any, files:any)=>{
        if(saveTimeRef?.current){
            clearTimeout(saveTimeRef.current)
        }
        saveTimeRef.current = setTimeout(() => {
            SaveCanvasChange(elements, appState, files);
            toast.add({
                type: "success",
                title: "Changes Saved"
            })
        }, 10000);
    }
    const SaveCanvasChange = async (elements: readonly any[], appState: any, files:any)=>{
         const cleanAppState = {
    viewBackgroundColor: appState.viewBackgroundColor,
    gridSize: appState.gridSize,
  };
        const result = await axios.post("/api/whiteboard",{
            elements: elements,
            appState:cleanAppState,
            files:files,
            projectId: projectid
        })
    }
  return (
    <div className="relative" style={{ height: "90vh" }}>
        <Excalidraw
        //@ts-ignore
        excalidrawAPI={(api)=>setExcalidrawAPI(api)} onChange={handleCanvasChange}/>

        {/* Bottom-center quick insert dock */}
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

        <div className="absolute right-5 bottom-15 z-50">
            <Button onClick={()=>setShowAISidebar(!ShowAISidebar)}>
                <Sparkle/> AI
            </Button>
        </div>
        {ShowAISidebar && (
          <AIFloatingSidebar
            loading={isGenerating}
            onGenerate={handleGenerate}
            onClose={() => setShowAISidebar(false)}
          />
        )}
    </div>

  )
}

export default Whiteboard