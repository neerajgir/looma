"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import axios from "axios";
import WorkspaceNavActions from "./WorkspaceNavActions";

type Props = {
  selectedTab: (value: string) => void;
  activeTab: string;
};

const WorkspaceHeader = ({ selectedTab, activeTab }: Props) => {
  const { projectid } = useParams<{ projectid: string }>();
  const [projectName, setProjectName] = useState("Workspace");

  useEffect(() => {
    if (!projectid) return;
    let cancelled = false;

    axios
      .get<Array<{ projectName: string }>>("/api/projects", {
        params: { projectId: projectid },
      })
      .then(({ data }) => {
        if (!cancelled && data[0]?.projectName) {
          setProjectName(data[0].projectName);
        }
      })
      .catch(() => {
        // Keep the fallback name; the board still works.
      });

    return () => {
      cancelled = true;
    };
  }, [projectid]);

  return (
    <header className="sticky top-0 z-20 h-12 border-b border-[var(--orizuru-crease-light)] bg-[var(--orizuru-ground)]/80 backdrop-blur-md">
      <div className="flex h-full items-center justify-between gap-2 px-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Image src="/icon.png" alt="Looma logo" width={28} height={28} />
          <h2 className="truncate font-medium text-[var(--orizuru-sumi)]">{projectName}</h2>
        </div>

        <div className="order-3 w-full sm:order-none sm:w-auto flex-1">
          <Tabs value={activeTab} onValueChange={selectedTab}>
            <TabsList className="w-full sm:w-auto bg-transparent border-0" aria-label="Workspace views">
              <TabsTrigger
                value="whiteboard"
                className="data-[state=active]:bg-[var(--orizuru-vermilion)] data-[state=active]:text-[var(--primary-foreground)] data-[state=active]:shadow-md hover:bg-[var(--orizuru-crease-light)]"
              >
                <span className="flex items-center gap-1.5">
                  <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M9 9h6v6H9z" />
                  </svg>
                  Whiteboard
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="doc"
                className="data-[state=active]:bg-[var(--orizuru-vermilion)] data-[state=active]:text-[var(--primary-foreground)] data-[state=active]:shadow-md hover:bg-[var(--orizuru-crease-light)]"
              >
                <span className="flex items-center gap-1.5">
                  <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                  Doc
                </span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {projectid && (
          <WorkspaceNavActions projectId={projectid} canShare showSave />
        )}
      </div>
    </header>
  );
};

export default WorkspaceHeader;