"use client";

import React, { useState } from "react";
import WorkspaceHeader from "@/components/custom/workspace/WorkspaceHeader";
import Whiteboard from "@/components/custom/workspace/Whiteboard";
import SmarDoc from "@/components/custom/workspace/SmarDoc";

const Workspace = () => {
  const [activeTab, setActiveTab] = useState("whiteboard");

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <WorkspaceHeader selectedTab={setActiveTab} activeTab={activeTab} />

      <div className="relative min-h-0 flex-1">
        <div
          className={
            activeTab === "whiteboard"
              ? "absolute inset-0"
              : "pointer-events-none absolute inset-0 invisible"
          }
          aria-hidden={activeTab !== "whiteboard"}
        >
          <Whiteboard fullHeight />
        </div>

        <div
          className={
            activeTab === "doc"
              ? "absolute inset-0"
              : "pointer-events-none absolute inset-0 invisible"
          }
          aria-hidden={activeTab !== "doc"}
        >
          <SmarDoc active={activeTab === "doc"} />
        </div>
      </div>
    </div>
  );
};

export default Workspace;
