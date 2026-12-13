"use client";

import dynamic from "next/dynamic";
import "@excalidraw/excalidraw/index.css";
import axios from "axios";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Sparkle } from "lucide-react";
import AIFloatingSidebar from "./AIFloatingSidebar";

const Excalidraw = dynamic(
  async () => (await import("@excalidraw/excalidraw")).Excalidraw,
  {
    ssr: false,
    loading: () => <div className="flex h-full items-center justify-center">Loading canvas...</div>,
  }
);


const Whiteboard = () => {
    const [excalidrawAPI, setExcalidrawAPI] = useState(null);
    const saveTimeRef = useRef<any>(null);
    const {projectid} = useParams();
    const [ShowAISidebar, setShowAISidebar] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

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
            const { data } = await axios.post("/ai", { mode, prompt, instruction });

            const api = excalidrawAPI as any;
            if (!api) throw new Error("The canvas is not ready yet.");

            const { convertToExcalidrawElements } = await import("@excalidraw/excalidraw");
            const converted = convertToExcalidrawElements(data.elements ?? []);

            // Excalidraw's binding pass nudges arrow points off [0,0], which trips
            // its "Linear element is not normalized" check. Snap the origin back.
            const elements = converted.map((element: any) => {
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

            if (elements.length === 0) {
                throw new Error("The model returned no drawable elements.");
            }

            const existing = api.getSceneElements?.() ?? [];
            api.updateScene({ elements: [...existing, ...elements] });
            api.scrollToContent?.(elements, { fitToContent: true });

            toast.add({
                type: "success",
                title: `${elements.length} elements added`,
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
    <div style={{ height: "90vh" }}>
        <Excalidraw
        //@ts-ignore
        excalidrawAPI={(api)=>setExcalidrawAPI(api)} onChange={handleCanvasChange}/>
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