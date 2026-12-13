"use client";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import axios from "axios";
import { formatDistanceToNow } from "date-fns";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  ArrowUpRight,
  FolderIcon,
  LayoutGrid,
  RotateCw,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import CreateNewBoardDialog from "./CreateNewBoardDialog";

type Project = {
  id: number;
  projectId: string;
  projectName: string;
  userEmail?: string;
  isArchived?: boolean;
  createdAt: string;
};

type Props = {
  archived?: boolean;
};

const ProjectList = ({ archived = false }: Props) => {
  const [boards, setBoards] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const loadBoards = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.get<Project[]>(
        `/api/projects?archived=${archived}`
      );
      setBoards(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.error ?? "Could not load your boards.")
        : "Could not load your boards.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, [archived]);

  useEffect(() => {
    loadBoards();
  }, [loadBoards]);

  const toggleArchive = async (board: Project) => {
    setPendingId(board.projectId);

    try {
      await axios.patch("/api/projects", {
        projectId: board.projectId,
        archived: !archived,
      });

      setBoards((current) =>
        current.filter((item) => item.projectId !== board.projectId)
      );

      toast.add({
        type: "success",
        title: archived ? "Board restored" : "Board archived",
        description: board.projectName,
      });
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.error ?? "Could not update the board.")
        : "Could not update the board.";

      toast.add({
        type: "error",
        title: "Update failed",
        description: message,
      });
    } finally {
      setPendingId(null);
    }
  };

  return (
    <section className="mt-10 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <LayoutGrid className="size-4 text-muted-foreground" aria-hidden />
          <h2 className="text-sm font-medium">
            {archived ? "Archived boards" : "Your boards"}
          </h2>
          {!loading && !error && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {boards.length}
            </span>
          )}
        </div>
        {archived ? (
          <Button variant="outline" size="sm" render={<Link href="/dashboard" />}>
            <ArrowLeft aria-hidden />
            All boards
          </Button>
        ) : (
          <CreateNewBoardDialog className="w-auto" />
        )}
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-xl border bg-muted/40"
            />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-5">
          <div>
            <h3 className="text-sm font-medium text-destructive">
              Boards could not be loaded
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{error}</p>
          </div>
          <Button variant="outline" size="sm" onClick={loadBoards}>
            <RotateCw aria-hidden />
            Try again
          </Button>
        </div>
      ) : boards.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center">
          <Image src="/folder.png" alt="" width={62} height={62} aria-hidden />
          <h2 className="text-2xl font-bold">
            {archived ? "No Archived Boards" : "No Board Found"}
          </h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            {archived
              ? "Boards you archive will show up here."
              : "Create your first board to start brainstorming and planning."}
          </p>
          {!archived && <CreateNewBoardDialog className="w-auto" />}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {boards.map((board) => (
            <div
              key={board.projectId}
              className="group relative flex h-32 flex-col justify-between rounded-xl border bg-card p-4 shadow-xs transition-colors focus-within:ring-2 focus-within:ring-ring/50 hover:border-primary/40 hover:bg-muted/40"
            >
              <Link
                href={`/workspace/${board.projectId}`}
                aria-label={`Open ${board.projectName}`}
                className="absolute inset-0 rounded-xl outline-none"
              />

              <div className="flex items-start justify-between gap-2">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FolderIcon className="size-4" aria-hidden />
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                />
              </div>

              <div className="pointer-events-none min-w-0">
                <h3 className="truncate text-sm font-medium">
                  {board.projectName}
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Created{" "}
                  {formatDistanceToNow(new Date(board.createdAt), {
                    addSuffix: true,
                  })}
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={pendingId === board.projectId}
                aria-label={
                  archived ? "Restore board" : "Archive board"
                }
                title={archived ? "Restore board" : "Archive board"}
                onClick={() => toggleArchive(board)}
                className="absolute right-2 top-2 z-10 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              >
                {archived ? <ArchiveRestore /> : <Archive />}
              </Button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProjectList;
