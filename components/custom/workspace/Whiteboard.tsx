"use client";

import { toast } from "@/components/ui/toast";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import axios from "axios";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";

const Whiteboard = () => {
    const [excalidrawAPI, setExcalidrawAPI] = useState(null);
    const saveTimeRef = useRef<any>(null);
    const {projectid} = useParams();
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
    </div>
  )
}

export default Whiteboard