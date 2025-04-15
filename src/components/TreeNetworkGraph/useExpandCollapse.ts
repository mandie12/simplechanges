import { useMemo } from "react";
import { Edge } from "reactflow";
import Dagre from "@dagrejs/dagre";

import {
  splitterL3ContainerXPosition,
  splitterXPosition,
  setContainerXYAndHeight,
  paddingTopSplitterContainer,
  nodeWidth,
  singleContainerWidth,
} from "./utils";
import { DataNodeType, ExpandCollapseNode } from "./types";

export type UseExpandCollapseOptions = {
  layoutNodes?: boolean;
  treeWidth?: number;
  treeHeight?: number;
};

const cabinetExtraSpacing = (
  index: number,
  newY: number,
  yourl3splitter2Nodes: ExpandCollapseNode[]
): number => {
  console.log("TYPE yourl3splitter2Nodes", yourl3splitter2Nodes);
  if (index === 0) {
    return newY - paddingTopSplitterContainer;
  } else if (index > 0 && yourl3splitter2Nodes.length === 0) {
    return newY + paddingTopSplitterContainer;
  } else if (index > 0 && yourl3splitter2Nodes.length > 0) {
    return newY - 10;
  }
  return 0;
};

function filterCollapsedChildren(
  dagre: Dagre.graphlib.Graph,
  node: ExpandCollapseNode
) {
  // 🚨 The current types for some of dagre's methods are incorrect. In future
  // versions of dagre this should be fixed, but for now we need to cast the return
  // value to keep TypeScript happy.
  const children = dagre.successors(node.id) as unknown as string[] | undefined;

  // Update this node's props so it knows if it has children and can be expanded
  // or not.
  node.data.expandable = !!children?.length;

  // If the node is collpased (ie it is not expanded) then we want to remove all
  // of its children from the graph *and* any of their children.
  if (!node.data.expanded) {
    while (children?.length) {
      const child = children.pop()!;

      children.push(...(dagre.successors(child) as unknown as string[]));
      dagre.removeNode(child);
    }
  }
}

const getNodeType = (type: string | undefined) => {
  if (type === "oltGroup") {
    return "oltGroup";
  } else if (type === "l3SplitterGroupNode") {
    return "l3SplitterGroupNode";
  } else if (type === "L4SplitterGroupNode") {
    return "L4SplitterGroupNode";
  } else {
    return "custom";
  }
};

// const checkNoOverlapOnContainers = (allNodes) => {
//   const listOfL3Cabinets = allNodes.filter(
//     (n) => n.type === "l3SplitterGroupNode"
//   );

//   const cabinetsUpdatedPosition = listOfL3Cabinets.map((n, index) => {
//     if (index === 0) {
//       return n;
//     } else {
//       //check previous cabinet y position and height
//       let cabinetAboveYouHeight = listOfL3Cabinets[index - 1].height ;
//       let cabinetAboveYouHeight=listOfL3Cabinets[index-1]
//     }
//   });

//   return allNodes;
// };

function useExpandCollapse(
  nodes: ExpandCollapseNode[],
  edges: Edge[],
  {
    layoutNodes = true,
    treeWidth = 500,
    treeHeight = 200,
  }: UseExpandCollapseOptions = {}
): { nodes: ExpandCollapseNode[]; edges: Edge[] } {
  return useMemo(() => {
    if (!layoutNodes) return { nodes, edges };

    // 1. Create a new instance of `Dagre.graphlib.Graph` and set some default
    // properties.
    const dagre = new Dagre.graphlib.Graph()
      .setDefaultEdgeLabel(() => ({}))
      .setGraph({ rankdir: "LR" });

    // 2. Add each node and edge to the dagre graph. Instead of using each node's
    // intrinsic width and height, we tell dagre to use the `treeWidth` and
    // `treeHeight` values. This lets you control the space between nodes.
    for (const node of nodes) {
      dagre.setNode(node.id, {
        width: treeWidth,
        height: treeHeight,
        data: node.data,
      });
    }

    for (const edge of edges) {
      dagre.setEdge(edge.source, edge.target);
    }

    // 3. Iterate over the nodes *again* to determine which ones should be hidden
    // based on expand/collapse state. Hidden nodes are removed from the dagre
    // graph entirely.
    for (const node of nodes) {
      filterCollapsedChildren(dagre, node);
    }

    // 4. Run the dagre layouting algorithm.
    Dagre.layout(dagre);

    // 5. Return a new array of layouted nodes. This will not include any nodes
    // that were removed from the dagre graph in step 3.
    //
    // 💡 `Array.flatMap` can act as a *filter map*. If we want to remove an
    // element from the array, we can return an empty array in this iteration.
    // Otherwise, we can map the element like normal and wrap it in a singleton
    // array.
    const getNodes = () =>
      nodes.flatMap((node) => {
        // This node might have been filtered out by `filterCollapsedChildren` if
        // any of its ancestors were collpased.
        if (!dagre.hasNode(node.id)) return [];

        const { x, y } = dagre.node(node.id);

        const type = getNodeType(node.type);

        const position = { x, y };

        // 🚨 `filterCollapsedChildren` *mutates* the data object of a node. React
        // will not know the data has changed unless we create a new object here.
        const data = { ...node.data };

        return [{ ...node, position, type, data }];
      });

    //loop through all nodes again and set x and y for containers and nodes
    const updateContainerNode = (nodes: ExpandCollapseNode[]) => {
      return nodes.flatMap((node) => {
        // This node might have been filtered out by `filterCollapsedChildren` if
        // any of its ancestors were collpased.
        if (!dagre.hasNode(node.id)) return [];

        const { x, y } = dagre.node(node.id);

        const type = getNodeType(node.type);

        let position;
        if (
          node.type === "oltGroup" ||
          node.type === "L4SplitterGroupNode" ||
          node.type === "l3SplitterGroupNode"
        ) {
          position = setContainerXYAndHeight(nodes, node.id, node.type);

          //Has no chilren remove container node from list
          if (position.y === -1) {
            return [];
          }

          position = position;
        } else {
          position = { x, y };
        }
        // 🚨 `filterCollapsedChildren` *mutates* the data object of a node. React
        // will not know the data has changed unless we create a new object here.
        const data = { ...node.data };

        return [{ ...node, position, type, data }];
      });
    };

    const checkOverlap = (nodes: ExpandCollapseNode[]) => {
      console.log("TYPE Check nodes", nodes);
      let listOfL3Cabinets = [];
      listOfL3Cabinets = nodes.filter((n) => n.type === "l3SplitterGroupNode");
      console.log("listOfL3Cabinets", listOfL3Cabinets);

      let nodesPerCabinet = [];

      nodesPerCabinet = listOfL3Cabinets.map((obj) =>
        nodes.filter(
          (node) =>
            node.data.customParentId === obj.id &&
            node.data.type === "l3splitter1"
        )
      );

      console.log("nodesPerCabinet", nodesPerCabinet);

      const updatedList: ExpandCollapseNode[] = [];

      let newY = 0;

      nodesPerCabinet.map((nodesArray, index) => {
        //only check when index is 1
        let l3splitters2sCabinetAbove: ExpandCollapseNode[] = [];
        let yAxisOfAllSplittersAboveSorted: number[] = [];

        let yourl3splitter2Nodes = [];
        let yAxisOfYourL3SplitterNodes = [];

        yourl3splitter2Nodes = nodes.filter(
          (n) =>
            n.data.type === "l3Splitter2" &&
            n.data.customParentId === listOfL3Cabinets[index].id
        );

        yAxisOfYourL3SplitterNodes = yourl3splitter2Nodes
          .map((splitter2) => splitter2.position.y)
          .sort(function (a: number, b: number) {
            return a - b;
          });

        // console.log("your nodes", yourl3splitter2Nodes);

        if (index > 0) {
          l3splitters2sCabinetAbove = nodes.filter(
            (n) =>
              n.data.type === "l3Splitter2" &&
              n.data.customParentId === listOfL3Cabinets[index - 1].id
          );

          yAxisOfAllSplittersAboveSorted = l3splitters2sCabinetAbove
            .map((splitter2) => splitter2.position.y)
            .sort(function (a: number, b: number) {
              return a - b;
            });
          console.log(
            "yAxisOfAllSplittersAboveSorted",
            yAxisOfAllSplittersAboveSorted
          );
        }

        if (index === 0) {
          //index y anywhere
          console.log("cabinet 0");
          newY = newY + 20;
        } else if (
          index !== 0 &&
          l3splitters2sCabinetAbove?.length === 0 &&
          yourl3splitter2Nodes?.length === 0
        ) {
          console.log(
            "cabinet 1 onwards and no splitters above and you have no splitters"
          );
          newY = newY + 100;
        } else if (
          index !== 0 &&
          l3splitters2sCabinetAbove?.length > 0 &&
          yourl3splitter2Nodes?.length === 0
        ) {
          console.log(
            "cabinet 1 onwards and splitters above you but you have no splitters"
          );
          console.log("cabinet 2 ");
          console.log("l3splitters2sCabinetAbove", l3splitters2sCabinetAbove);

          //need to loop through them all and get the last one
          newY =
            newY +
            yAxisOfAllSplittersAboveSorted[
              l3splitters2sCabinetAbove.length - 1
            ] +
            300;

          console.log("Y here", newY);
        } else if (
          index !== 0 &&
          l3splitters2sCabinetAbove?.length > 0 &&
          yourl3splitter2Nodes?.length > 0
        ) {
          console.log(
            "cabinet 1 onwards and splitters above you and you have splitters"
          );
          console.log("yourl3splitter2Nodes", yourl3splitter2Nodes);

          //unusual scenario where L3Splitter2 uses empty space of the previous cabinets L3Splitter1 without a node move our L3Splitter down by 150
          // if()
          //need to loop through them all and get the first one
          newY = yAxisOfYourL3SplitterNodes[0];
        } else if (
          index !== 0 &&
          l3splitters2sCabinetAbove.length === 0 &&
          yourl3splitter2Nodes?.length > 0
        ) {
          console.log(
            "cabinet 1 onwards and no splitters above you and you have splitters"
          );
          newY = yAxisOfYourL3SplitterNodes[0];
        } else {
          console.log("should not be in this scenarior");
          console.log("l3splitters2sCabinetAbove", l3splitters2sCabinetAbove);
          console.log("yourl3splitter2Nodes", yourl3splitter2Nodes);
        }

        updatedList.push({
          id: listOfL3Cabinets[index].id,
          data: { ...listOfL3Cabinets[index].data },
          measured: {
            width: singleContainerWidth,
            height: nodesArray.length * 130,
          },
          position: {
            x: splitterL3ContainerXPosition,
            y: cabinetExtraSpacing(index, newY, yourl3splitter2Nodes),
          },
          type: "l3SplitterGroupNode",
          zIndex: 1,
        });
        // }

        console.log("l3splitters2sCabinetAbove", l3splitters2sCabinetAbove);

        let nodeY = 0;
        nodeY = nodeY + newY;
        console.log("Y here", newY);

        //nodes mapping
        return nodesArray.map((node, i) => {
          if (index === 0 && i === 0) {
            console.log("first node first cabinet", nodeY);
            nodeY = nodeY;
          } else if (index === 0) {
            console.log("first cabinet consiquitve nodes");
            nodeY = nodeY + 150;
          } else if (
            index > 0 &&
            i === 0 &&
            l3splitters2sCabinetAbove?.length === 0 &&
            yourl3splitter2Nodes?.length === 0
          ) {
            console.log(
              " second cabinet onwards node 1 no splitters above  and u have no splitters"
            );
            nodeY = nodeY + 40;
          } else if (
            index > 0 &&
            i === 0 &&
            l3splitters2sCabinetAbove?.length > 0 &&
            yourl3splitter2Nodes?.length === 0
          ) {
            console.log(
              " second cabinet onwards node 1 and splitters2 above you and u have no splitters"
            );
            nodeY = nodeY + 40;
          } else if (
            index > 0 &&
            i === 0 &&
            l3splitters2sCabinetAbove?.length === 0 &&
            yourl3splitter2Nodes?.length > 0
          ) {
            console.log(
              " second cabinet onwards node 1 no splitters above and u have splitters"
            );
            nodeY = nodeY + 40;
          } else if (
            index > 0 &&
            i === 0 &&
            l3splitters2sCabinetAbove?.length > 0 &&
            yourl3splitter2Nodes?.length > 0
          ) {
            console.log(
              " second cabinet onwards node 1 and splitters2 above you and u have splitters"
            );
            nodeY = nodeY + 200;
          }

          // else if(i===nodesArray.length-1)
          // {
          //   console.log(" last node in the container lets put some space between us")
          //   nodeY = nodeY +
          // }
          else {
            console.log("all other nodes in container");
            nodeY = nodeY + 150;
          }

          // else if (index >0  && i === 0 && l3splitters2sCabinetAbove?.length > 0) { //they have l3 splitters
          //   console.log("second cabinet and onwards and they have l3splitters node 1")
          //   nodeY;
          // }
          // else if(i === 0 && index >0) { //first node in next cabinet
          //   nodeY=nodeY +30 +paddingTopSplitterContainer;
          // }

          // else if (i === 0  && l3splitters2sCabinetAbove?.length === 0) {
          //   console.log("first node in my cabinet")
          //   nodeY =nodeY +30 +paddingTopSplitterContainer;
          // }
          //  else {
          //   nodeY = nodeY + 150;
          // }

          updatedList.push({
            id: node.id,
            data: { ...node.data },
            measured: { width: nodeWidth, height: 85 },
            position: { x: splitterXPosition, y: nodeY },
            type: "custom",
            zIndex: 10,
          });

          newY = nodeY;

          return {
            id: node.id,
            data: { ...node.data },
            position: { x: splitterXPosition, y: nodeY },
            type: "custom",
            zIndex: 10,
          };
        });
      });

      //List of nodes ids with updated x,y position
      const getIdsUpdatedLis = updatedList.map((newNodes) => newNodes.id);

      //loop through all nodes and then look for nodes that have new x,y and add that instead of node
      const allNodes = nodes.map((n) => {
        if (getIdsUpdatedLis.includes(n.id)) {
          const list = updatedList.filter((r) => r.id === n.id);
          // console.log("list", list);
          if (list.length === 1) {
            return list[0];
          }
        }
        return n;
      });
      return allNodes;
    };

    return {
      nodes: checkOverlap(updateContainerNode(getNodes())),
      edges,
    };
  }, [nodes, edges, layoutNodes, treeWidth, treeHeight]);
}

export default useExpandCollapse;
