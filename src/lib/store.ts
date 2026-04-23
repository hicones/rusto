import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import {
  listWorkspacesFiles,
  saveWorkspaceFile,
  deleteWorkspaceFile,
  listPersonasFiles,
  savePersonaFile,
  deletePersonaFile,
  loadConfig,
  saveConfig,
  loadWorkspaceFile,
} from "./fs-store";

import { Node, Edge } from "@xyflow/react";

export interface WorkspaceMetadata {
  id: string;
  name: string;
  path?: string;
}

export interface Persona {
  id: string;
  name: string;
  content: string;
}

interface AppState {
  workspaces: WorkspaceMetadata[];
  activeWorkspaceId: string | null;
  activeWorkspaceName: string | null;
  activeWorkspaceNodes: Node[];
  activeWorkspaceEdges: Edge[];
  personas: Persona[];

  // Actions
  initialize: () => Promise<void>;

  createWorkspace: (name: string) => Promise<void>;
  deleteWorkspace: (id: string) => Promise<void>;
  setActiveWorkspace: (id: string | null) => Promise<void>;
  updateActiveWorkspaceData: (nodes: Node[], edges: Edge[]) => Promise<void>;
  updateWorkspacePath: (id: string, path: string) => Promise<void>;

  createPersona: (name: string, content: string) => Promise<void>;
  deletePersona: (id: string) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  workspaces: [],
  activeWorkspaceId: null,
  activeWorkspaceName: null,
  activeWorkspaceNodes: [],
  activeWorkspaceEdges: [],
  personas: [],

  initialize: async () => {
    const wss = await listWorkspacesFiles();
    const pers = await listPersonasFiles();
    const config = await loadConfig();

    set({
      workspaces: wss.map((w: any) => ({ id: w.id, name: w.name, path: w.path })),
      personas: pers,
      activeWorkspaceId: config.activeWorkspaceId,
      activeWorkspaceName: config.activeWorkspaceId 
        ? wss.find((w: any) => w.id === config.activeWorkspaceId)?.name || null 
        : null,
    });

    if (config.activeWorkspaceId) {
      try {
        const activeWs = await loadWorkspaceFile(config.activeWorkspaceId);
        set({
          activeWorkspaceNodes: activeWs.data.nodes || [],
          activeWorkspaceEdges: activeWs.data.edges || [],
        });
      } catch (e) {
        console.error("Failed to load active workspace on init", e);
      }
    }
  },

  createWorkspace: async (name: string) => {
    const id = uuidv4();
    const data = { nodes: [], edges: [] };
    await saveWorkspaceFile(id, name, data, "");

    set((state) => ({
      workspaces: [...state.workspaces, { id, name }],
    }));

    // Automatically set as active if it's the first one
    if (!get().activeWorkspaceId) {
      await get().setActiveWorkspace(id);
    }
  },

  deleteWorkspace: async (id: string) => {
    await deleteWorkspaceFile(id);
    set((state) => ({
      workspaces: state.workspaces.filter((w) => w.id !== id),
    }));
    if (get().activeWorkspaceId === id) {
      await get().setActiveWorkspace(null);
    }
  },

  setActiveWorkspace: async (id: string | null) => {
    await saveConfig({ activeWorkspaceId: id });
    const ws = id ? get().workspaces.find((w) => w.id === id) : null;
    const wsName = ws?.name || null;
    
    set({ 
      activeWorkspaceId: id,
      activeWorkspaceName: wsName,
    });

    if (id) {
      try {
        const activeWs = await loadWorkspaceFile(id);
        set({
          activeWorkspaceNodes: activeWs.data.nodes || [],
          activeWorkspaceEdges: activeWs.data.edges || [],
        });
      } catch (e) {
        console.error("Failed to load workspace data", e);
      }
    } else {
      set({ activeWorkspaceNodes: [], activeWorkspaceEdges: [] });
    }
  },

  updateActiveWorkspaceData: async (nodes: Node[], edges: Edge[]) => {
    const { activeWorkspaceId, workspaces } = get();
    if (!activeWorkspaceId) return;

    const wsMeta = workspaces.find((w) => w.id === activeWorkspaceId);
    if (!wsMeta) return;

    set({ activeWorkspaceNodes: nodes, activeWorkspaceEdges: edges });
    await saveWorkspaceFile(activeWorkspaceId, wsMeta.name, { nodes, edges }, wsMeta.path);
  },
  
  updateWorkspacePath: async (id: string, path: string) => {
    const { workspaces } = get();
    const ws = workspaces.find((w) => w.id === id);
    if (!ws) return;

    // Update in memory
    set((state) => ({
      workspaces: state.workspaces.map((w) => w.id === id ? { ...w, path } : w)
    }));

    // If it's the active workspace, we might need to load its data too, 
    // but the data is in the JSON file which is the same.
    // We just need to save the new path in the JSON.
    const fullWs = await loadWorkspaceFile(id);
    await saveWorkspaceFile(id, ws.name, fullWs.data, path);
  },

  createPersona: async (name: string, content: string) => {
    const safeName = await savePersonaFile(name, content);

    set((state) => {
      // update if exists, else add
      const existing = state.personas.find((p) => p.id === safeName);
      if (existing) {
        return {
          personas: state.personas.map((p) =>
            p.id === safeName ? { ...p, content, name: safeName } : p,
          ),
        };
      }
      return {
        personas: [
          ...state.personas,
          { id: safeName, name: safeName, content },
        ],
      };
    });
  },

  deletePersona: async (id: string) => {
    await deletePersonaFile(id);
    set((state) => ({
      personas: state.personas.filter((p) => p.id !== id),
    }));
  },
}));
