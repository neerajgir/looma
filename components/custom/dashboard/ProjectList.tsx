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
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <LayoutGrid className="size-4 text-[var(--orizuru-sumi-muted)]" aria-hidden />
          <h2 className="font-medium text-[var(--orizuru-sumi)]">
            {archived ? "Archived boards" : "Your boards"}
          </h2>
          {!loading && !error && (
            <span className="fold-number text-xs">
              {boards.length}
            </span>
          )}
        </div>
        {archived ? (
          <Button variant="outline" size="sm" render={<Link href="/dashboard" />} className="gap-1">
            <ArrowLeft className="size-3.5" />
            All boards
          </Button>
        ) : (
          <CreateNewBoardDialog className="w-full sm:w-auto" />
        )}
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-xl border border-[var(--orizuru-crease-light)] bg-[var(--orizuru-crease-light)]/40"
            />
          ))}
        </div>
      ) : error ? (
        <div className="paper-surface p-5 border border-[var(--orizuru-vermilion)]/30 bg-[var(--orizuru-vermilion)]/5">
          <div>
            <h3 className="text-sm font-medium text-[var(--orizuru-vermilion)]">
              Boards could not be loaded
            </h3>
            <p className="mt-0.5 text-sm text-[var(--orizuru-sumi-muted)]">{error}</p>
          </div>
          <Button variant="outline" size="sm" onClick={loadBoards} className="mt-3 gap-1">
            <RotateCw className="size-3.5" />
            Try again
          </Button>
        </div>
      ) : boards.length === 0 ? (
        <div className="paper-surface p-10 text-center border-dashed border-2 border-[var(--orizuru-crease-light)]">
          <Image src="/folder.png" alt="" width={62} height={62} aria-hidden className="mx-auto mb-4 opacity-50" />
          <h2 className="font-serif text-2xl font-medium text-[var(--orizuru-sumi)] mb-2">
            {archived ? "No Archived Boards" : "No Board Found"}
          </h2>
          <p className="max-w-sm text-sm text-[var(--orizuru-sumi-muted)] mx-auto mb-6">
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
              className="group relative flex h-32 flex-col justify-between rounded-xl border border-[var(--orizuru-crease-light)] bg-[var(--orizuru-paper)] p-4 shadow transition-all hover:border-[var(--orizuru-vermilion)]/40 hover:shadow-lg hover:-translate-y-0.5 focus-within:ring-2 focus-within:ring-[var(--orizuru-vermilion)]/50"
            >
              <Link
                href={`/workspace/${board.projectId}`}
                aria-label={`Open ${board.projectName}`}
                className="absolute inset-0 rounded-xl outline-none"
              />

              <div className="flex items-start justify-between gap-2">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--orizuru-vermilion)]/10 text-[var(--orizuru-vermilion)]">
                  <FolderIcon className="size-4" aria-hidden />
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-4 text-[var(--orizuru-sumi-muted)] opacity-0 transition-opacity group-hover:opacity-100"
                />
              </div>

              <div className="pointer-events-none min-w-0">
                <h3 className="truncate font-medium text-[var(--orizuru-sumi)]">
                  {board.projectName}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--orizuru-sumi-muted)]">
                  Created{" "}
                  {formatDistanceToNow(new Date(board.createdAt), {
                    addSuffix: true,
                  })}
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={pendingId === board.projectId}
                aria-label={archived ? "Restore board" : "Archive board"}
                title={archived ? "Restore board" : "Archive board"}
                onClick={() => toggleArchive(board)}
                className="absolute right-2 top-2 z-10 text-[var(--orizuru-sumi-muted)] opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:text-[var(--orizuru-vermilion)] hover:bg-[var(--orizuru-vermilion)]/10"
              >
                {archived ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />}
              </Button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProjectList;