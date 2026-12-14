"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { toast } from "@/components/ui/toast";
import axios from "axios";
import { Check, Copy, Link2, Loader2, Share2, Trash2 } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";

type Share = {
  token: string;
  permission: "view" | "edit";
};

type Props = {
  projectId: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
};

const ShareDialog = ({
  projectId,
  open,
  onOpenChange,
  hideTrigger = false,
}: Props) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const dialogOpen = open ?? internalOpen;
  const setDialogOpen = onOpenChange ?? setInternalOpen;
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [share, setShare] = useState<Share | null>(null);
  const [permission, setPermission] = useState<"view" | "edit">("view");
  const [copied, setCopied] = useState(false);

  const link =
    share && typeof window !== "undefined"
      ? `${window.location.origin}/share/${share.token}`
      : "";

  const load = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);

    try {
      const { data } = await axios.get<{ share: Share | null }>(
        "/api/projects/share",
        { params: { projectId } }
      );

      setShare(data.share);
      if (data.share) setPermission(data.share.permission);
    } catch {
      toast.add({ type: "error", title: "Could not load sharing settings" });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (dialogOpen) load();
  }, [dialogOpen, load]);

  const save = async () => {
    setSaving(true);

    try {
      const { data } = await axios.post<{ share: Share }>(
        "/api/projects/share",
        { projectId, permission }
      );

      setShare(data.share);
      toast.add({
        type: "success",
        title: data.share ? "Share link ready" : "Sharing updated",
      });
    } catch {
      toast.add({ type: "error", title: "Could not update sharing" });
    } finally {
      setSaving(false);
    }
  };

  const revoke = async () => {
    setRevoking(true);

    try {
      await axios.delete("/api/projects/share", { data: { projectId } });
      setShare(null);
      toast.add({ type: "success", title: "Share link revoked" });
    } catch {
      toast.add({ type: "error", title: "Could not revoke the link" });
    } finally {
      setRevoking(false);
    }
  };

  const copy = async () => {
    if (!link) return;

    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.add({ type: "error", title: "Could not copy the link" });
    }
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      {!hideTrigger && (
        <DialogTrigger render={<Button variant="outline" />}>
          <Share2 aria-hidden />
          Share
        </DialogTrigger>
      )}
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="size-4" aria-hidden />
            Share this board
          </DialogTitle>
          <DialogDescription>
            Anyone with the link can open this board. Choose whether they can
            edit or only view.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Loading sharing settings...
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="share-permission" className="text-xs font-medium">
                Link permission
              </label>
              <NativeSelect
                id="share-permission"
                className="w-full"
                value={permission}
                onChange={(event) =>
                  setPermission(event.target.value as "view" | "edit")
                }
              >
                <NativeSelectOption value="view">
                  Can view
                </NativeSelectOption>
                <NativeSelectOption value="edit">
                  Can edit
                </NativeSelectOption>
              </NativeSelect>
            </div>

            {share && (
              <div className="space-y-1">
                <label htmlFor="share-link" className="text-xs font-medium">
                  Share link
                </label>
                <div className="flex min-w-0 gap-2">
                  <Input id="share-link" readOnly value={link} className="min-w-0" />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Copy share link"
                    onClick={copy}
                  >
                    {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!share || revoking}
            onClick={revoke}
            className="text-muted-foreground hover:text-destructive"
          >
            {revoking ? <Loader2 className="animate-spin" /> : <Trash2 />}
            Revoke
          </Button>

          <Button type="button" size="sm" onClick={save} disabled={saving}>
            {saving && <Loader2 className="animate-spin" />}
            {share ? "Update link" : "Create link"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareDialog;
