"use client";

import { useCallback, useState, useMemo, useRef, useEffect } from "react";
import {
  ReactFlow,
  Background,
  useNodesState,
  Edge,
  BackgroundVariant,
  ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import {
  PhysicalCapacityCustomNode,
  PhysicalCapacityL3Cabinet,
  PhysicalCapacityL4Cabinet,
  PhysicalCapacityOLTData,
  PhysicalCapacityOLTDataResponse,
} from "@/utils/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import BackButton from "@/components/BackButton";
import { ELEMENT_TYPES } from "@/utils/constants";
import { RetryableCardError } from "@/components/ErrorHandling";
import { fetchPhysicalCapacityOLTData } from "@/services/api/siteOlts";
import { reactFlowBackgroundColor } from "@/utils/colorConstants";
import {
  commonNodeXPosition,
  defaultViewport,
  getLayoutedElements,
  nodeHeight,
  nodeTypes,
  nodeWidth,
} from "./utils";

export default function PhysicalCapacityOLTGraph() {
  const reactFlowInstance = useRef<ReactFlowInstance<
    PhysicalCapacityCustomNode,
    Edge
  > | null>(null);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [nodes, setNodes] = useNodesState<PhysicalCapacityCustomNode>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [OLTData, setOLTData] = useState<PhysicalCapacityOLTData>();
  const [nodeExtraHeight, setNodeExtraHeight] = useState(0); // Only when the node needs to include extra content (for ex: extra messages)

  const siteId = searchParams.get("siteId") || "";
  const siteName = searchParams.get("siteName") || "";
  const oltName = pathname.split("/")[3]?.split("?")[0] || "";

  // Fetch data: OLT Cabinet -> L3 Cabinets -> L4 Cabinets
  const {
    data: OLTFetchData,
    isLoading: isOLTDataLoading,
    error: isErrorOLTFetchData,
    refetch: refetchOLT,
  } = useQuery<PhysicalCapacityOLTDataResponse>({
    queryKey: ["oltData", siteId, siteName, oltName],
    queryFn: () => fetchPhysicalCapacityOLTData(siteId, oltName),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins
  });

  // Calculate vertical node position
  const getNodeYPosition = (childNodeID: number) => {
    const commonNodeYPosition = 200;
    const commonNodeHeightAndSpace = 150;

    if (childNodeID === 0) {
      return commonNodeYPosition;
    } else {
      return commonNodeYPosition + commonNodeHeightAndSpace * childNodeID;
    }
  };

  const processOLTData = async (data: PhysicalCapacityOLTDataResponse) => {
    try {
      if (!data) {
        throw new Error("No data received");
      }

      if (data?.statusCode === 404) {
        const noDataNode: PhysicalCapacityCustomNode = {
          id: "error",
          type: "noDataNode",
          position: { x: 0, y: getNodeYPosition(0) },
          data: {
            nodeName: "Error Node",
            element_type: ELEMENT_TYPES.OLT_CABINET,
          },
        };
        setNodes([noDataNode]);
      } else if (data?.statusCode !== 200) {
        const errorNode: PhysicalCapacityCustomNode = {
          id: "error",
          type: "errorNode",
          position: { x: 0, y: getNodeYPosition(0) },
          data: {
            nodeName: "Error Node",
            element_type: ELEMENT_TYPES.OLT_CABINET,
            onRetry: () => refetchOLT(),
          },
        };
        setNodes([errorNode]);
      } else if (data?.statusCode === 200) {
        const olt_data = data.data;
        setOLTData(olt_data);
        // OLT Node
        const oltNode = {
          id: `oltcabinet-${olt_data.name}`,
          type: "commonNode",
          position: { x: commonNodeXPosition, y: getNodeYPosition(0) },
          data: {
            nodeName: olt_data.name,
            nodeType: olt_data.element_type,
            element_type: ELEMENT_TYPES.OLT_CABINET,
            hasSource: true,
            isExpanded: true,
            totalPorts: olt_data.total_ports,
            connectedPorts: olt_data.connected_ports,
            homesPassed: olt_data.home_passed,
            capacityUsed: olt_data.capacity_used,
            severity: olt_data.olt_severity,
            hasChildIssue: olt_data.has_child_capacity_issue,
            capacityIssueCategory: olt_data.capacity_issue_category,
          },
        } as PhysicalCapacityCustomNode;

        const newNodes = [oltNode] as PhysicalCapacityCustomNode[];

        // L3 Cabinet Nodes and Edges
        if (olt_data?.l3_cabinets && olt_data?.l3_cabinets.length) {
          const l3CabinetNodes = olt_data.l3_cabinets.map(
            (l3Cabinet, index) => {
              // Add extra height on the nodes
              if (
                l3Cabinet.capacity_issue_category !== undefined &&
                l3Cabinet.capacity_issue_category !== null
              ) {
                setNodeExtraHeight(40);
              }

              return {
                id: `l3cabinet-${l3Cabinet.name}`,
                type: "commonNode",
                position: {
                  x: commonNodeXPosition + nodeWidth,
                  y: getNodeYPosition(index),
                },
                data: {
                  nodeName: l3Cabinet.name,
                  nodeType: l3Cabinet.element_type,
                  element_type: ELEMENT_TYPES.L3_CABINET,
                  hasTarget: true,
                  hasSource: true,
                  isExpanded: false,
                  totalPorts: l3Cabinet.total_ports,
                  connectedPorts: l3Cabinet.connected_ports,
                  homesPassed: l3Cabinet.home_passed,
                  capacityUsed: l3Cabinet.capacity_used,
                  severity: l3Cabinet.l3_severity,
                  hasChildIssue: l3Cabinet.has_child_capacity_issue
                    ? true
                    : false,
                  hasParentIssue: l3Cabinet.has_parent_capacity_issue,
                  capacityIssueCategory: l3Cabinet.capacity_issue_category,
                },
                parentNode: oltNode.id,
              };
            }
          );

          newNodes.push(...l3CabinetNodes);
          setNodes(newNodes);

          const newEdges = l3CabinetNodes.map((l3Cabinet) => ({
            id: `edge-${oltNode.id}-${l3Cabinet.id}`,
            source: oltNode.id,
            target: l3Cabinet.id,
            type: "smoothstep",
          }));
          setEdges((prevEdges) => [...prevEdges, ...newEdges]);
        } else {
          //l3_cabinets empty
          const noDataNode: PhysicalCapacityCustomNode = {
            id: "error",
            type: "noDataNode",
            position: { x: 0, y: getNodeYPosition(0) },
            data: {
              nodeName: "Error Node",
              element_type: ELEMENT_TYPES.OLT_CABINET,
            },
          };

          setNodes(
            (
              prevNodes: PhysicalCapacityCustomNode[]
            ): PhysicalCapacityCustomNode[] => [...prevNodes, noDataNode]
          );

          const newEdge = {
            id: `edge-${oltNode.id}-${noDataNode.id}`,
            source: oltNode.id,
            target: noDataNode.id,
            type: "smoothstep",
          };
          setEdges((prevEdges) => [...prevEdges, newEdge]);
        }
      }
    } catch (error) {
      console.error("Error processing data:", error);
      setNodes([
        {
          id: "error",
          type: "errorNode",
          position: { x: 0, y: 0 },
          data: {
            nodeName: "Connection Error",
            element_type: ELEMENT_TYPES.OLT_CABINET,
            onRetry: refetchOLT,
          },
        },
      ]);
    }
  };

  const getChildNodes = (parentNode: PhysicalCapacityCustomNode) => {
    if (!OLTData) return [];
    const { element_type, nodeName } = parentNode.data;

    let childData: (PhysicalCapacityL3Cabinet | PhysicalCapacityL4Cabinet)[];
    if (element_type === ELEMENT_TYPES.OLT_CABINET) {
      childData = OLTData.l3_cabinets;
    } else if (element_type === ELEMENT_TYPES.L3_CABINET) {
      const l3Cabinet = OLTData.l3_cabinets.find((l3) => l3.name === nodeName);
      childData = l3Cabinet ? l3Cabinet.l4_cabinets : [];
    } else {
      return [];
    }

    if (!childData) return [];

    const childNodes = childData.map((child, index) => {
      const childId =
        child.element_type == ELEMENT_TYPES.L3_CABINET
          ? `l3cabinet-${child.name}`
          : `l4cabinet-${child.name}`;

      const childSeverity =
        "l3_severity" in child ? child.l3_severity : child.l4_severity;

      // Add extra height on the nodes
      if (
        child.capacity_issue_category !== undefined &&
        child.capacity_issue_category !== null
      ) {
        setNodeExtraHeight(40);
      }

      return {
        id: childId,
        type: "commonNode",
        position: {
          x: parentNode.position.x + nodeWidth,
          y: getNodeYPosition(index),
        },
        data: {
          nodeName: child.name,
          nodeType: child.element_type,
          element_type: child.element_type,
          hasTarget:
            child.element_type == ELEMENT_TYPES.L3_CABINET ||
            child.element_type == ELEMENT_TYPES.L4_CABINET
              ? true
              : false,
          hasSource:
            child.element_type == ELEMENT_TYPES.L4_CABINET ? false : true,
          isExpanded: false,
          totalPorts: child.total_ports,
          connectedPorts: child.connected_ports,
          homesPassed: child.home_passed,
          capacityUsed: child.capacity_used,
          severity: childSeverity,
          hasChildIssue: child.has_child_capacity_issue,
          hasParentIssue: child.has_parent_capacity_issue,
          capacityIssueCategory: child.capacity_issue_category,
        },
        parentNode: parentNode.id,
      };
    });
    return childNodes;
  };

  const getChildEdges = (parentNode: PhysicalCapacityCustomNode) => {
    const childNodes = getChildNodes(parentNode);
    if (!childNodes) return [];
    return childNodes.map((child) => ({
      id: `edge-${parentNode.id}-${child.id}`,
      source: parentNode.id,
      target: child.id,
      type: "smoothstep",
    }));
  };

  const getAllDescendants = (
    nodeId: string,
    nodes: PhysicalCapacityCustomNode[]
  ): string[] => {
    const children = nodes.filter((n) => n.parentNode === nodeId);
    return children.reduce((acc, child) => {
      return [...acc, child.id, ...getAllDescendants(child.id, nodes)];
    }, [] as string[]);
  };

  const repositionNodes = (nodes: PhysicalCapacityCustomNode[]) => {
    const sortedNodes = [...nodes].sort((a, b) => a.position.y - b.position.y);
    let currentY = 0;

    return sortedNodes.map((node) => {
      const newNode = { ...node, position: { ...node.position, y: currentY } };
      currentY += nodeHeight + 20;
      return newNode;
    });
  };

  const expandNode = useCallback(
    (node: PhysicalCapacityCustomNode) => {
      if (!node.data.element_type) return;

      const isExpanded = node.data.isExpanded;

      setNodes((prevNodes) => {
        const nodeId = node.id;
        let updatedNodes = prevNodes.map((n) => {
          if (n.id === nodeId) {
            return {
              ...n,
              data: { ...n.data, isExpanded: !isExpanded },
            };
          }
          return n;
        });

        if (isExpanded) {
          // Collapse: Remove child nodes and edges
          const descendantIds = getAllDescendants(nodeId, prevNodes);
          updatedNodes = updatedNodes.filter(
            (n) => !descendantIds.includes(n.id)
          );
          setEdges((prevEdges) =>
            prevEdges.filter(
              (edge) =>
                !descendantIds.includes(edge.target) && edge.source !== nodeId
            )
          );

          // Reposition remaining nodes
          updatedNodes = repositionNodes(updatedNodes);
        } else {
          // Expand: Add child nodes and edges
          const childNodes = getChildNodes(node);
          const parentY = node.position.y;

          // Push down all nodes below the parent
          updatedNodes = updatedNodes.map((n) => {
            if (n.position.y > parentY) {
              return {
                ...n,
                position: {
                  x: n.position.x,
                  y: n.position.y + childNodes.length * (nodeHeight + 20),
                },
              };
            }
            return n;
          });

          updatedNodes = [...updatedNodes, ...childNodes];

          const newEdges = getChildEdges(node);
          setEdges((prevEdges) => {
            const existingEdgeIds = new Set(prevEdges.map((edge) => edge.id));
            const filteredNewEdges = newEdges.filter(
              (edge) => !existingEdgeIds.has(edge.id)
            );
            return [...prevEdges, ...filteredNewEdges];
          });
        }

        return updatedNodes;
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [OLTData, getChildNodes, getChildEdges]
  );

  const handleNodeClick = useCallback(
    (event: React.MouseEvent, node: PhysicalCapacityCustomNode) => {
      if (!(event.target as HTMLElement).closest(".react-flow__handle")) {
        return;
      }
      return expandNode(node as PhysicalCapacityCustomNode);
    },
    [expandNode]
  );

  const visibleNodes = useMemo(() => {
    return nodes.filter((node) => {
      if (node.type === "errorNode" || node.type === "noDataNode") return true;

      if (node.type === "commonNode") {
        const parentId = node.parentNode;
        const parent = parentId ? nodes.find((n) => n.id === parentId) : null;
        return !parent || parent.data.isExpanded;
      }
      return true;
    });
  }, [nodes]);

  const { nodes: layoutedNodes, edges: layoutedEdges } = useMemo(() => {
    const filteredNodes = visibleNodes.filter(
      (node): node is PhysicalCapacityCustomNode => {
        if (
          "type" in node &&
          (node.type === "commonNode" ||
            node.type === "errorNode" ||
            node.type === "noDataNode")
        ) {
          return !("hidden" in node) || !node.hidden;
        }

        return false;
      }
    );

    return getLayoutedElements(filteredNodes, edges, nodeExtraHeight);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleNodes, edges]);

  // Fetch initial OLT Cabinet + expanded L3 Cabinets
  useEffect(() => {
    if (OLTFetchData) {
      processOLTData(OLTFetchData);
    }

    // remove nodes and edges for re-render
    return () => {
      setNodes([]);
      setEdges([]);
      setOLTData(undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [OLTFetchData]);

  if (isErrorOLTFetchData) {
    return (
      <div className="flex items-center justify-center h-full">
        <RetryableCardError onRetry={refetchOLT} />
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height: "calc(100vh )" }}>
      <LoadingSpinner isLoading={isOLTDataLoading} />
      <ReactFlow
        nodes={[...layoutedNodes] as PhysicalCapacityCustomNode[]}
        edges={layoutedEdges}
        nodeTypes={nodeTypes}
        onInit={(instance) => {
          reactFlowInstance.current = instance;
        }}
        onNodeClick={handleNodeClick}
        defaultViewport={defaultViewport}
      >
        <BackButton
          backToURL={`plan/sites/${siteId}?siteId=${siteId}&siteName=${siteName}`}
          label={`Back to ${siteName}`}
        />
        <Background
          color="#DDDDDD"
          bgColor={reactFlowBackgroundColor}
          variant={BackgroundVariant.Dots}
          gap={12}
          size={1}
        />
      </ReactFlow>
    </div>
  );
}
