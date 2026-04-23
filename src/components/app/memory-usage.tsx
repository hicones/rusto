import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Microchip } from "lucide-react";

export function MemoryUsage() {
  const [memory, setMemory] = useState<number>(0);

  useEffect(() => {
    const fetchMemory = async () => {
      try {
        const mem = await invoke<number>("get_memory_usage");
        setMemory(mem);
      } catch (error) {
        console.error("Failed to fetch memory usage:", error);
      }
    };

    fetchMemory();
    const interval = setInterval(fetchMemory, 2000);
    return () => clearInterval(interval);
  }, []);

  const formatMemory = (bytes: number) => {
    if (bytes === 0) return "0 MB";
    const mb = bytes / 1024 / 1024;
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <span className="text-muted-foreground flex items-center gap-1 font-mono">
      <Microchip className="size-4" /> MEM: {formatMemory(memory)}
    </span>
  );
}
