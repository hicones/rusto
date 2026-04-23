import {
  BaseDirectory,
  mkdir,
  readTextFile,
  writeTextFile,
  readDir,
  remove,
  exists,
} from "@tauri-apps/plugin-fs";

export async function initFsStore() {
  try {
    if (!(await exists("workspaces", { baseDir: BaseDirectory.AppData }))) {
      await mkdir("workspaces", { baseDir: BaseDirectory.AppData, recursive: true });
    }
    if (!(await exists("personas", { baseDir: BaseDirectory.AppData }))) {
      await mkdir("personas", { baseDir: BaseDirectory.AppData, recursive: true });
    }
  } catch (error) {
    console.error("Failed to initialize FS store directories:", error);
  }
}

// Workspaces
export async function saveWorkspaceFile(id: string, name: string, data: any, path?: string) {
  const payload = JSON.stringify({ id, name, data, path }, null, 2);
  await writeTextFile(`workspaces/${id}.json`, payload, {
    baseDir: BaseDirectory.AppData,
  });
}

export async function loadWorkspaceFile(id: string) {
  const content = await readTextFile(`workspaces/${id}.json`, {
    baseDir: BaseDirectory.AppData,
  });
  return JSON.parse(content);
}

export async function listWorkspacesFiles() {
  await initFsStore();
  const entries = await readDir("workspaces", { baseDir: BaseDirectory.AppData });
  const workspaces = [];
  for (const entry of entries) {
    if (entry.name && entry.name.endsWith(".json")) {
      try {
        const content = await readTextFile(`workspaces/${entry.name}`, {
          baseDir: BaseDirectory.AppData,
        });
        const ws = JSON.parse(content);
        workspaces.push(ws);
      } catch (e) {
        console.error(`Failed to load workspace ${entry.name}`, e);
      }
    }
  }
  return workspaces;
}

export async function deleteWorkspaceFile(id: string) {
  await remove(`workspaces/${id}.json`, { baseDir: BaseDirectory.AppData });
}

// Personas
export async function savePersonaFile(name: string, content: string) {
  // We use name as the file name, replacing spaces/special chars just in case
  const safeName = name.replace(/[^a-zA-Z0-9_-]/g, "_");
  await writeTextFile(`personas/${safeName}.md`, content, {
    baseDir: BaseDirectory.AppData,
  });
  return safeName;
}

export async function loadPersonaFile(id: string) {
  return await readTextFile(`personas/${id}.md`, {
    baseDir: BaseDirectory.AppData,
  });
}

export async function listPersonasFiles() {
  await initFsStore();
  const entries = await readDir("personas", { baseDir: BaseDirectory.AppData });
  const personas = [];
  for (const entry of entries) {
    if (entry.name && entry.name.endsWith(".md")) {
      const id = entry.name.replace(".md", "");
      try {
        const content = await readTextFile(`personas/${entry.name}`, {
          baseDir: BaseDirectory.AppData,
        });
        personas.push({ id, name: id, content });
      } catch (e) {
        console.error(`Failed to load persona ${entry.name}`, e);
      }
    }
  }
  return personas;
}

export async function deletePersonaFile(id: string) {
  await remove(`personas/${id}.md`, { baseDir: BaseDirectory.AppData });
}

// Global Config
export async function saveConfig(config: { activeWorkspaceId: string | null }) {
  await writeTextFile(`config.json`, JSON.stringify(config), {
    baseDir: BaseDirectory.AppData,
  });
}

export async function loadConfig() {
  try {
    if (await exists(`config.json`, { baseDir: BaseDirectory.AppData })) {
      const content = await readTextFile(`config.json`, {
        baseDir: BaseDirectory.AppData,
      });
      return JSON.parse(content);
    }
  } catch (e) {
    console.error("Failed to load config", e);
  }
  return { activeWorkspaceId: null };
}
