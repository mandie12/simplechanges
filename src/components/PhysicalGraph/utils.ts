import { PhysicalCapacityCustomNode } from "@/utils/types";
import { NoDataNodeError, RetryableNodeError } from "@/components/ErrorHandling";
import PhysicalCapacityCommonNode from "./PhysicalGraphCommonNode";
import { Edge, Position } from "@xyflow/react";
import { ELEMENT_TYPES } from "@/utils/constants";

// Each node has an element type defined, and depending on the element type it will be located detect type of node (elemetn type) and define its position on layout

// constant on node sizes and positions
export const nodeWidth = 350;
export const nodeHeight = 150;
export const commonNodeXPosition = 45;

// define default viewport
export const screenWidth = window.innerWidth;
export const defaultViewport = { x: screenWidth / 3, y: 100, zoom: 0.9 };

// Define Types
export const nodeTypes = {
  commonNode: PhysicalCapacityCommonNode,
  errorNode: RetryableNodeError,
  noDataNode: NoDataNodeError,
};

// Calculate path of edges (from - to) between nodes
export const calculateEdgePath = (
  source: { x: number; y: number },
  target: { x: number; y: number }
) => {
  const midX = (source.x + target.x) / 2;
  return `M${source.x},${source.y} L${midX},${source.y} L${midX},${target.y} L${target.x},${target.y}`;
};

// detect type of node (elemetn type) and define its position on layout
export const getLayoutedElements = (
  nodes: PhysicalCapacityCustomNode[],
  edges: Edge[],
  nodeExtraHeight: number
) => {
  const groups = {
    oltCabinet: nodes.filter(
      (node) => node.data.element_type === ELEMENT_TYPES.OLT_CABINET
    ),
    l3Cabinet: nodes.filter(
      (node) => node.data.element_type === ELEMENT_TYPES.L3_CABINET
    ),
    l4Cabinet: nodes.filter(
      (node) => node.data.element_type === ELEMENT_TYPES.L4_CABINET
    ),
  };

  let maxWidth = 0;

  const groupHeights = {
    oltCabinet: 0,
    L3Cabinet: 0,
    L4Cabinet: 0,
  };

  const groupWidths = {
    oltCabinet: 0,
    L3Cabinet: 0,
    L4Cabinet: 0,
  };

  const layoutColumn = (
    nodes: PhysicalCapacityCustomNode[],
    startX: number,
    startY: number
  ) => {
    let columnHeight = 0;
    let columnWidth = 0;
    const layoutedNodes = nodes.map((node, index) => {
      node.position = {
        x: startX,
        y: startY + index * (nodeHeight + nodeExtraHeight + 20),
      };
      node.targetPosition = "left" as Position;
      node.sourcePosition = "right" as Position;
      columnWidth = Math.max(columnWidth, nodeWidth);
      columnHeight = Math.max(
        columnHeight,
        node.position.y + nodeHeight - startY
      );
      return node;
    });
    return { layoutedNodes, columnHeight, columnWidth };
  };

  // nodes position
  const { layoutedNodes: layoutedOLTCabinet, columnWidth: oltCabinetWidth } =
    layoutColumn(groups.oltCabinet, 0, 0);

  const { layoutedNodes: layoutedL3Cabinets, columnWidth: l3CabinetWidth } =
    layoutColumn(groups.l3Cabinet, oltCabinetWidth + 100, 0);

  const { layoutedNodes: layoutedL4Cabinets, columnWidth: l4CabinetWidth } =
    layoutColumn(groups.l4Cabinet, l3CabinetWidth + oltCabinetWidth + 200, 0);

  maxWidth = oltCabinetWidth + l3CabinetWidth + l4CabinetWidth + 10;

  const layoutedEdges = updateEdgePaths(edges, [
    ...layoutedOLTCabinet,
    ...layoutedL3Cabinets,
    ...layoutedL4Cabinets,
  ]);

  return {
    nodes: [
      ...layoutedOLTCabinet,
      ...layoutedL3Cabinets,
      ...layoutedL4Cabinets,
    ],
    edges: layoutedEdges,
    maxWidth,
    groupHeights,
    groupWidths,
  };
};

// Dynamically update edge paths to connect more than 1 node
export const updateEdgePaths = (
  edges: Edge[],
  nodes: PhysicalCapacityCustomNode[]
) => {
  return edges.map((edge) => {
    const sourceNode = nodes.find((n) => n.id === edge.source);
    const targetNode = nodes.find((n) => n.id === edge.target);
    if (sourceNode && targetNode) {
      edge.sourceHandle = null;
      edge.targetHandle = null;
      edge.type = "default";
      edge.data = {
        ...edge.data,
        path: calculateEdgePath(
          {
            x: sourceNode.position.x + nodeWidth,
            y: sourceNode.position.y + nodeHeight / 2,
          },
          {
            x: targetNode.position.x,
            y: targetNode.position.y + nodeHeight / 2,
          }
        ),
      };
    }
    return edge;
  });
};
