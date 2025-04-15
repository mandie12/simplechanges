import { CustomNode } from "@/utils/types";
import LTSplitterGroupNode from "./LTSplitterGroupNode";
import OltCustomNode from "./OLTContainer";
import CommonNode from "./SiteCommonNode";
import { RetryableNodeError } from "@/components/ErrorHandling";
import { ELEMENT_TYPES } from "@/utils/constants";
import { Edge, Position, ReactFlowInstance } from "@xyflow/react";
import { RefObject } from "react";

// Each node has an element type defined, and depending on the element type it will be located detect type of node (elemetn type) and define its position on layout

// constant on node sizes and positions
export const nodeWidth = 350;
export const nodeHeight = 100;
export const commonNodeXPosition = 45;
const reactFlowGraphViewConstant = 0.9;

// define default viewport
export const screenWidth = window.innerWidth;
export const defaultViewport = { x: screenWidth / 3, y: 250, zoom: 0.9 };

// Define Types
export const nodeTypes = {
  containerNode: OltCustomNode,
  ltSplitterGroup: LTSplitterGroupNode,
  commonNode: CommonNode,
  errorNode: RetryableNodeError,
};

export const NODE_CONTAINERS_TYPES = {
  LT_CARDS_PON_PORTS: "ltCardPonPortGroup",
  L3_SPLITTERS: "l3SplitterGroup",
  L4_SPLITTERS: "l4SplitterGroup",
};

export type NodeType = (typeof ELEMENT_TYPES)[keyof typeof ELEMENT_TYPES];

// Calculate path of edges (from - to) between nodes
export const calculateEdgePath = (
  source: { x: number; y: number },
  target: { x: number; y: number }
) => {
  const midX = (source.x + target.x) / 2;
  return `M${source.x},${source.y} L${midX},${source.y} L${midX},${target.y} L${target.x},${target.y}`;
};

// detect type of node (elemetn type) and define its position on layout
export const getLayoutedElements = (nodes: CustomNode[], edges: Edge[]) => {
  const groups = {
    ltCards: nodes.filter(
      (node) => node.data.element_type === ELEMENT_TYPES.LT_CARD
    ),
    ponPorts: nodes.filter(
      (node) => node.data.element_type === ELEMENT_TYPES.PON_PORT
    ),
    l3Splitters: nodes.filter(
      (node) => node.data.element_type === ELEMENT_TYPES.L3_SPLITTER_1
    ),
    l32ndSplitters: nodes.filter(
      (node) => node.data.element_type === ELEMENT_TYPES.L3_SPLITTER_2
    ),
    l4Splitters: nodes.filter(
      (node) => node.data.element_type === ELEMENT_TYPES.L4_SPLITTER_1
    ),
    onuDevices: nodes.filter(
      (node) => node.data.element_type === ELEMENT_TYPES.ONU
    ),
  };

  let maxWidth = 0;
  const groupHeights = {
    ltCardPonPort: 0,
    l3Splitters: 0,
    l4Splitters: 0,
  };
  const groupWidths = {
    ltCardPonPort: 0,
    l3Splitters: 0,
    l4Splitters: 0,
  };

  const layoutColumn = (
    nodes: CustomNode[],
    startX: number,
    startY: number
  ) => {
    let columnHeight = 0;
    let columnWidth = 0;
    const layoutedNodes = nodes.map((node, index) => {
      node.position = {
        x: startX,
        y:
          node?.data?.element_type !== ELEMENT_TYPES.L4_SPLITTER_1
            ? startY + index * (nodeHeight + 20)
            : node.position.y,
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

  // LT Card + PON Port nodes position
  const {
    layoutedNodes: layoutedLTCards,
    columnHeight: ltCardHeight,
    columnWidth: ltCardWidth,
  } = layoutColumn(groups.ltCards, 0, 0);
  const {
    layoutedNodes: layoutedPONPorts,
    columnHeight: ponPortHeight,
    columnWidth: ponPortWidth,
  } = layoutColumn(groups.ponPorts, ltCardWidth + 50, 0);
  groupHeights.ltCardPonPort = Math.max(ltCardHeight, ponPortHeight);
  groupWidths.ltCardPonPort = ltCardWidth + ponPortWidth + 50;

  // L3 Splitter 1 + L3 Splitter 2 nodes position
  const {
    layoutedNodes: layoutedL3Splitters,
    columnHeight: l3SplitterHeight,
    columnWidth: l3SplitterWidth,
  } = layoutColumn(groups.l3Splitters, groupWidths.ltCardPonPort + 100, 0);
  const {
    layoutedNodes: layoutedL32ndSplitters,
    columnHeight: l32ndSplitterHeight,
    columnWidth: l32ndSplitterWidth,
  } = layoutColumn(
    groups.l32ndSplitters,
    groupWidths.ltCardPonPort + l3SplitterWidth + 150,
    0
  );
  groupHeights.l3Splitters = Math.max(l3SplitterHeight, l32ndSplitterHeight);
  groupWidths.l3Splitters = l3SplitterWidth + l32ndSplitterWidth + 50;

  // L4 Splitter 1 nodes position
  const {
    layoutedNodes: layoutedL4Splitters,
    columnHeight: l4SplitterHeight,
    columnWidth: l4SplitterWidth,
  } = layoutColumn(
    groups.l4Splitters,
    groupWidths.ltCardPonPort + groupWidths.l3Splitters + 200,
    0
  );

  // ONU nodes position
  const { layoutedNodes: layoutedONUDevices } = layoutColumn(
    groups.onuDevices,
    groupWidths.ltCardPonPort + groupWidths.l3Splitters + l4SplitterWidth + 300,
    0
  );
  groupHeights.l4Splitters = Math.max(l4SplitterHeight);
  groupWidths.l4Splitters = l4SplitterWidth;

  maxWidth =
    groupWidths.ltCardPonPort +
    groupWidths.l3Splitters +
    groupWidths.l4Splitters +
    10;

  const layoutedEdges = updateEdgePaths(edges, [
    ...layoutedLTCards,
    ...layoutedPONPorts,
    ...layoutedL3Splitters,
    ...layoutedL32ndSplitters,
    ...layoutedL4Splitters,
    ...layoutedONUDevices,
  ]);

  return {
    nodes: [
      ...layoutedLTCards,
      ...layoutedPONPorts,
      ...layoutedL3Splitters,
      ...layoutedL32ndSplitters,
      ...layoutedL4Splitters,
      ...layoutedONUDevices,
    ],
    edges: layoutedEdges,
    maxWidth,
    groupHeights,
    groupWidths,
  };
};

// Dynamically update edge paths to connect more than 1 node
export const updateEdgePaths = (edges: Edge[], nodes: CustomNode[]) => {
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

// check if node is visible, and hide the hierarchy related of nodes
export const isNodeVisible = (
  node: CustomNode,
  expandedNodes: Set<string>,
  allNodes: CustomNode[]
): boolean => {
  if (!node.parentNode) return true;
  let currentNode = node;
  while (currentNode.parentNode) {
    if (!expandedNodes.has(currentNode.id)) return false;
    const parentNode = allNodes.find((n) => n.id === currentNode.id);
    if (!parentNode) break;
    currentNode = parentNode;
  }
  return true;
};

// Wait for layout updates
export const waitForNextFrame = () =>
  new Promise((resolve) => requestAnimationFrame(resolve));

// Extended fitview function
export const handleCenterScreen = (
  reactFlowInstance: RefObject<ReactFlowInstance<CustomNode, Edge> | null>
) => {
  setTimeout(() => {
    if (reactFlowInstance.current) {
      reactFlowInstance.current.fitView({
        padding: reactFlowGraphViewConstant,
        duration: 500,
      });
    }
  }, 50);
};

// Calculate vertical node position
export const getNodeYPosition = (childNodeID: number) => {
  const commonNodeYPosition = 200;
  const commonNodeHeightAndSpace = 150;

  if (childNodeID === 0) {
    return commonNodeYPosition;
  } else {
    return commonNodeYPosition + commonNodeHeightAndSpace * childNodeID;
  }
};

// Toggle node containers visibility (OLT cabinet, L3 cabinet and L4 cabinet)
export const isContainerVisible = (
  containerId: string,
  nodes: CustomNode[]
): boolean => {
  const containerNodes = nodes.filter((node) => {
    if (!("data" in node) || !node.data.element_type) return false;

    const elementType = node.data.element_type as NodeType;

    if (containerId === NODE_CONTAINERS_TYPES.LT_CARDS_PON_PORTS) {
      return (
        elementType === ELEMENT_TYPES.LT_CARD ||
        elementType === ELEMENT_TYPES.PON_PORT
      );
    } else if (containerId === NODE_CONTAINERS_TYPES.L3_SPLITTERS) {
      return (
        elementType === ELEMENT_TYPES.L3_SPLITTER_1 ||
        elementType === ELEMENT_TYPES.L3_SPLITTER_2
      );
    } else if (containerId.startsWith(NODE_CONTAINERS_TYPES.L4_SPLITTERS)) {
      return elementType === ELEMENT_TYPES.L4_SPLITTER_1;
    }
    return false;
  });

  return (
    containerNodes.length > 0 &&
    containerNodes.some((node) => !("hidden" in node) || !node.hidden)
  );
};

// reposition group of nodes automatically, after collapsing a related parent node
export const repositionNodes = (nodes: CustomNode[]) => {
  const sortedNodes = [...nodes].sort((a, b) => a.position.y - b.position.y);
  let currentY = 0;
  return sortedNodes.map((node) => {
    const newNode = {
      ...node,
      position: {
        ...node.position,
        y:
          //added condition to stop l4 splitter 1 nodes from repositioning and use initial y position
          node.data.element_type !== ELEMENT_TYPES.L4_SPLITTER_1
            ? currentY
            : node.position.y,
      },
    };
    currentY += nodeHeight + 20;
    return newNode;
  });
};

// extract LT Card Name from PON Port name
export const extractLTCardName = (ponPortName: string) => {
  // Pattern: OLTName.LT(number).PON(number)
  const parts = ponPortName.split(".");
  if (parts.length >= 3) {
    return parts.slice(0, 2).join(".");
  }
  return "";
};
