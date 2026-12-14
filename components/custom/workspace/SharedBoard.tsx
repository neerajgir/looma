"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { Eye, Pencil } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Whiteboard from "./Whiteboard";
import SmarDoc from "./SmarDoc";
import WorkspaceNavActions from "./WorkspaceNavActions";

type Props = {
  projectId: string;
  projectName: string;
  token: string;
  permission: "view" | "edit";
};

const SharedBoard = ({
  projectId,
  projectName,
  token,
  permission,
}: Props) => {
  const canEdit = permission === "edit";
  const [activeTab, setActiveTab] = useState("whiteboard");

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b p-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Image src="/icon.png" alt="Looma logo" width={35} height={35} />
          <div className="min-w-0">
            <h1 className="truncate font-medium">{projectName}</h1>
            <p className="text-xs text-muted-foreground">Shared board</p>
          </div>
        </div>

        <div className="order-3 w-full sm:order-none sm:w-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full sm:w-auto">
              <TabsTrigger value="whiteboard">Whiteboard</TabsTrigger>
              <TabsTrigger value="doc">Doc</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium text-muted-foreground sm:flex">
            {canEdit ? (
              <Pencil className="size-3" aria-hidden />
            ) : (
              <Eye className="size-3" aria-hidden />
            )}
            {canEdit ? "Can edit" : "View only"}
          </span>
          <WorkspaceNavActions
            projectId={projectId}
            readOnly={!canEdit}
            showSave={false}
          />
          <Link
            href="/"
            className="hidden text-sm font-medium text-muted-foreground hover:text-foreground sm:inline"
          >
            Looma
          </Link>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <div
          className={
            activeTab === "whiteboard"
              ? "absolute inset-0"
              : "pointer-events-none absolute inset-0 invisible"
          }
          aria-hidden={activeTab !== "whiteboard"}
        >
          <Whiteboard
            projectId={projectId}
            shareToken={token}
            permission={permission}
            fullHeight
          />
        </div>

        <div
          className={
            activeTab === "doc"
              ? "absolute inset-0"
              : "pointer-events-none absolute inset-0 invisible"
          }
          aria-hidden={activeTab !== "doc"}
        >
          <SmarDoc
            projectId={projectId}
            shareToken={token}
            active={activeTab === "doc"}
          />
        </div>
      </div>
    </div>
  );
};

export default SharedBoard;
