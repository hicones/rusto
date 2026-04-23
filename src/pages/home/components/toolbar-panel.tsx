import { Panel } from "@xyflow/react";
import { Button } from "@/components/ui/button";
import { NotepadText, Terminal, Type } from "lucide-react";
import { InfoTip } from "@/components/app/infotip";

interface ToolbarPanelProps {
  addNode: (type: "textNode" | "markdownNode" | "agentNode") => void;
}

export function ToolbarPanel({ addNode }: ToolbarPanelProps) {
  return (
    <Panel
      position="center-right"
      className="flex flex-col items-center gap-4 p-4 rounded-2xl border border-border backdrop-blur-xs"
    >
      <InfoTip label="Text">
        <Button
          variant="outline"
          size="icon-lg"
          onClick={() => addNode("textNode")}
        >
          <Type />
        </Button>
      </InfoTip>

      <InfoTip label="Note">
        <Button
          variant="outline"
          size="icon-lg"
          onClick={() => addNode("markdownNode")}
        >
          <NotepadText />
        </Button>
      </InfoTip>

      <InfoTip label="Agent">
        <Button
          variant="default"
          size="icon-lg"
          onClick={() => addNode("agentNode")}
        >
          <Terminal />
        </Button>
      </InfoTip>
    </Panel>
  );
}
