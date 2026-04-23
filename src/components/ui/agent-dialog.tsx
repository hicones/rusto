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
import { useAppStore } from "@/lib/store";

interface AgentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: { name: string; commandLine: string; personaId: string }) => void;
  initialData?: { name?: string; commandLine?: string; personaId?: string };
}

export function AgentDialog({ open, onOpenChange, onSave, initialData }: AgentDialogProps) {
  const personas = useAppStore((state) => state.personas);
  const [name, setName] = useState("New Agent");
  const [commandLine, setCommandLine] = useState("claude");
  const [personaId, setPersonaId] = useState("");

  useEffect(() => {
    if (open) {
      setName(initialData?.name || "New Agent");
      setCommandLine(initialData?.commandLine || "claude");
      setPersonaId(initialData?.personaId || "");
    }
  }, [open, initialData]);

  const handleSave = () => {
    onSave({ name, commandLine, personaId });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit Agent" : "Create Agent Node"}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Agent Name</label>
            <Input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Code Reviewer"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Command Line</label>
            <Input 
              value={commandLine}
              onChange={(e) => setCommandLine(e.target.value)}
              placeholder="e.g. claude"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Persona</label>
            <select
              className="w-full bg-muted text-sm p-2 rounded-md border border-input outline-none focus:border-primary"
              value={personaId}
              onChange={(e) => setPersonaId(e.target.value)}
            >
              <option value="">Select Persona...</option>
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!name.trim() || !commandLine.trim()}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
