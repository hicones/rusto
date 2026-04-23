import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";
import { PersonaDialog } from "@/components/personas/persona-dialog";
import ReactMarkdown from "react-markdown";
import { Trash2, Edit, Plus } from "lucide-react";

function Personas() {
  const { personas, deletePersona } = useAppStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPersona, setEditingPersona] = useState<{name: string, content: string} | null>(null);

  const handleCreate = () => {
    setEditingPersona(null);
    setDialogOpen(true);
  };

  const handleEdit = (persona: { name: string; content: string }) => {
    setEditingPersona(persona);
    setDialogOpen(true);
  };

  return (
    <main className="flex h-full w-full flex-col gap-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Personas</h1>
        <Button onClick={handleCreate}>
          <Plus size={16} className="mr-2" /> Add Persona
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-max">
        {personas.map((persona) => (
          <div 
            key={persona.id} 
            className="flex flex-col bg-card border border-border rounded-lg shadow-sm overflow-hidden"
          >
            <div className="p-4 border-b border-border flex justify-between items-center bg-muted/30">
              <h3 className="font-semibold text-lg truncate pr-2">{persona.name}</h3>
              <div className="flex gap-1 shrink-0">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(persona)}>
                  <Edit size={16} />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => deletePersona(persona.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
            <div className="p-4 flex-1 overflow-y-auto max-h-[300px]">
              <div className="prose prose-sm dark:prose-invert">
                <ReactMarkdown>{persona.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {personas.length === 0 && (
          <div className="col-span-full py-10 text-center text-muted-foreground bg-muted/50 rounded-lg border border-dashed border-border">
            No personas found. Create one to get started.
          </div>
        )}
      </div>

      <PersonaDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen} 
        personaToEdit={editingPersona} 
      />
    </main>
  );
}

export default Personas;
