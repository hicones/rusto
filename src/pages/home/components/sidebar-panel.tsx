import { Panel, Node, Edge } from "@xyflow/react";
import { Button } from "@/components/ui/button";
import { Trash2, Edit3 } from "lucide-react";

interface SidebarPanelProps {
  activeWorkspaceName: string;
  activeWorkspaceNodes: Node[];
  activeWorkspaceEdges: Edge[];
  updateActiveWorkspaceData: (nodes: Node[], edges: Edge[]) => void;
  rfInstance: any;
  onEditAgent: (id: string) => void;
  onDeleteNodeClick: (id: string) => void;
}

export function SidebarPanel({
  activeWorkspaceName,
  activeWorkspaceNodes,
  activeWorkspaceEdges,
  updateActiveWorkspaceData,
  rfInstance,
  onEditAgent,
  onDeleteNodeClick,
}: SidebarPanelProps) {
  return (
    <Panel
      position="center-left"
      className="backdrop-blur-xs w-64 max-h-[80vh] overflow-y-auto border border-border shadow-lg rounded-md p-3 pointer-events-auto"
    >
      <h3 className="font-semibold font-mono text-sm mb-3 text-muted-foreground uppercase tracking-wider">
        Workspace {activeWorkspaceName}
      </h3>
      <div className="space-y-2">
        {activeWorkspaceNodes.map((node) => {
          const name =
            node.data?.name ||
            node.data?.text ||
            (node.type === "agentNode"
              ? "Agent"
              : node.type === "markdownNode"
                ? "Note"
                : "Text");

          return (
            <div
              key={node.id}
              onClick={() => {
                if (rfInstance) {
                  updateActiveWorkspaceData(
                    activeWorkspaceNodes.map((n) => ({
                      ...n,
                      selected: n.id === node.id,
                    })),
                    activeWorkspaceEdges,
                  );
                  rfInstance.fitView({
                    nodes: [{ id: node.id }],
                    duration: 800,
                    maxZoom: 1.2,
                  });
                }
              }}
              className="flex gap-4 items-center justify-between bg-background py-1 px-2 rounded-lg border border-border text-xs cursor-pointer hover:border-primary transition-colors"
            >
              <div className="flex items-center flex-1 gap-1 min-w-0">
                <span className="font-medium truncate font-mono">
                  {String(name)}
                </span>
                <span className="text-[10px] uppercase bg-muted px-1 rounded text-muted-foreground shrink-0">
                  {node.type?.replace("Node", "")}
                </span>
              </div>
              <div className="flex gap-1 justify-end shrink-0">
                {node.type === "agentNode" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditAgent(node.id);
                    }}
                  >
                    <Edit3 size={12} />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteNodeClick(node.id);
                  }}
                >
                  <Trash2 size={12} />
                </Button>
              </div>
            </div>
          );
        })}
        {activeWorkspaceNodes.length === 0 && (
          <div className="text-xs text-muted-foreground text-center py-4">
            No nodes yet.
          </div>
        )}
      </div>
    </Panel>
  );
}
