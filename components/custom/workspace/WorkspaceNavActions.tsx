"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ThemeToggle from "@/components/custom/ThemeToggle";
import {
  WORKSPACE_EVENTS,
  dispatchWorkspaceEvent,
  type WorkspacePresence,
  type WorkspaceSaveStatus,
  type WorkspaceStatusDetail,
} from "@/lib/workspace-events";
import {
  FileCode,
  FileJson,
  FileUp,
  Image as ImageIcon,
  Link2,
  SaveIcon,
  Share2,
  Upload,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import ShareDialog from "./ShareDialog";

type Props = {
  projectId: string;
  canShare?: boolean;
  readOnly?: boolean;
  showSave?: boolean;
  showTheme?: boolean;
};

const MAX_AVATARS = 3;

function channelLuminance(value: number) {
  const channel = value / 255;
  return channel <= 0.03928
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string) {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);

  if (!match) return 0;

  const value = parseInt(match[1], 16);
  return (
    0.2126 * channelLuminance((value >> 16) & 255) +
    0.7152 * channelLuminance((value >> 8) & 255) +
    0.0722 * channelLuminance(value & 255)
  );
}

function contrastRatio(a: string, b: string) {
  const light = Math.max(relativeLuminance(a), relativeLuminance(b));
  const dark = Math.min(relativeLuminance(a), relativeLuminance(b));
  return (light + 0.05) / (dark + 0.05);
}

/** Picks dark or white label text so avatar initials stay readable. */
function avatarTextColor(background: string) {
  return contrastRatio(background, "#ffffff") >=
    contrastRatio(background, "#111827")
    ? "#ffffff"
    : "#111827";
}

const statusCopy: Record<
  WorkspaceSaveStatus,
  { label: string; dot: string }
> = {
  idle: { label: "Loading...", dot: "bg-[var(--orizuru-sumi-muted)]" },
  saving: { label: "Saving...", dot: "bg-[var(--orizuru-gold)]" },
  saved: { label: "Saved", dot: "bg-emerald-500" },
  error: { label: "Offline", dot: "bg-[var(--orizuru-vermilion)]" },
  "view-only": { label: "View only", dot: "bg-[var(--orizuru-sumi-muted)]" },
  loading: { label: "Loading...", dot: "bg-[var(--orizuru-sumi-muted)]" },
};

const WorkspaceNavActions = ({
  projectId,
  canShare = false,
  readOnly = false,
  showSave = true,
  showTheme = true,
}: Props) => {
  const [shareOpen, setShareOpen] = useState(false);
  const [collaborators, setCollaborators] = useState<WorkspacePresence[]>([]);
  const [status, setStatus] = useState<WorkspaceStatusDetail>({
    status: readOnly ? "view-only" : "loading",
    loaded: false,
  });

  useEffect(() => {
    const handlePresence = (event: Event) => {
      const detail = (event as CustomEvent<WorkspacePresence[]>).detail;
      setCollaborators(Array.isArray(detail) ? detail : []);
    };

    const handleStatus = (event: Event) => {
      const detail = (event as CustomEvent<WorkspaceStatusDetail>).detail;
      if (detail?.status) setStatus(detail);
    };

    window.addEventListener(WORKSPACE_EVENTS.presence, handlePresence);
    window.addEventListener(WORKSPACE_EVENTS.status, handleStatus);

    return () => {
      window.removeEventListener(WORKSPACE_EVENTS.presence, handlePresence);
      window.removeEventListener(WORKSPACE_EVENTS.status, handleStatus);
    };
  }, []);

  const visible = collaborators.slice(0, MAX_AVATARS);
  const extra = Math.max(0, collaborators.length - MAX_AVATARS);
  const statusView = statusCopy[status.status] ?? statusCopy.loading;

  const exportScene = (format: "json" | "png" | "svg") => {
    dispatchWorkspaceEvent(WORKSPACE_EVENTS.exportScene, { format });
  };

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {collaborators.length > 0 && (
        <div className="flex items-center gap-1.5">
          <div
            className="flex items-center -space-x-2"
            aria-label={`${collaborators.length} collaborator${
              collaborators.length === 1 ? "" : "s"
            }`}
          >
            {visible.map((collaborator) => (
              <span
                key={collaborator.clientId}
                title={collaborator.name}
                className="flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-[var(--orizuru-ground)] text-[11px] font-semibold"
                style={{
                  backgroundColor: collaborator.color,
                  color: avatarTextColor(collaborator.color),
                }}
              >
                {collaborator.name.slice(0, 2).toUpperCase()}
              </span>
            ))}
            {extra > 0 && (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-[var(--orizuru-ground)] bg-[var(--orizuru-crease-light)] text-[11px] font-semibold text-[var(--orizuru-sumi-muted)]">
                +{extra}
              </span>
            )}
          </div>
          <span className="hidden items-center gap-1 text-[11px] font-medium text-[var(--orizuru-sumi-muted)] lg:flex">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Live
          </span>
        </div>
      )}

      <span
        title={statusView.label}
        className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--orizuru-crease-light)] px-2 py-0.5 text-[11px] font-medium text-[var(--orizuru-sumi-muted)]"
      >
        <span className={`size-1.5 rounded-full ${statusView.dot}`} />
        <span className="hidden md:inline">{statusView.label}</span>
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="sm"
              aria-label={canShare ? "Share and file actions" : "File actions"}
              className="border-[var(--orizuru-crease-light)] hover:border-[var(--orizuru-vermilion)] hover:bg-[var(--orizuru-vermilion)]/5"
            />
          }
        >
          {canShare ? <Share2 className="size-4" aria-hidden /> : <FileUp className="size-4" aria-hidden />}
          <span className="hidden md:inline">{canShare ? "Share" : "File"}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="paper-surface-elevated deckled min-w-44 border-[var(--orizuru-crease-light)]">
          {canShare && (
            <>
              <DropdownMenuItem
                onClick={() => setShareOpen(true)}
                className="hover:bg-[var(--orizuru-vermilion)]/10 hover:text-[var(--orizuru-vermilion)]"
              >
                <Link2 className="size-3.5" aria-hidden />
                Share link...
              </DropdownMenuItem>
              <DropdownMenuSeparator className="border-[var(--orizuru-crease-light)]" />
            </>
          )}
          <DropdownMenuItem
            disabled={readOnly}
            onClick={() =>
              dispatchWorkspaceEvent(WORKSPACE_EVENTS.importScene)
            }
            className="hover:bg-[var(--orizuru-vermilion)]/10 hover:text-[var(--orizuru-vermilion)]"
          >
            <Upload className="size-3.5" aria-hidden />
            Import scene
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => exportScene("json")}
            className="hover:bg-[var(--orizuru-vermilion)]/10 hover:text-[var(--orizuru-vermilion)]"
          >
            <FileJson className="size-3.5" aria-hidden />
            Export JSON
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => exportScene("png")}
            className="hover:bg-[var(--orizuru-vermilion)]/10 hover:text-[var(--orizuru-vermilion)]"
          >
            <ImageIcon className="size-3.5" aria-hidden />
            Export PNG
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => exportScene("svg")}
            className="hover:bg-[var(--orizuru-vermilion)]/10 hover:text-[var(--orizuru-vermilion)]"
          >
            <FileCode className="size-3.5" aria-hidden />
            Export SVG
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {showTheme && <ThemeToggle />}

      {showSave && !readOnly && (
        <Button
          variant="outline"
          size="sm"
          aria-label="Save board"
          onClick={() => dispatchWorkspaceEvent(WORKSPACE_EVENTS.save)}
          className="border-[var(--orizuru-crease-light)] hover:border-[var(--orizuru-vermilion)] hover:bg-[var(--orizuru-vermilion)]/5 hover:text-[var(--orizuru-vermilion)] gap-1.5"
        >
          <SaveIcon className="size-3.5" aria-hidden />
          <span className="hidden md:inline">Save</span>
        </Button>
      )}

      {canShare && (
        <ShareDialog
          projectId={projectId}
          open={shareOpen}
          onOpenChange={setShareOpen}
          hideTrigger
        />
      )}
    </div>
  );
};

export default WorkspaceNavActions;