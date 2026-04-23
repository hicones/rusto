import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";
import { Trash2, Plus, Check, FolderOpen } from "lucide-react";
import { open } from "@tauri-apps/plugin-dialog";

function Workspaces() {
  const { workspaces, activeWorkspaceId, createWorkspace, deleteWorkspace, setActiveWorkspace, updateWorkspacePath } = useAppStore();
  const [newWorkspaceName, setNewWorkspaceName] = useState("");

  const handleCreate = async () => {
    if (!newWorkspaceName.trim()) return;
    await createWorkspace(newWorkspaceName.trim());
    setNewWorkspaceName("");
  };

  const handlePickFolder = async (wsId: string) => {
    const selected = await open({
      directory: true,
      multiple: false,
      title: "Select Workspace Folder",
    });
    if (selected && typeof selected === "string") {
      await updateWorkspacePath(wsId, selected);
    }
  };

  return (
    <main className="flex h-full w-full flex-col gap-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Workspaces</h1>
      </div>

      <div className="flex gap-2 items-center bg-card p-4 rounded-lg border border-border shadow-sm">
        <input 
          type="text" 
          value={newWorkspaceName}
          onChange={(e) => setNewWorkspaceName(e.target.value)}
          placeholder="New workspace name..."
          className="bg-muted text-foreground px-3 py-2 rounded-md outline-none border border-border focus:border-primary flex-1 max-w-sm"
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
        />
        <Button onClick={handleCreate} disabled={!newWorkspaceName.trim()}>
          <Plus size={16} className="mr-2" /> Create
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workspaces.map((ws) => (
          <div 
            key={ws.id} 
            className={`p-5 rounded-lg border flex flex-col justify-between shadow-sm transition-all ${activeWorkspaceId === ws.id ? 'border-primary bg-primary/5' : 'border-border bg-card'}`}
          >
            <div>
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-semibold">{ws.name}</h3>
                {activeWorkspaceId === ws.id && (
                  <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded flex items-center gap-1">
                    <Check size={12} /> Active
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mb-4">ID: {ws.id.slice(0, 8)}...</p>
              
              <div className="flex items-center gap-2 mb-4 group cursor-pointer" onClick={() => handlePickFolder(ws.id)}>
                <div className="p-1.5 rounded bg-muted text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                  <FolderOpen size={14} />
                </div>
                <div className="overflow-hidden">
                  <p className="text-[10px] font-mono text-muted-foreground truncate max-w-[200px]">
                    {ws.path || "No folder selected..."}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2 mt-4">
              <Button 
                variant={activeWorkspaceId === ws.id ? "secondary" : "default"} 
                className="flex-1"
                onClick={() => setActiveWorkspace(ws.id)}
                disabled={activeWorkspaceId === ws.id}
              >
                {activeWorkspaceId === ws.id ? "Selected" : "Select"}
              </Button>
              <Button 
                variant="destructive" 
                size="icon"
                onClick={() => deleteWorkspace(ws.id)}
              >
                <Trash2 size={16} />
              </Button>
            </div>
          </div>
        ))}
        {workspaces.length === 0 && (
          <div className="col-span-full py-10 text-center text-muted-foreground bg-muted/50 rounded-lg border border-dashed border-border">
            No workspaces found. Create one to get started.
          </div>
        )}
      </div>
    </main>
  );
}

export default Workspaces;
