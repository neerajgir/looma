"use client";

import { Button } from "@/components/ui/button";
import {Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,DialogTrigger} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast, Toast } from "@/components/ui/toast";
import axios from "axios";
import { Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";


const CreateNewBoardDialog = ({ className }: { className?: string }) => {
  const [workspaceName, setWorkspaceName] = useState("");
  const [loading, setLoading] = useState(false);
  const [dialog, setDialog] = useState(false);
  const route = useRouter();
  const handleCreateBoard = async ()=>{
    if(workspaceName.trim() === "" || workspaceName?.length > 30){
      toast.add({
        type: "error",
        title: "Invalid Workspace Name",
        description: "Please enter a valid workspace name (1-30 characters)."
      })
      return ;
    }
    setLoading(true);
    const projectId = crypto.randomUUID();
    await axios.post("/api/projects", {
      projectName: workspaceName,
      projectId: projectId
    });
    toast.add({
      type: "success",
      title: "New Workspace Created."
    })
    setLoading(false);
    setDialog(false);
    route.push("/workspace/"+projectId);
  }
  return (
   <Dialog open={dialog} onOpenChange={setDialog}>
    <DialogTrigger>
      <Button className={className ?? "w-full"}>
        <Plus/>
        Create New Board
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle className="text-lg font-bold">Looma Workspace Name</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          Fill the details about workspace.
        </DialogDescription>
      </DialogHeader>
      <FieldGroup>
            <Field>
              <Label htmlFor="name-1">Enter Workspace Name</Label>
              <Input id="name-1" name="name" placeholder="Workspace Name" onChange={(e)=>setWorkspaceName(e.target.value)}/>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            < Button type="submit" onClick={handleCreateBoard} disabled={workspaceName.length === 0 || loading} >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
            Save changes</Button>
          </DialogFooter>
    </DialogContent>
   </Dialog>
  )
}

export default CreateNewBoardDialog