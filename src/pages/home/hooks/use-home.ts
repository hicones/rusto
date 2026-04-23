import { useCallback, useState } from "react";
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Node,
  NodeChange,
  EdgeChange,
  Connection,
} from "@xyflow/react";
import { v4 as uuidv4 } from "uuid";
import { useAppStore } from "@/lib/store";

export function useHome() {
  const {
    activeWorkspaceId,
    activeWorkspaceName,
    activeWorkspaceNodes,
    activeWorkspaceEdges,
    updateActiveWorkspaceData,
  } = useAppStore();

  const [agentDialogOpen, setAgentDialogOpen] = useState(false);
  const [editingAgentId, setEditingAgentId] = useState<string | null>(null);
  const [nodeToDelete, setNodeToDelete] = useState<string | null>(null);
  const [rfInstance, setRfInstance] = useState<any>(null);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const newNodes = applyNodeChanges(changes, activeWorkspaceNodes);
      updateActiveWorkspaceData(newNodes, activeWorkspaceEdges);
    },
    [activeWorkspaceNodes, activeWorkspaceEdges, updateActiveWorkspaceData],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      const newEdges = applyEdgeChanges(changes, activeWorkspaceEdges);
      updateActiveWorkspaceData(activeWorkspaceNodes, newEdges);
    },
    [activeWorkspaceNodes, activeWorkspaceEdges, updateActiveWorkspaceData],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const newEdges = addEdge(connection, activeWorkspaceEdges);
      updateActiveWorkspaceData(activeWorkspaceNodes, newEdges);
    },
    [activeWorkspaceNodes, activeWorkspaceEdges, updateActiveWorkspaceData],
  );

  const generateNodeOnChange = (nodeId: string) => (data: any) => {
    useAppStore.getState().updateActiveWorkspaceData(
      useAppStore.getState().activeWorkspaceNodes.map((n) => {
        if (n.id === nodeId) {
          return {
            ...n,
            data: {
              ...n.data,
              ...(typeof data === "object"
                ? data
                : { text: data, content: data, name: data }),
            },
          };
        }
        return n;
      }),
      useAppStore.getState().activeWorkspaceEdges,
    );
  };

  const addNode = (type: "textNode" | "markdownNode" | "agentNode") => {
    if (type === "agentNode") {
      setEditingAgentId(null);
      setAgentDialogOpen(true);
      return;
    }

    const id = uuidv4();
    const newNode: Node = {
      id,
      type,
      position: { x: Math.random() * 200 + 100, y: Math.random() * 200 + 100 },
      data: {
        onChange: generateNodeOnChange(id),
      },
    };
    updateActiveWorkspaceData(
      [...activeWorkspaceNodes, newNode],
      activeWorkspaceEdges,
    );
  };

  const handleSaveAgent = (data: {
    name: string;
    commandLine: string;
    personaId: string;
  }) => {
    if (editingAgentId) {
      updateActiveWorkspaceData(
        activeWorkspaceNodes.map((n) => {
          if (n.id === editingAgentId) {
            return {
              ...n,
              data: { ...n.data, ...data },
            };
          }
          return n;
        }),
        activeWorkspaceEdges,
      );
    } else {
      const id = uuidv4();
      const newNode: Node = {
        id,
        type: "agentNode",
        position: {
          x: Math.random() * 200 + 100,
          y: Math.random() * 200 + 100,
        },
        data: {
          ...data,
          onChange: generateNodeOnChange(id),
        },
      };
      updateActiveWorkspaceData(
        [...activeWorkspaceNodes, newNode],
        activeWorkspaceEdges,
      );
    }
  };

  const handleDeleteNode = () => {
    if (nodeToDelete) {
      updateActiveWorkspaceData(
        activeWorkspaceNodes.filter((n) => n.id !== nodeToDelete),
        activeWorkspaceEdges,
      );
      setNodeToDelete(null);
    }
  };

  const handleEditAgent = (id: string) => {
    setEditingAgentId(id);
    setAgentDialogOpen(true);
  };

  const getEditingAgentData = () => {
    if (!editingAgentId) return undefined;
    const node = activeWorkspaceNodes.find((n) => n.id === editingAgentId);
    return node?.data as any;
  };

  return {
    activeWorkspaceId,
    activeWorkspaceName,
    activeWorkspaceNodes,
    activeWorkspaceEdges,
    updateActiveWorkspaceData,
    agentDialogOpen,
    setAgentDialogOpen,
    editingAgentId,
    setEditingAgentId,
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
  };
}
