// src/App.js
import React, { useCallback, useRef, useState, useEffect } from "react";
import ReactFlow, {
  Background,
  Controls,
  ReactFlowProvider,
  useReactFlow,
} from "reactflow";
import "reactflow/dist/style.css";
import { jsonToFlow } from "./utils/jsonToFlow";
import CustomNode from "./CustomNode";
import copy from "copy-to-clipboard";
import domtoimage from "dom-to-image";
import "./App.css";

// ---------- Node Types ----------
const nodeTypes = { custom: CustomNode };

// ---------- Sample JSON ----------
const SAMPLE = `{
  "user": {
    "id": 1,
    "name": "John Doe",
    "address": {
      "city": "New York",
      "country": "USA"
    },
    "items": [
      {"name": "item1"},
      {"name": "item2"}
    ]
  }
}`;

// ---------- Flow Wrapper ----------
function FlowWrapper({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  selectedNodeId,
  setRfInstance,
  onNodeClick,
}) {
  const rf = useReactFlow();

  useEffect(() => {
    if (setRfInstance) setRfInstance(rf);
  }, [rf, setRfInstance]);

  const highlighted = nodes.map((n) => {
    if (n.id === selectedNodeId) {
      return {
        ...n,
        style: {
          ...n.style,
          boxShadow: "0 0 0 4px rgba(99,102,241,0.2)",
          border: "2px solid #4f46e5",
          borderRadius: 8,
        },
      };
    }
    return n;
  });

  return (
    <ReactFlow
      nodes={highlighted}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onNodeClick={onNodeClick}
      fitView
      style={{ width: "100%", height: "480px" }}
    >
      <Controls />
      <Background gap={12} />
    </ReactFlow>
  );
}

// ---------- Main App ----------
export default function App() {
  const [jsonText, setJsonText] = useState(SAMPLE);
  const [error, setError] = useState("");
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [status, setStatus] = useState("");
  const [theme, setTheme] = useState("light");
  const rfInstanceRef = useRef(null);

  // ---------- Parse and Visualize JSON ----------
  const visualize = () => {
    try {
      const parsed = JSON.parse(jsonText);
      const conv = jsonToFlow(parsed);
      setNodes(conv.nodes);
      setEdges(conv.edges);
      setError("");
      setStatus(`Tree generated (${conv.nodes.length} nodes)`);
      setSelectedNodeId(null);
    } catch (e) {
      setError("Invalid JSON: " + e.message);
    }
  };

  useEffect(() => {
    visualize();
  }, []);

  const setRfInstance = (rf) => (rfInstanceRef.current = rf);

  // ---------- Search by Key or Value ----------
  const searchPath = (query) => {
    setStatus("");
    const p = query.trim().toLowerCase();
    if (!p) {
      setStatus("Enter a key or value to search");
      return;
    }

    const found = nodes.find(
      (n) =>
        n.data &&
        (n.data.label.toLowerCase().includes(p) ||
          (n.data.value && String(n.data.value).toLowerCase().includes(p)))
    );

    if (found) {
      setSelectedNodeId(found.id);
      if (rfInstanceRef.current) {
        const { x, y } = found.position;
        rfInstanceRef.current.setCenter(x, y, { duration: 800, zoom: 1.5 });
      }
      setStatus(`Match found: ${found.data.label}`);
    } else {
      setSelectedNodeId(null);
      setStatus("No match found");
    }
  };

  // ---------- Node Click: Copy Path ----------
  const onNodeClick = (event, node) => {
    if (node?.data?.path) {
      copy(node.data.path);
      setStatus(`Copied path ${node.data.path}`);
      setSelectedNodeId(node.id);
      if (rfInstanceRef.current)
        rfInstanceRef.current.setCenter(node.position.x, node.position.y, {
          duration: 600,
        });
    }
  };

  const clearAll = () => {
    setJsonText("");
    setNodes([]);
    setEdges([]);
    setError("");
    setStatus("Cleared");
  };

  const downloadImage = async () => {
    try {
      const el = document.querySelector(".reactflow-wrapper");
      const dataUrl = await domtoimage.toPng(el);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "json-tree.png";
      a.click();
    } catch (e) {
      setStatus("Could not export image: " + e.message);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h2>JSON Tree Visualizer</h2>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div className="small">Theme</div>
          <button
            className="btn secondary"
            onClick={() => {
              const t = theme === "light" ? "dark" : "light";
              setTheme(t);
              document.documentElement.setAttribute("data-theme", t);
            }}
          >
            {theme === "light" ? "Dark" : "Light"}
          </button>
        </div>
      </div>

      <div className="grid">
        {/* ---------- Left: JSON Input ---------- */}
        <div className="card">
          <strong>JSON Input</strong>
          <textarea
            className="json-input"
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder={SAMPLE}
          />

          <div className="controls">
            <button className="btn" onClick={visualize}>
              Generate Tree
            </button>
            <button className="btn secondary" onClick={clearAll}>
              Clear
            </button>
            <button className="btn secondary" onClick={downloadImage}>
              Download Image
            </button>
          </div>

          {error && <div style={{ color: "red", marginTop: 8 }}>{error}</div>}

          <div style={{ marginTop: 12 }}>
            <div style={{ fontWeight: 600 }}>Search Key or Value</div>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <input
                placeholder="e.g. city, item1, John, country"
                style={{
                  flex: 1,
                  padding: 8,
                  borderRadius: 6,
                  border: "1px solid #e6edf3",
                }}
                id="searchInput"
              />
              <button
                className="btn"
                onClick={() => {
                  const val = document.getElementById("searchInput").value;
                  searchPath(val);
                }}
              >
                Search
              </button>
            </div>
            <div className="info">
              Tip — Click any node to copy its JSON path.  
              You can search by key (<code>city</code>) or value (<code>John</code>).
            </div>
            <div className="status" style={{ marginTop: 8 }}>
              {status}
            </div>
          </div>
        </div>

        {/* ---------- Right: React Flow Tree ---------- */}
        <div className="card reactflow-wrapper">
          <ReactFlowProvider>
            <FlowWrapper
              nodes={nodes}
              edges={edges}
              onNodesChange={() => {}}
              onEdgesChange={() => {}}
              selectedNodeId={selectedNodeId}
              setRfInstance={setRfInstance}
              onNodeClick={onNodeClick}
            />
          </ReactFlowProvider>
        </div>
      </div>
    </div>
  );
}
