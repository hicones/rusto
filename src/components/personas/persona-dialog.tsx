import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/lib/store";

interface PersonaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  personaToEdit?: { name: string; content: string } | null;
}

export function PersonaDialog({ open, onOpenChange, personaToEdit }: PersonaDialogProps) {
  const { createPersona } = useAppStore();
  const [name, setName] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    if (open) {
      if (personaToEdit) {
        setName(personaToEdit.name);
        setContent(personaToEdit.content);
      } else {
        setName("");
        setContent("");
      }
    }
  }, [open, personaToEdit]);

  const handleSave = async () => {
    if (!name.trim() || !content.trim()) return;
    await createPersona(name.trim(), content.trim());
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>{personaToEdit ? "Edit Persona" : "Create Persona"}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Name</label>
            <Input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Frontend Expert"
              disabled={!!personaToEdit}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">System Prompt (Markdown)</label>
            <Textarea
              className="min-h-[200px] w-full nodrag nowheel nopan"
              placeholder="You are an expert in..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDownCapture={(e) => e.stopPropagation()}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!name.trim() || !content.trim()}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
