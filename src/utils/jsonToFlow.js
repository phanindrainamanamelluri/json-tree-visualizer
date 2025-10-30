let nodeId = 0;

export function jsonToFlow(data, parentId = null, key = "root", depth = 0, yOffset = 0) {
  const nodes = [];
  const edges = [];

  const id = `node-${nodeId++}`;
  const type = Array.isArray(data)
    ? "array"
    : typeof data === "object" && data !== null
    ? "object"
    : "primitive";

  const label =
    type === "primitive" ? `${key}: ${String(data)}` : key;

  nodes.push({
    id,
    type: "custom",
    data: { label, type, path: parentId ? `${key}` : "$" },
    position: { x: depth * 200, y: yOffset },
  });

  if (parentId) {
    edges.push({ id: `e-${parentId}-${id}`, source: parentId, target: id });
  }

  if (type === "object") {
    let index = 0;
    for (const k in data) {
      const { nodes: cNodes, edges: cEdges } = jsonToFlow(
        data[k],
        id,
        k,
        depth + 1,
        yOffset + 100 * (index + 1)
      );
      nodes.push(...cNodes);
      edges.push(...cEdges);
      index++;
    }
  } else if (type === "array") {
    data.forEach((item, i) => {
      const { nodes: cNodes, edges: cEdges } = jsonToFlow(
        item,
        id,
        `[${i}]`,
        depth + 1,
        yOffset + 100 * (i + 1)
      );
      nodes.push(...cNodes);
      edges.push(...cEdges);
    });
  }

  return { nodes, edges };
}
