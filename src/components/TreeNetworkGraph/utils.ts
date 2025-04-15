import {
  type Node,
  type NodeOrigin,
  type Rect,
  Box,
  Edge,
  ReactFlowInstance,
} from "@xyflow/react";
// @todo import from @xyflow/react when fixed
import {
  boxToRect,
  getNodePositionWithOrigin,
  rectToBox,
} from "@xyflow/system";
import { RefObject } from "react";
import { ExpandCollapseNode } from "./types";

// we have to make sure that parent nodes are rendered before their children
export const sortNodes = (a: Node, b: Node): number => {
  if (a.type === b.type) {
    return 0;
  }
  return a.type === "group" && b.type !== "group" ? -1 : 1;
};

export const getId = (prefix = "node") => `${prefix}_${Math.random() * 10000}`;

export const getNodePositionInsideParent = (
  node: Partial<Node>,
  groupNode: Node
) => {
  const position = node.position ?? { x: 0, y: 0 };
  const nodeWidth = node.measured?.width ?? 0;
  const nodeHeight = node.measured?.height ?? 0;
  const groupWidth = groupNode.measured?.width ?? 0;
  const groupHeight = groupNode.measured?.height ?? 0;

  if (position.x < groupNode.position.x) {
    position.x = 0;
  } else if (position.x + nodeWidth > groupNode.position.x + groupWidth) {
    position.x = groupWidth - nodeWidth;
  } else {
    position.x = position.x - groupNode.position.x;
  }

  if (position.y < groupNode.position.y) {
    position.y = 0;
  } else if (position.y + nodeHeight > groupNode.position.y + groupHeight) {
    position.y = groupHeight - nodeHeight;
  } else {
    position.y = position.y - groupNode.position.y;
  }

  return position;
};

export const getBoundsOfBoxes = (box1: Box, box2: Box): Box => ({
  x: Math.min(box1.x, box2.x),
  y: Math.min(box1.y, box2.y),
  x2: Math.max(box1.x2, box2.x2),
  y2: Math.max(box1.y2, box2.y2),
});

export const getRelativeNodesBounds = (
  nodes: Node[],
  nodeOrigin: NodeOrigin = [0, 0]
): Rect => {
  if (nodes.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }
  const box = nodes.reduce(
    (currBox, node) => {
      const { x, y } = getNodePositionWithOrigin(node, nodeOrigin);
      // console.log("here value y", y);
      // console.log("here value currbox", currBox);
      return getBoundsOfBoxes(
        currBox,
        rectToBox({
          x,
          y,
          width: node.width || 0,
          height: node.height || 0,
        })
      );
    },
    { x: Infinity, y: Infinity, x2: -Infinity, y2: -Infinity }
  );

  // console.log("box", box);
  // console.log(boxToRect(box));
  const result = boxToRect(box);
  // console.log(result);
  return result;
};

interface NodePosition {
  x: number;
  y: number;
  height: number;
  width: number;
}

export const setContainerXYAndHeight = (
  nodes: Node[],
  id: string,
  type: string
): NodePosition => {
  const paddingLeftContainer = 40;

  let position: NodePosition;

  // filter all nodes find child nodes of id
  const childNodes = nodes.filter((n) => n.data.customParentId === id);
  if (childNodes.length === 0) {
    return (position = {
      x: 0,
      y: -1, //-1 represents no children
      height: 0,
      width: 0,
    });
  }
  const rect = getRelativeNodesBounds(childNodes);

  if (type === "L4SplitterGroupNode") {
    position = {
      x: rect.x - paddingLeftContainer,
      y: rect.y - 20,
      height: rect.height + paddingLeftContainer,
      width: rect.width,
    };
  } else {
    position = {
      x: rect.x - paddingLeftContainer,
      y: rect.y - paddingTopContainer,
      height: rect.height + paddingLeftContainer,
      width: rect.width,
    };
  }

  return position;
};

//[SEACH] Extended fitview function
const reactFlowGraphViewConstant = 0.9;

export const handleCenterScreen = (
  reactFlowInstance: RefObject<ReactFlowInstance<
    ExpandCollapseNode,
    Edge
  > | null>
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

//[SEACH] Wait for layout updates
export const waitForNextFrame = () =>
  new Promise((resolve) => requestAnimationFrame(resolve));

export const nodeWidth = 280;
export const singleContainerWidth = 240;

export const cabinetPadding = 100;
export const cabinetOuterPadding = 10;
export const nodePadding = 20;
export const paddingTopSplitterContainer = 20;
export const paddingBottomSplitterContainer = 55;
export const paddingTopContainer = 100;

export const splitterL3ContainerXPosition = 1115;
export const splitterXPosition = 1150;

export const splitterL4ContainerXPosition = 1300;
export const splitterL4XPosition = 1335;

// define default viewport
export const screenWidth = window.innerWidth;
export const defaultViewport = { x: screenWidth / 3, y: 250, zoom: 0.9 };
