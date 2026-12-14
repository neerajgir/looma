"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import axios from "axios";
import { Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const CreateNewBoardDialog = ({ className }: { className?: string }) => {
  const [workspaceName, setWorkspaceName] = useState("");
  const [loading, setLoading] = useState(false);
  const [dialog, setDialog] = useState(false);
  const route = useRouter();

  const handleCreateBoard = async () => {
    if (workspaceName.trim() === "" || workspaceName?.length > 30) {
      toast.add({
        type: "error",
        title: "Invalid Workspace Name",
        description: "Please enter a valid workspace name (1-30 characters).",
      });
      return;
    }
    setLoading(true);
    const projectId = crypto.randomUUID();
    await axios.post("/api/projects", {
      projectName: workspaceName,
      projectId: projectId,
    });
    toast.add({
      type: "success",
      title: "New Workspace Created.",
    });
    setLoading(false);
    setDialog(false);
    setWorkspaceName("");
    route.push("/workspace/" + projectId);
  };

  return (
    <Dialog open={dialog} onOpenChange={setDialog}>
      <DialogTrigger render={
        <Button className={className ?? "w-full"} variant="default">
          <Plus className="mr-2 h-4 w-4" />
          Create New Board
        </Button>
      } />
      <DialogContent className="paper-surface-elevated deckled max-w-sm">
        <DialogHeader className="border-b border-[var(--orizuru-crease-light)]">
          <DialogTitle className="font-serif text-lg font-medium text-[var(--orizuru-sumi)]">
            Looma Workspace Name
          </DialogTitle>
          <DialogDescription className="text-[var(--orizuru-sumi-muted)]">
            Fill in the details about your workspace.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup className="px-4 py-4">
          <Field>
            <Label htmlFor="name-1" className="text-sm font-medium text-[var(--orizuru-sumi)]">
              Workspace Name
            </Label>
            <Input
              id="name-1"
              name="name"
              placeholder="e.g. User flow diagrams"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              maxLength={30}
              className="bg-transparent border-b-2 border-[var(--orizuru-crease-light)] focus:border-[var(--orizuru-vermilion)] placeholder:text-[var(--orizuru-sumi-muted)]"
            />
          </Field>
        </FieldGroup>
        <DialogFooter className="border-t border-[var(--orizuru-crease-light)] p-4 flex justify-end gap-2">
          <DialogClose render={
            <Button variant="outline" className="bg-transparent border-[var(--orizuru-crease-light)] hover:bg-[var(--orizuru-crease-light)]">
              Cancel
            </Button>
          } />
          <Button
            type="submit"
            onClick={handleCreateBoard}
            disabled={workspaceName.length === 0 || loading}
            className="bg-[var(--orizuru-vermilion)] hover:bg-[var(--orizuru-vermilion)]/90 text-[var(--primary-foreground)] disabled:opacity-50"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateNewBoardDialog;