import { memo, useState } from "react";
import { Handle, Position } from "@xyflow/react";
import ReactMarkdown from "react-markdown";

import { AgentTerminal } from "../terminal/agent-terminal";
import { Textarea } from "./textarea";

export const TextNode = memo(({ data, isConnectable, selected }: any) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(data.text || "New Text");

  return (
    <div
      className={`bg-background border rounded shadow-sm p-2 min-w-[150px] transition-all ${selected ? "border-primary ring-2 ring-primary" : "border-border"}`}
      onDoubleClick={() => setIsEditing(true)}
    >
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={isConnectable}
      />
      {isEditing ? (
        <input
          autoFocus
          className="bg-muted text-foreground p-1 text-sm rounded w-full outline-none"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => {
            setIsEditing(false);
            data.onChange?.({ text, name: text });
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setIsEditing(false);
              data.onChange?.({ text, name: text });
            }
          }}
        />
      ) : (
        <div className="text-sm p-1 cursor-text min-h-[24px] select-none">
          {text}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={isConnectable}
      />
    </div>
  );
});

export const MarkdownNode = memo(({ data, isConnectable, selected }: any) => {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(
    data.content || "## Markdown Note\nDouble click to edit.",
  );

  return (
    <div
      className={`bg-card text-card-foreground border rounded shadow-md w-[300px] transition-all ${selected ? "border-primary ring-2 ring-primary" : "border-border"}`}
      onDoubleClick={() => !isEditing && setIsEditing(true)}
    >
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={isConnectable}
      />
      <div className="flex justify-between items-center bg-muted p-2 rounded-t border-b border-border">
        <span className="text-xs font-semibold">{data.name || "Note"}</span>
      </div>
      <div className="p-4 max-h-[300px] overflow-auto">
        {isEditing ? (
          <Textarea
            autoFocus
            className="w-full h-[200px] nodrag nowheel nopan"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={() => {
              setIsEditing(false);
              data.onChange?.({ content });
            }}
            onKeyDownCapture={(e) => e.stopPropagation()}
          />
        ) : (
          <div className="prose prose-sm dark:prose-invert select-none">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={isConnectable}
      />
    </div>
  );
});

export const AgentNode = memo(({ data, isConnectable, selected }: any) => {
  return (
    <div
      className={`bg-card border rounded shadow-lg w-[1000px] transition-all ${selected ? "border-primary ring-2 ring-primary" : "border-border"}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={isConnectable}
      />

      <div className="flex justify-between items-center bg-muted p-1 rounded-t border-b border-border">
        <span className="text-sm font-semibold flex items-center gap-2">
          🤖 {data.name || "Agent"}
        </span>
      </div>

      <div className="p-2 h-[700px]">
        <AgentTerminal
          commandLine={data.commandLine || ""}
          personaId={data.personaId || ""}
        />
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={isConnectable}
      />
    </div>
  );
});
