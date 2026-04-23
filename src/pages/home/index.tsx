import { ReactFlow, Background, BackgroundVariant } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { TextNode, MarkdownNode, AgentNode } from "@/components/ui/flow-nodes";
import { AgentDialog } from "@/components/ui/agent-dialog";
import { SidebarPanel } from "./components/sidebar-panel";
import { ToolbarPanel } from "./components/toolbar-panel";
import { DeleteNodeDialog } from "./components/delete-node-dialog";
import { useHome } from "./hooks/use-home";
import { ZoomSlider } from "@/components/zoom-slider";

const nodeTypes = {
  textNode: TextNode,
  markdownNode: MarkdownNode,
  agentNode: AgentNode,
};

function Home() {
  const {
    activeWorkspaceId,
    activeWorkspaceName,
    activeWorkspaceNodes,
    activeWorkspaceEdges,
    updateActiveWorkspaceData,
    agentDialogOpen,
    setAgentDialogOpen,
    nodeToDelete,
    setNodeToDelete,
    rfInstance,
    setRfInstance,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    handleSaveAgent,
    handleDeleteNode,
    handleEditAgent,
    getEditingAgentData,
  } = useHome();

  if (!activeWorkspaceId) {
    return (
      <div className="flex h-full w-full items-center justify-center flex-col gap-4 text-center">
        <h1 className="text-2xl font-bold">No Active Workspace</h1>
        <p className="text-muted-foreground">
          Go to Workspaces to create or select one.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full w-full relative">
      <ReactFlow
        nodes={activeWorkspaceNodes}
        edges={activeWorkspaceEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        onInit={setRfInstance}
      >
        <Background
          variant={BackgroundVariant.Lines}
          gap={60}
          size={1}
          color="rgba(255, 255, 255, 0.05)"
        />
        <ZoomSlider />
        <ToolbarPanel addNode={addNode} />

        <SidebarPanel
          activeWorkspaceName={activeWorkspaceName || ""}
          activeWorkspaceNodes={activeWorkspaceNodes}
          activeWorkspaceEdges={activeWorkspaceEdges}
          updateActiveWorkspaceData={updateActiveWorkspaceData}
          rfInstance={rfInstance}
          onEditAgent={handleEditAgent}
          onDeleteNodeClick={setNodeToDelete}
        />
      </ReactFlow>

      <AgentDialog
        open={agentDialogOpen}
        onOpenChange={setAgentDialogOpen}
        onSave={handleSaveAgent}
        initialData={getEditingAgentData()}
      />

      <DeleteNodeDialog
        open={!!nodeToDelete}
        onOpenChange={(open) => !open && setNodeToDelete(null)}
        onConfirm={handleDeleteNode}
      />
    </div>
  );
}

export default Home;
