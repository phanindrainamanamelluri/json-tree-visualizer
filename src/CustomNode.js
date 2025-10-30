import React from "react";
import { Handle, Position } from "reactflow";

export default function CustomNode({ data }) {
  const { label, path, type } = data;

  const bg =
    type === "object"
      ? "linear-gradient(135deg, #22c55e, #15803d)" // green
      : type === "array"
      ? "linear-gradient(135deg, #3b82f6, #1d4ed8)" // blue
      : "linear-gradient(135deg, #f59e0b, #d97706)"; // amber

  const borderColor =
    type === "object"
      ? "#16a34a"
      : type === "array"
      ? "#2563eb"
      : "#d97706";

  const color = type === "primitive" ? "#000" : "#fff";

  return (
    <div style={{ minWidth: 100, textAlign: "center" }}>
      <div
        style={{
          background: bg,
          color,
          borderRadius: 10,
          padding: "8px 12px",
          fontWeight: 600,
          border: `2px solid ${borderColor}`,
          boxShadow: `0 0 12px ${borderColor}60`,
          transition: "transform 0.2s ease",
        }}
        className="custom-node"
      >
        <div style={{ fontSize: 13 }}>{label}</div>
      </div>

      <div
        style={{
          fontSize: 11,
          color: "var(--muted)",
          marginTop: 4,
          textAlign: "center",
        }}
      >
        {path}
      </div>

      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: borderColor,
          borderRadius: "50%",
          width: 8,
          height: 8,
        }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: borderColor,
          borderRadius: "50%",
          width: 8,
          height: 8,
        }}
      />
    </div>
  );
}
