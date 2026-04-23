import React, { useEffect, useRef, useState, useCallback } from "react";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { invoke } from "@tauri-apps/api/core";
import { listen, UnlistenFn } from "@tauri-apps/api/event";
import { appDataDir, join } from "@tauri-apps/api/path";
import { useAppStore } from "@/lib/store";
import { v4 as uuidv4 } from "uuid";
import "@xterm/xterm/css/xterm.css";

interface AgentTerminalProps {
  commandLine: string;
  personaId: string;
}

export const AgentTerminal: React.FC<AgentTerminalProps> = ({
  commandLine,
  personaId,
}) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const term = useRef<Terminal | null>(null);
  const fitAddon = useRef<FitAddon | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const isRunningRef = useRef(false);
  const sessionId = useRef<string>(uuidv4());
  const unlistenOutput = useRef<UnlistenFn | null>(null);
  const unlistenExit = useRef<UnlistenFn | null>(null);

  const handleStart = useCallback(async () => {
    if (!term.current) return;
    if (isRunningRef.current) return;

    term.current.clear();
    setIsRunning(true);
    isRunningRef.current = true;

    try {
      const parts = commandLine.trim().split(" ");
      const prog = parts[0];
      const args = parts.slice(1);

      let env: Record<string, string> = {};

      if (personaId) {
        const appDataPath = await appDataDir();
        const personaPath = await join(appDataPath, "personas", `${personaId}.md`);
        env["PERSONA_FILE"] = personaPath;
        term.current.writeln(`\x1b[1;30m[Context: PERSONA_FILE=${personaPath}]\x1b[0m`);
      }

      // Listen for stdout/stderr
      unlistenOutput.current = await listen<number[]>(`pty_output_${sessionId.current}`, (event) => {
        const arr = new Uint8Array(event.payload);
        const text = new TextDecoder().decode(arr);
        term.current?.write(text);
      });

      // Listen for process exit
      unlistenExit.current = await listen(`pty_exit_${sessionId.current}`, () => {
        term.current?.writeln(`\r\n\x1b[1;31m[Process exited]\x1b[0m`);
        setIsRunning(false);
        isRunningRef.current = false;
      });

      const activeWorkspaceId = useAppStore.getState().activeWorkspaceId;
      const workspaces = useAppStore.getState().workspaces;
      const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId);

      await invoke("spawn_pty", {
        id: sessionId.current,
        command: prog,
        args,
        env,
        cwd: activeWorkspace?.path,
      });

      if (term.current) {
        await invoke("resize_pty", {
          id: sessionId.current,
          rows: term.current.rows,
          cols: term.current.cols,
        });
      }
    } catch (e: any) {
      term.current.writeln(`\r\n\x1b[1;31m[Failed to start PTY: ${e}]\x1b[0m`);
      setIsRunning(false);
      isRunningRef.current = false;
    }
  }, [commandLine, personaId]);

  const handleStop = useCallback(async () => {
    if (isRunningRef.current) {
      try {
        await invoke("kill_pty", { id: sessionId.current });
      } catch (e) {
        console.error("Failed to kill PTY", e);
      }
      setIsRunning(false);
      isRunningRef.current = false;
    }
    if (unlistenOutput.current) {
      unlistenOutput.current();
      unlistenOutput.current = null;
    }
    if (unlistenExit.current) {
      unlistenExit.current();
      unlistenExit.current = null;
    }
  }, []);

  useEffect(() => {
    if (!terminalRef.current) return;

    term.current = new Terminal({
      theme: {
        background: "#0d0d0d",
        foreground: "#d4d4d4",
      },
      fontFamily: '"JetBrains Mono", monospace',
      fontSize: 13,
      cursorBlink: true,
    });

    fitAddon.current = new FitAddon();
    term.current.loadAddon(fitAddon.current);
    term.current.open(terminalRef.current);
    fitAddon.current.fit();

    term.current.writeln("\x1b[1;34mAgent Orchestrator PTY Ready.\x1b[0m");

    const resizeObserver = new ResizeObserver(() => {
      fitAddon.current?.fit();
      if (isRunningRef.current && term.current) {
        invoke("resize_pty", {
          id: sessionId.current,
          rows: term.current.rows,
          cols: term.current.cols,
        }).catch(console.error);
      }
    });
    resizeObserver.observe(terminalRef.current);

    const onDataDisposable = term.current.onData((data) => {
      if (isRunningRef.current) {
        invoke("write_pty", { id: sessionId.current, data }).catch(console.error);
      }
    });

    // Auto-start
    handleStart();

    return () => {
      resizeObserver.disconnect();
      onDataDisposable.dispose();
      handleStop();
      term.current?.dispose();
    };
  }, []); // Only run once on mount

  return (
    <div 
      className="flex flex-col h-full w-full rounded-md overflow-hidden border border-border nodrag nopan nowheel"
      onKeyDownCapture={(e) => {
        // Stop React Flow from swallowing keyboard events (like Backspace, Delete, Arrows)
        e.stopPropagation();
      }}
    >
      <div className="bg-muted p-2 flex items-center justify-between border-b border-border">
        <span className="text-xs font-mono text-muted-foreground truncate">
          {commandLine || "No command"}
        </span>
        {!isRunning && (
          <button
            onClick={handleStart}
            className="ml-2 px-2 py-0.5 text-[10px] uppercase font-bold bg-primary text-primary-foreground rounded hover:bg-primary/90"
            title="Restart process"
          >
            Restart
          </button>
        )}
      </div>
      <div className="flex-1 min-h-[200px] w-full bg-[#0d0d0d] p-1" ref={terminalRef} />
    </div>
  );
};
