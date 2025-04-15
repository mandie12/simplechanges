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
import { useSidebar } from "@/components/ui/sidebar";
import { useQuery } from "@tanstack/react-query";
import { fetchLTCards } from "@/services/api/ltCards";
import { fetchPONPorts } from "@/services/api/ponPorts";
import { fetchL3Cabinet } from "@/services/api/l3Cabinet";
import { fetchL4Cabinet } from "@/services/api/l4Cabinet";
import { fetchONUDevices } from "@/services/api/onuDevices";
import { RetryableCardError } from "@/components/ErrorHandling";
import { usePathname } from "next/navigation";
import {
  ContainerNode,
  CustomNode,
  LTCardsResponse,
  LTPonPortsResponse,
  L3CabinetResponse,
  L4CabinetResponse,
  ONUDevicesResponse,
} from "@/utils/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import BackButton from "@/components/BackButton";
import { ELEMENT_TYPES } from "@/utils/constants";
import { fetchSiteSingleOlt } from "@/services/api/siteOlts";
import {
  commonNodeXPosition,
  defaultViewport,
  extractLTCardName,
  getLayoutedElements,
  getNodeYPosition,
  handleCenterScreen,
  isContainerVisible,
  NODE_CONTAINERS_TYPES,
  nodeHeight,
  nodeTypes,
  nodeWidth,
  repositionNodes,
  waitForNextFrame,
} from "./OLD_utils";
import { reactFlowBackgroundColor } from "@/utils/colorConstants";
import {
  fetchHierarchyDataWithoutOlt,
  HierarchyDataWithoutOltResponse,
} from "@/services/api/hierarchyData";
import { toast } from "@/hooks/use-toast";
import { toastDurationConstant } from "@/utils/toastConstant";

//initialize node and cabinet paddings and height
const cabinetPadding = 100;
const cabinetOuterPadding = 10;
const nodePadding = 20;
const l4NodeHeight = 100;

//calculate nodes y position based on previous nodes and cabinets
const calculateNodeYPosition = (
  l4Cabinets: L4CabinetResponse,
  cabinetIndex: number,
  nodeIndex: number
) => {
  if (cabinetIndex === 0) {
    if (nodeIndex === 0) {
      return cabinetPadding / 2 - 50; //add only top padding
    } else {
      return nodeIndex * l4NodeHeight + nodeIndex * nodePadding;
    }
  } else {
    let allPrevCabsNodes = 0;
    for (let i = 1; i <= cabinetIndex; i++) {
      allPrevCabsNodes += l4Cabinets?.data?.[i - 1]?.l4_splitter_1s?.length;
    }
    if (nodeIndex === 0) {
      return (
        allPrevCabsNodes * l4NodeHeight +
        allPrevCabsNodes * nodePadding +
        cabinetIndex * cabinetPadding +
        cabinetIndex * cabinetOuterPadding
      );
    } else {
      return (
        allPrevCabsNodes * l4NodeHeight +
        allPrevCabsNodes * nodePadding +
        cabinetIndex * cabinetPadding +
        cabinetIndex * cabinetOuterPadding +
        nodeIndex * l4NodeHeight +
        nodeIndex * nodePadding
      );
    }
  }
};

//calculates the l4 container y position based on previous cabinets and nodes inside them
const calculateL4ContainerYPosition = (
  l4Cabinets: L4CabinetResponse,
  cabinetIndex: number
) => {
  let allPrevCabsNodes = 0;
  for (let i = 1; i <= cabinetIndex; i++) {
    allPrevCabsNodes += l4Cabinets?.data?.[i - 1]?.l4_splitter_1s?.length;
  }
  return (
    allPrevCabsNodes * l4NodeHeight +
    allPrevCabsNodes * nodePadding +
    cabinetIndex * cabinetPadding +
    cabinetIndex * cabinetOuterPadding -
    50
  );
};

export default function OltLevelGraph() {
  const reactFlowInstance = useRef<ReactFlowInstance<CustomNode, Edge> | null>(
    null
  );
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { setOpen } = useSidebar();

  const [nodes, setNodes] = useNodesState<CustomNode>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const [LTCardName, setLTCardName] = useState<string>("");
  const [PONPortName, setPONPortName] = useState<string>("");
  const [L3Splitter1Name, setL3Splitter1Name] = useState<string>("");
  const [L3Splitter2Name, setL3Splitter2Name] = useState<string>("");
  const [L4CabinetName, setL4CabinetName] = useState<string>("");
  const [L4Splitter1Name, setL4Splitter1Name] = useState<string>("");
  const [actualNode, setActualNode] = useState<CustomNode>();
  const [isLoading, setIsLoading] = useState(false);

  const [isFetchPONPort, setIsFetchPONPort] = useState(false);
  const [isFetchL3Cabinet, setIsFetchL3Cabinet] = useState(false);
  const [isFetchL4Cabinet, setIsFetchL4Cabinet] = useState(false);
  const [isFetchONUDevices, setIsFetchONUDevices] = useState(false);
  const [searchFeature, setSearchFeature] = useState(false);

  const siteId = searchParams.get("siteId") || "";
  const siteName = searchParams.get("siteName") || "";
  const oltName = pathname.split("/")[2]?.split("?")[0] || "";
  const showRightSidebar = searchParams.get("showRightSidebar");
  const nodeNameFromURL = searchParams.get("nodeName");
  const nodeTypeFromURL = searchParams.get("nodeType");
  const [l3cabinetName, setL3CabinetName] = useState("L3 Cabinet");
  const [l4Cabinets, setL4Cabinets] = useState<L4CabinetResponse>();

  // fetch OLT Data
  const { data: oltData } = useQuery({
    queryKey: ["OLT-oltData", siteId],
    queryFn: () => fetchSiteSingleOlt(siteId, oltName),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
  });

  // fetch lite hierarchy of element
  const { data: hierarchyData } = useQuery({
    queryKey: ["OLT-hierarchyData", nodeNameFromURL, nodeTypeFromURL],
    queryFn: () =>
      fetchHierarchyDataWithoutOlt(nodeNameFromURL, nodeTypeFromURL),
    enabled: searchFeature && !!nodeNameFromURL && !!nodeTypeFromURL,
  });

  // fetch LT Cards
  const {
    data: ltCardsData,
    refetch: refetchLTCards,
    error: isFetchLTCardsError,
  } = useQuery<LTCardsResponse>({
    queryKey: ["OLT-ltCards", siteId, siteName, oltName],
    queryFn: () => fetchLTCards(siteId, oltName),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
  });

  // fetch PON Ports
  const { data: ponPortsData, refetch: refetchPonPorts } =
    useQuery<LTPonPortsResponse>({
      queryKey: ["OLT-ponPorts", siteId, siteName, oltName, LTCardName],
      queryFn: () => fetchPONPorts(siteId, oltName, LTCardName),
      staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
      enabled: isFetchPONPort && !!LTCardName,
    });

  // fetch L3 Cabinet (L3 Splitter 1 + L3 Splitter 2)
  const { data: l3CabinetData, refetch: refetchL3Cabinet } =
    useQuery<L3CabinetResponse>({
      queryKey: [
        "OLT-l3Cabinet",
        siteId,
        siteName,
        oltName,
        LTCardName,
        PONPortName,
      ],
      queryFn: () => fetchL3Cabinet(siteId, oltName, LTCardName, PONPortName),
      staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
      enabled: isFetchL3Cabinet && !!LTCardName && !!PONPortName,
    });

  // fetch L4 Cabinet (L4 Splitter 1)
  const { data: l4CabinetData, refetch: refetchL4Cabinet } =
    useQuery<L4CabinetResponse>({
      queryKey: [
        "OLT-l4Cabinet",
        siteId,
        siteName,
        oltName,
        LTCardName,
        PONPortName,
        L3Splitter1Name,
        L3Splitter2Name,
      ],
      queryFn: () =>
        fetchL4Cabinet(
          siteId,
          oltName,
          LTCardName,
          PONPortName,
          L3Splitter1Name,
          L3Splitter2Name
        ),
      staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
      enabled:
        isFetchL4Cabinet &&
        !!LTCardName &&
        !!PONPortName &&
        !!L3Splitter1Name &&
        !!L3Splitter2Name,
    });

  // fetch ONUs
  const { data: ONUDevicesData, refetch: refetchONUDevices } =
    useQuery<ONUDevicesResponse>({
      queryKey: [
        "OLT-onuDevices",
        siteId,
        siteName,
        oltName,
        LTCardName,
        PONPortName,
        L3Splitter1Name,
        L3Splitter2Name,
        L4CabinetName,
        L4Splitter1Name,
      ],
      queryFn: () =>
        fetchONUDevices(
          siteId,
          oltName,
          LTCardName,
          PONPortName,
          L3Splitter1Name,
          L3Splitter2Name,
          L4CabinetName,
          L4Splitter1Name
        ),
      staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
      enabled:
        isFetchONUDevices &&
        !!LTCardName &&
        !!PONPortName &&
        !!L3Splitter1Name &&
        !!L3Splitter2Name &&
        !!L4CabinetName &&
        !!L4Splitter1Name,
    });

  // [SEARCH FEATURE]  process hierarchy to display all the path of expanded nodes
  const processHierarchy = useCallback(
    async (data: HierarchyDataWithoutOltResponse["data"]) => {
      if (!data || !nodeNameFromURL || !nodes) return;
      toast({
        title: "Searching element...",
        description: `${nodeTypeFromURL}:  ${nodeNameFromURL}`,
        duration: toastDurationConstant,
      });

      // Map hierarchy data returned to element names
      const hierarchyNodeNames = [
        data.olt_lt_card_name,
        data.olt_pon_port_name,
        data.l3_cabinet_name,
        data.l3_splitter_1_name,
        data.l3_splitter_2_name,
        data.l4_cabinet_name,
        data.l4_splitter_name,
        data.element_name,
      ];

      // Filter out null values
      const filteredHierarchyNodeNames = hierarchyNodeNames.filter(
        (nodeName) => nodeName !== null
      );

      // Find the path to the target node
      const path = findNodePath(filteredHierarchyNodeNames, nodeNameFromURL);

      if (!path) {
        toast({
          title: "Error",
          description: `Element not present on the hierarchy`,
          duration: toastDurationConstant,
        });
        return;
      }
      // Expand nodes along the path
      for (const nodeName of path) {
        const reactFlowNode = nodes.find((n) => n.data.nodeName === nodeName);
        if (
          reactFlowNode &&
          !expandedNodes.has(reactFlowNode.id) &&
          nodeNameFromURL !== nodeName
        ) {
          await handleNodeClick(null, reactFlowNode);

          //find the currentNode and set the isExpanded to true
          const currentNode = nodes.find((node) => {
            return node.data.nodeName === nodeName;
          });
          if (currentNode && currentNode.data) {
            currentNode.data.isExpanded = true;
          }

          await waitForNextFrame();
        } else if (nodeNameFromURL === nodeName) {
          handleCenterScreen(reactFlowInstance);
        }

        if (reactFlowNode?.data.nodeName === nodeNameFromURL) {
          // stop searching and expanding nodes
          toast({
            title: "Element found",
            description: `${nodeTypeFromURL}:  ${nodeNameFromURL}`,
            duration: toastDurationConstant,
          });
          setSearchFeature(false);
          return;
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nodeNameFromURL, nodeTypeFromURL, expandedNodes, nodes]
  );

  // [SEARCH FEATURE] node path filtering
  const findNodePath = (
    hierarchyNodeNames: string[],
    targetName: string
  ): string[] | null => {
    if (!hierarchyNodeNames || !targetName) return null;

    // Check if the target is an ONU
    if (nodeTypeFromURL === ELEMENT_TYPES.ONU) {
      // Handle ONU path
      return hierarchyNodeNames;
    }

    // Check if the target is a regular node in the hierarchy
    if (hierarchyNodeNames.includes(targetName)) {
      return hierarchyNodeNames.slice(
        0,
        hierarchyNodeNames.indexOf(targetName) + 1
      );
    }
    // If the target node is not found in the hierarchy or as an ONU, return null
    return null;
  };

  // [FETCH] process returned data and allocate nodes with information
  const fetchInitialLTCards = async () => {
    try {
      setIsLoading(true);

      let ltCards: LTCardsResponse | undefined;

      if (ltCardsData) {
        ltCards = ltCardsData;
      } else {
        const { data } = await refetchLTCards();
        ltCards = data;
      }

      if (ltCards) {
        // validate for error node
        if (!ltCards?.data || ltCards?.data?.lt_cards?.length === 0) {
          const testNode: CustomNode = {
            id: "error",
            type: "errorNode",
            position: { x: commonNodeXPosition, y: getNodeYPosition(0) },
            data: {
              nodeName: "Error Node",
              element_type: ELEMENT_TYPES.LT_CARD,
              onRetry: () => refetchLTCards(),
            },
          };
          setNodes([testNode]);
        } else if (ltCards?.data?.lt_cards) {
          const ltCardNodes = ltCards.data.lt_cards.map(
            (ltCard, index: number) =>
              ({
                id: `ltcard-${ltCard.name}`,
                type: "commonNode",
                position: {
                  x: commonNodeXPosition,
                  y: getNodeYPosition(index),
                },
                data: {
                  nodeName: ltCard.name,
                  nodeType: ltCard.element_type,
                  hasOutage: ltCard.has_outage,
                  isNodeAlarm: ltCard?.summary?.alarms?.length ? true : false,
                  element_type: ELEMENT_TYPES.LT_CARD,
                  nodeOnlineNo: ltCard.summary.total_connected_devices,
                  nodeOfflineNo: ltCard.summary.connected_devices_offline,
                  hasTarget: false,
                  hasSource: true,
                  summary: ltCard.summary,
                  details: ltCard.details,
                  alarms: ltCard.summary.alarms ? ltCard.summary.alarms[0] : [],
                  hasParentAlarm: ltCard.summary.has_parent_alarm,
                  hasChildAlarm: ltCard.summary.has_child_alarm,
                  isExpanded:
                    actualNode?.data.nodeName === ltCard.name ? true : false,
                },
              } as CustomNode)
          );

          setNodes(ltCardNodes);
        }
        handleCenterScreen(reactFlowInstance);
      }
    } catch (error) {
      console.error("Error fetching LT Cards:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // [FETCH] process returned data and allocate nodes with information
  const handlePonPortsFetch = async (node: CustomNode) => {
    try {
      setIsLoading(true);
      let ponPorts: LTPonPortsResponse | undefined;

      if (ponPortsData) {
        ponPorts = ponPortsData;
      } else {
        const { data } = await refetchPonPorts();
        ponPorts = data;
      }
      if (ponPorts && ponPorts?.data?.length > 0) {
        const newPonPortNodes = ponPorts.data.map(
          (ponPort, index) =>
            ({
              id: `${node.id}-ponport-${ponPort.name}`,
              type: "commonNode",
              position: {
                x: node.position.x + nodeWidth + 50,
                y: node.position.y + index * (nodeHeight + 20),
              },
              data: {
                nodeName: ponPort.name,
                nodeType: ponPort.element_type,
                hasOutage: ponPort.has_outage,
                element_type: ELEMENT_TYPES.PON_PORT,
                isNodeAlarm: ponPort?.summary?.alarms?.length ? true : false,
                nodeOnlineNo: ponPort.summary.total_connected_devices,
                nodeOfflineNo: ponPort.summary.connected_devices_offline,
                hasTarget: true,
                hasSource: true,
                summary: ponPort.summary,
                details: ponPort.details,
                alarms: ponPort.summary.alarms ? ponPort.summary.alarms[0] : [],
                hasParentAlarm: ponPort.summary.has_parent_alarm,
                hasChildAlarm: ponPort.summary.has_child_alarm,
                isExpanded:
                  actualNode?.data.nodeName === ponPort.name ? true : false,
              },
              parentNode: NODE_CONTAINERS_TYPES.LT_CARDS_PON_PORTS,
            } as CustomNode)
        );

        setNodes((prevNodes: CustomNode[]): CustomNode[] => [
          ...prevNodes,
          ...newPonPortNodes,
        ]);

        const newEdges = newPonPortNodes.map((ponNode) => ({
          id: `edge-${node.id}-${ponNode.id}`,
          source: node.id,
          target: ponNode.id,
          type: "smoothstep",
        }));

        setEdges((prevEdges) => [...prevEdges, ...newEdges]);
      } else {
        console.warn(`Missing LT Card data.`);
      }

      handleCenterScreen(reactFlowInstance);
    } catch (error) {
      console.error("Error fetching PON Ports:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // [FETCH] process returned data and allocate nodes with information
  // L3 Cabinet (+ L3 Splitter 1)
  const handleL3CabinetFetch = async (node: CustomNode) => {
    try {
      setIsLoading(true);

      let l3Cabinets: L3CabinetResponse | undefined;

      if (l3CabinetData) {
        l3Cabinets = l3CabinetData;
      } else {
        const { data } = await refetchL3Cabinet();
        l3Cabinets = data;
      }

      if (l3Cabinets && l3Cabinets?.data && l3Cabinets?.data.l3_splitter_1) {
        const l3Splitter1 = l3Cabinets.data.l3_splitter_1;

        const newL3Splitter1Node = {
          id: `${node.id}-l3splitter1-${l3Splitter1.name}`,
          type: "commonNode",
          position: { x: node.position.x + nodeWidth + 50, y: node.position.y },
          data: {
            nodeName: l3Splitter1.name,
            nodeType: l3Splitter1.element_type,
            hasOutage: l3Splitter1.has_outage,
            element_type: ELEMENT_TYPES.L3_SPLITTER_1,
            isNodeAlarm: l3Splitter1?.summary?.alarms?.length ? true : false,
            nodeOnlineNo: l3Splitter1.summary.total_connected_devices,
            nodeOfflineNo: l3Splitter1.summary.connected_devices_offline,
            hasTarget: true,
            hasSource: l3Splitter1?.has_splitter2,
            summary: l3Splitter1.summary,
            details: l3Splitter1.details,
            alarms: l3Splitter1.summary.alarms
              ? l3Splitter1.summary.alarms[0]
              : [],
            hasParentAlarm: l3Splitter1.summary.has_parent_alarm,
            hasChildAlarm: l3Splitter1.summary.has_child_alarm,
            isExpanded:
              actualNode?.data.nodeName === l3Splitter1.name ? true : false,
          },
          parentNode: NODE_CONTAINERS_TYPES.L3_SPLITTERS,
        } as CustomNode;

        //set the l3 cabinet name to be used in the container
        setL3CabinetName(l3Cabinets.data.name || "");

        setNodes((prevNodes: CustomNode[]): CustomNode[] => [
          ...prevNodes,
          newL3Splitter1Node,
        ]);

        const newEdge = {
          id: `edge-${node.id}-${newL3Splitter1Node.id}`,
          source: node.id,
          target: newL3Splitter1Node.id,
          type: "smoothstep",
        };
        setEdges((prevEdges) => [...prevEdges, newEdge]);
      } else {
        console.warn(
          `No L3 Cabinet data available for PON Port: ${node.data.nodeName}`
        );
      }
      handleCenterScreen(reactFlowInstance);
    } catch (error) {
      console.error("Error fetching L3 Cabinet:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // [FETCH] process returned data and allocate nodes with information
  // L3 Splitter 2 fetch
  const handleL3Splitter1Fetch = async (node: CustomNode) => {
    try {
      setIsLoading(true);
      let L3Splitter1s: L3CabinetResponse | undefined;

      if (l3CabinetData) {
        L3Splitter1s = l3CabinetData;
      } else {
        const { data } = await refetchL3Cabinet();
        L3Splitter1s = data;
      }

      if (
        L3Splitter1s &&
        L3Splitter1s?.data?.l3_splitter_1?.has_splitter2 &&
        L3Splitter1s.data.l3_splitter_1.l3_splitter_2s
      ) {
        const l3Splitter2s = L3Splitter1s.data.l3_splitter_1.l3_splitter_2s;
        const newL3Splitter2Nodes: CustomNode[] = l3Splitter2s.map(
          (l3Splitter2, index) => ({
            id: `${node.id}-l3splitter2-${l3Splitter2.name}`,
            type: "commonNode",
            position: {
              x: node.position.x + nodeWidth + 50,
              y: node.position.y + index * (nodeHeight + 20),
            },
            data: {
              nodeName: l3Splitter2.name,
              nodeType: l3Splitter2.element_type,
              hasOutage: l3Splitter2.has_outage,
              element_type: ELEMENT_TYPES.L3_SPLITTER_2,
              isNodeAlarm: l3Splitter2?.summary?.alarms?.length ? true : false,
              nodeOnlineNo: l3Splitter2.summary.total_connected_devices,
              nodeOfflineNo: l3Splitter2.summary.connected_devices_offline,
              hasTarget: true,
              hasSource: true,
              summary: l3Splitter2.summary,
              details: l3Splitter2.details,
              alarm: l3Splitter2.summary.alarms
                ? l3Splitter2.summary.alarms[0]
                : [],
              hasParentAlarm: l3Splitter2.summary.has_parent_alarm,
              hasChildAlarm: l3Splitter2.summary.has_child_alarm,
              isExpanded:
                actualNode?.data.nodeName === l3Splitter2.name ? true : false,
            },
            parentNode: NODE_CONTAINERS_TYPES.L3_SPLITTERS,
          })
        );

        setNodes((prevNodes: CustomNode[]): CustomNode[] => [
          ...prevNodes,
          ...newL3Splitter2Nodes,
        ]);

        const newEdges = newL3Splitter2Nodes.map((l3Splitter2Node) => ({
          id: `edge-${node.id}-${l3Splitter2Node.id}`,
          source: node.id,
          target: l3Splitter2Node.id,
          type: "smoothstep",
        }));

        setEdges((prevEdges) => [...prevEdges, ...newEdges]);
      } else {
        console.warn(
          `No L3 Splitter 2 data available for L3 Splitter 1: ${node.data.nodeName}`
        );
      }
      handleCenterScreen(reactFlowInstance);
    } catch (error) {
      console.error("Error fetching L3 Cabinet:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // [FETCH] process returned data and allocate nodes with information
  // L4 Cabinet (+L4 Splitter 1) fetch
  const handleL4CabinetFetch = async (node: CustomNode) => {
    try {
      setIsLoading(true);

      let l4Cabinets: L4CabinetResponse | undefined;

      if (l4CabinetData) {
        l4Cabinets = l4CabinetData;
      } else {
        const { data } = await refetchL4Cabinet();
        l4Cabinets = data;
      }

      if (l4Cabinets && l4Cabinets?.data) {
        l4Cabinets.data.forEach((l4Cabinet, index) => {
          if (l4Cabinet?.l4_splitter_1s) {
            const l4Splitters = l4Cabinet.l4_splitter_1s;

            const newL4SplitterNodes: CustomNode[] = l4Splitters.map(
              (l4Splitter, splitterIndex) => ({
                id: `${node.id}-l4splitter1-${l4Splitter.name}`,
                type: "commonNode",
                position: {
                  x: node.position.x + nodeWidth + 150,
                  y: calculateNodeYPosition(l4Cabinets, index, splitterIndex),
                },
                data: {
                  nodeName: l4Splitter.name,
                  nodeType: l4Splitter.element_type,
                  hasOutage: l4Splitter.has_outage,
                  element_type: ELEMENT_TYPES.L4_SPLITTER_1,
                  isNodeAlarm: l4Splitter?.summary?.alarms?.length
                    ? true
                    : false,
                  cabinetName: l4Splitter.cabinet_name,
                  nodeOnlineNo: l4Splitter.summary.total_connected_devices,
                  nodeOfflineNo: l4Splitter.summary.connected_devices_offline,
                  hasTarget: true,
                  hasSource: true,
                  summary: l4Splitter.summary,
                  details: l4Splitter.details,
                  alarm: l4Splitter.summary.alarms
                    ? l4Splitter.summary.alarms[0]
                    : [],
                  hasParentAlarm: l4Splitter.summary.has_parent_alarm,
                  hasChildAlarm: l4Splitter.summary.has_child_alarm,
                  isExpanded:
                    actualNode?.data.nodeName === l4Splitter.name
                      ? true
                      : false,
                },
                parentNode: NODE_CONTAINERS_TYPES.L4_SPLITTERS,
              })
            );

            setNodes((prevNodes: CustomNode[]): CustomNode[] => [
              ...prevNodes,
              ...newL4SplitterNodes,
            ]);

            const newEdges = newL4SplitterNodes.map((l4SplitterNode) => ({
              id: `edge-${node.id}-${l4SplitterNode.id}`,
              source: node.id,
              target: l4SplitterNode.id,
              type: "smoothstep",
            }));

            setEdges((prevEdges) => [...prevEdges, ...newEdges]);
          }
        });
        setL4Cabinets(l4Cabinets);
      } else {
        console.warn(
          `No L4 Cabinet data available for L3 Splitter 2: ${node.data.nodeName}`
        );
      }

      handleCenterScreen(reactFlowInstance);
    } catch (error) {
      console.error("Error fetching L4 Cabinet:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // [FETCH] process returned data and allocate nodes with information
  // ONU fetch
  const handleONUDevicesFetch = async (node: CustomNode) => {
    try {
      setIsLoading(true);

      let ONUDevices: ONUDevicesResponse | undefined;

      if (ONUDevicesData) {
        ONUDevices = ONUDevicesData;
      } else {
        const { data } = await refetchONUDevices();
        ONUDevices = data;
      }

      if (ONUDevices?.data && ONUDevices?.data?.length > 0) {
        const onuDevices = ONUDevices.data;

        const newONUDeviceNodes: CustomNode[] = onuDevices.map(
          (onuDevice, index) => ({
            id: `${node.id}-onu-${onuDevice.mac}`,
            type: "commonNode",
            position: {
              x: node.position.x + nodeWidth + 50,
              y: node.position.y + index * (nodeHeight + 20),
            },
            data: {
              nodeName: onuDevice.id,
              nodeType: onuDevice.element_type,
              hasOutage: onuDevice.has_outage,
              mac: onuDevice.mac,
              element_type: ELEMENT_TYPES.ONU,
              isNodeAlarm: onuDevice?.summary?.alarms?.length ? true : false,
              nodeOnlineNo: onuDevice.summary.total_connected_devices,
              nodeOfflineNo: onuDevice.summary.connected_devices_offline,
              hasTarget: true,
              hasSource: false,
              summary: onuDevice.summary,
              details: onuDevice.details,
              hasParentAlarm: onuDevice.summary.has_parent_alarm,
              hasChildAlarm: onuDevice.summary.has_child_alarm,
              alarm: onuDevice.summary.alarms
                ? onuDevice.summary.alarms[0]
                : [],
            },
          })
        );

        setNodes((prevNodes: CustomNode[]): CustomNode[] => [
          ...prevNodes,
          ...newONUDeviceNodes,
        ]);

        const newEdges = newONUDeviceNodes.map((onuDeviceNode) => ({
          id: `edge-${node.id}-${onuDeviceNode.id}`,
          source: node.id,
          target: onuDeviceNode.id,
          type: "smoothstep",
        }));

        setEdges((prevEdges) => [...prevEdges, ...newEdges]);
      } else {
        console.warn(
          `No ONU data available for L4 Splitter 1: ${node.data.nodeName}`
        );
      }
      handleCenterScreen(reactFlowInstance);
    } catch (error) {
      console.error("Error fetching ONU:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // node click handling
  const handleNodeClick = useCallback(
    (event: React.MouseEvent | null, node: CustomNode | ContainerNode) => {
      // Check if click originated from Handle
      if (event) {
        if (!(event.target as HTMLElement).closest(".react-flow__handle")) {
          return;
        }
      }

      if (node.data.element_type === ELEMENT_TYPES.LT_CARD) {
        setIsFetchPONPort(true);
        setIsFetchL3Cabinet(false);
        setIsFetchL4Cabinet(false);
        setIsFetchONUDevices(false);
        //reset the expanded node
        sessionStorage.setItem("ltCardExpandedNode", node.data.nodeName);
        sessionStorage.setItem("ponPortExpandedNode", "");
        sessionStorage.setItem("l3Splitter2ExpandedNode", "");
      }
      if (node.data.element_type === ELEMENT_TYPES.PON_PORT) {
        setIsFetchL3Cabinet(true);
        setIsFetchPONPort(false);
        setIsFetchL4Cabinet(false);
        setIsFetchONUDevices(false);
        //if the expanded node has the node.data.nodeName value, means that you're trying to collapse, otherwise expand
        if (
          sessionStorage.getItem("ponPortExpandedNode") === node.data.nodeName
        ) {
          sessionStorage.setItem("ponPortExpandedNode", "");
        } else {
          sessionStorage.setItem("ponPortExpandedNode", node.data.nodeName);
        }
        sessionStorage.setItem("l3Splitter2ExpandedNode", "");
      }
      if (node.data.element_type === ELEMENT_TYPES.L3_SPLITTER_1) {
        setIsFetchL4Cabinet(true);
        setIsFetchPONPort(false);
        setIsFetchL3Cabinet(false);
        setIsFetchONUDevices(false);
        sessionStorage.setItem("l3Splitter2ExpandedNode", "");
      }
      if (node.data.element_type === ELEMENT_TYPES.L3_SPLITTER_2) {
        setIsFetchL4Cabinet(true);
        setIsFetchPONPort(false);
        setIsFetchL3Cabinet(false);
        setIsFetchONUDevices(false);
        //if the expanded node has the node.data.nodeName value, means that you're trying to collapse, otherwise expand
        if (
          sessionStorage.getItem("l3Splitter2ExpandedNode") ===
          node.data.nodeName
        ) {
          sessionStorage.setItem("l3Splitter2ExpandedNode", "");
        } else {
          sessionStorage.setItem("l3Splitter2ExpandedNode", node.data.nodeName);
        }
      }
      if (node.data.element_type === ELEMENT_TYPES.L4_SPLITTER_1) {
        setIsFetchONUDevices(true);
        setIsFetchPONPort(false);
        setIsFetchL3Cabinet(false);
        setIsFetchL4Cabinet(false);
      }

      return expandNode(node as CustomNode, expandedNodes);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [expandedNodes]
  );

  // expand node feature
  const expandNode = useCallback(
    async (node: CustomNode, expandedNodesObject: Set<string>) => {
      if (!node.data.element_type) return;
      const isExpanded = expandedNodesObject.has(node.id);

      switch (node.data.element_type) {
        case ELEMENT_TYPES.LT_CARD:
          if (isExpanded) {
            // Collapse functionality
            setExpandedNodes((prev) => {
              const next = new Set(prev);
              next.delete(node.id);
              return next;
            });

            // Remove child nodes
            setNodes((prevNodes) => {
              const filteredNodes = prevNodes.filter(
                (n) => !n.id.startsWith(`${node.id}-ponport-`)
              );
              return repositionNodes(filteredNodes);
            });

            setEdges((prevEdges) =>
              prevEdges.filter((e) => !e.id.startsWith(`edge-${node.id}-`))
            );

            setLTCardName("");
            setPONPortName("");
          } else {
            setLTCardName(node.data.nodeName);
            setActualNode(node);

            // Expand functionality (existing code)
            setExpandedNodes((prev) => {
              const next = new Set(prev);
              //remove ponport siblings from the expandedNodes array
              for (const value of next) {
                if (value.includes("ponport")) next.delete(value);
              }
              next.add(node.id);
              return next;
            });
          }
          break;

        case ELEMENT_TYPES.PON_PORT:
          if (isExpanded) {
            // Collapse functionality for PON Port
            setExpandedNodes((prev) => {
              const next = new Set(prev);
              next.delete(node.id);
              return next;
            });
            setPONPortName("");

            // Remove child nodes (L3 Splitter 1)
            setNodes((prevNodes) => {
              const filteredNodes = prevNodes.filter(
                (n) => !n.id.startsWith(`${node.id}-l3splitter1-`)
              );
              return repositionNodes(filteredNodes);
            });

            setEdges((prevEdges) =>
              prevEdges.filter((e) => !e.id.startsWith(`edge-${node.id}-`))
            );
          } else {
            //retake LTCard name for this hierarchy
            const currentLTCardName = extractLTCardName(node.data.nodeName);
            setLTCardName(currentLTCardName);

            setPONPortName(node.data.nodeName);
            setActualNode(node);

            // Remove all other l3 cabinets and their edges
            setNodes((prevNodes) => {
              const filteredNodes = prevNodes.filter(
                (n) => !n.id.includes(`l3splitter1`)
              );
              return repositionNodes(filteredNodes);
            });

            setEdges((prevEdges) =>
              prevEdges.filter((e) => !e.id.startsWith(`edge-${node.id}-`))
            );

            // Expand functionality for PON Port
            setExpandedNodes((prev) => {
              const next = new Set(prev);
              //remove ponport siblings from the expandedNodes array
              for (const value of next) {
                if (value.includes("ponport")) next.delete(value);
              }
              next.add(node.id);
              return next;
            });
          }
          break;

        case ELEMENT_TYPES.L3_SPLITTER_1:
          if (isExpanded) {
            // Collapse functionality for L3 Splitter 1
            setExpandedNodes((prev) => {
              const next = new Set(prev);
              next.delete(node.id);
              return next;
            });

            // Remove child nodes (L3 Splitter 2)
            setNodes((prevNodes) => {
              const filteredNodes = prevNodes.filter(
                (n) => !n.id.startsWith(`${node.id}-l3splitter2-`)
              );
              return repositionNodes(filteredNodes);
            });

            setEdges((prevEdges) =>
              prevEdges.filter((e) => !e.id.startsWith(`edge-${node.id}-`))
            );
          } else {
            setL3Splitter1Name(node.data.nodeName);
            setActualNode(node);
            // Expand functionality for L3 Splitter 1
            setExpandedNodes((prev) => {
              const next = new Set(prev);
              //remove l3splitter2 siblings from the expandedNodes array
              for (const value of next) {
                if (value.includes("l3splitter2")) next.delete(value);
              }
              next.add(node.id);
              return next;
            });
          }
          break;

        case ELEMENT_TYPES.L3_SPLITTER_2:
          if (isExpanded) {
            // Collapse functionality for L3 Splitter 2
            setExpandedNodes((prev) => {
              const next = new Set(prev);
              next.delete(node.id);
              return next;
            });

            // Remove child nodes (L4 Splitter 1)
            setNodes((prevNodes) => {
              const filteredNodes = prevNodes.filter(
                (n) => !n.id.startsWith(`${node.id}-l4splitter1-`)
              );
              return repositionNodes(filteredNodes);
            });
            setEdges((prevEdges) =>
              prevEdges.filter((e) => !e.id.startsWith(`edge-${node.id}-`))
            );
          } else {
            // Store last L3 Splitter 1 name from the expanded nodes
            const l3Splitter1Node = nodes.find(
              (n) =>
                n.data.element_type === ELEMENT_TYPES.L3_SPLITTER_1 &&
                n.id === node.id.split("-l3splitter2-")[0]
            );

            if (l3Splitter1Node) {
              setL3Splitter1Name(l3Splitter1Node.data.nodeName);
            }
            setL3Splitter2Name(node.data.nodeName);
            setActualNode(node);

            // Remove all other l4 cabs
            setNodes((prevNodes) => {
              const filteredNodes = prevNodes.filter(
                (n) => !n.id.includes(`l4splitter1`)
              );
              return repositionNodes(filteredNodes);
            });
            setEdges((prevEdges) =>
              prevEdges.filter((e) => !e.id.startsWith(`edge-${node.id}-`))
            );

            // Expand functionality for L3 Splitter 2
            setExpandedNodes((prev) => {
              const next = new Set(prev);
              for (const value of next) {
                if (value.includes("l3splitter2")) next.delete(value);
              }
              next.add(node.id);
              return next;
            });
          }
          break;

        case ELEMENT_TYPES.L4_SPLITTER_1:
          if (isExpanded) {
            // Collapse functionality for ONU
            setExpandedNodes((prev) => {
              const next = new Set(prev);
              next.delete(node.id);
              return next;
            });

            // Remove child nodes (L4 Splitters)
            setNodes((prevNodes) => {
              const filteredNodes = prevNodes.filter(
                (n) => !n.id.startsWith(`${node.id}-onu-`)
              );
              return repositionNodes(filteredNodes);
            });
            setEdges((prevEdges) =>
              prevEdges.filter((e) => !e.id.startsWith(`edge-${node.id}-`))
            );
          } else {
            if (node.data.cabinetName) {
              setL4CabinetName(node.data.cabinetName);
            }
            setL4Splitter1Name(node.data.nodeName);
            setActualNode(node);

            // Expand functionality for ONU
            setExpandedNodes((prev) => {
              const next = new Set(prev);
              next.add(node.id);
              return next;
            });
          }
          break;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setNodes, setEdges, expandedNodes]
  );

  const {
    nodes: layoutedNodes,
    edges: layoutedEdges,
    maxWidth,
    groupHeights,
    groupWidths,
  } = useMemo(() => {
    return getLayoutedElements(nodes, edges);
  }, [nodes, edges]);

  // Calculate container dimensions based on node dimension
  const layoutedElements = {
    nodes: layoutedNodes,
    edges: layoutedEdges,
    maxWidth,
    groupHeights,
    groupWidths,
  };

  const containerDimensions = useMemo(() => {
    const padding = 10; // Extra padding on the container width
    return {
      ltCardPonPort: {
        width: layoutedElements.groupWidths.ltCardPonPort,
        height: layoutedElements.groupHeights.ltCardPonPort + padding,
      },
      l3Splitters: {
        width: layoutedElements.groupWidths.l3Splitters,
        height: layoutedElements.groupHeights.l3Splitters,
      },
      l4Splitters: {
        width: layoutedElements.groupWidths.l4Splitters,
        height: layoutedElements.groupHeights.l4Splitters,
      },
    };
  }, [layoutedElements.groupWidths, layoutedElements.groupHeights]);

  // Setup of group containers
  const groupContainers = useMemo(() => {
    const olt = oltData?.data;
    const containers = [
      {
        id: NODE_CONTAINERS_TYPES.LT_CARDS_PON_PORTS,
        type: "containerNode",
        position: { x: -60, y: -120 },
        style: { zIndex: -1 },
        data: {
          oltName: olt?.name,
          label: olt?.element_type,
          hasOutage: olt?.has_outage,
          element_type: "container",
          oltStatus: olt?.has_outage ? "Offline" : "Online",
          summary: olt?.summary,
          alarms: olt?.summary.alarms.length ? olt?.summary.alarms : 0,
          style: {
            width: containerDimensions.ltCardPonPort.width,
            height: containerDimensions.ltCardPonPort.height,
          },
        },
      },
      {
        id: NODE_CONTAINERS_TYPES.L3_SPLITTERS,
        type: "ltSplitterGroup",
        position: { x: containerDimensions.ltCardPonPort.width + 50, y: -50 },
        style: { zIndex: -1 },
        data: {
          label: l3cabinetName,
          element_type: "container",
          style: {
            width: containerDimensions.l3Splitters.width,
            height: containerDimensions.l3Splitters.height,
          },
        },
      },
    ];
    l4Cabinets?.data?.map((l4Cabinet, index) => {
      return containers.push({
        id: `${NODE_CONTAINERS_TYPES.L4_SPLITTERS}-${index}`,
        type: "ltSplitterGroup",
        position: {
          x:
            containerDimensions.ltCardPonPort.width +
            containerDimensions.l3Splitters.width +
            150,
          y:
            index === 0
              ? -50
              : calculateL4ContainerYPosition(l4Cabinets, index),
        },
        style: { zIndex: -1 },
        data: {
          label: l4Cabinet?.name,
          element_type: "container",
          style: {
            width: containerDimensions.l4Splitters.width,
            height:
              l4Cabinet.l4_splitter_1s.length * nodeHeight +
              (l4Cabinet.l4_splitter_1s.length - 1) * nodePadding,
          },
        },
      });
    });
    return containers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerDimensions, oltData?.data]);

  // Handle visibility of containers
  const visibleContainers = useMemo(() => {
    return groupContainers.filter((container) =>
      isContainerVisible(container.id, nodes as CustomNode[])
    );
  }, [groupContainers, nodes]);

  // Right Sidebar toggle status
  useEffect(() => {
    if (showRightSidebar) {
      setOpen(true);
    }
    return () => {
      setOpen(false);
    };
  }, [showRightSidebar, setOpen]);

  // Dynamic fetch of data based on node type
  useEffect(() => {
    if (!actualNode) return;

    const fetchNodeData = async () => {
      const nodeType = actualNode.data.element_type;
      switch (nodeType) {
        case ELEMENT_TYPES.LT_CARD:
          if (LTCardName !== "") {
            await handlePonPortsFetch(actualNode);
          }
          break;

        case ELEMENT_TYPES.PON_PORT:
          if (LTCardName !== "" && PONPortName !== "") {
            await handleL3CabinetFetch(actualNode);
          }
          break;

        case ELEMENT_TYPES.L3_SPLITTER_1:
          if (LTCardName !== "" && PONPortName !== "") {
            await handleL3Splitter1Fetch(actualNode);
          }
          break;

        case ELEMENT_TYPES.L3_SPLITTER_2:
          if (
            PONPortName !== "" &&
            L3Splitter1Name !== "" &&
            L3Splitter2Name !== ""
          ) {
            await handleL4CabinetFetch(actualNode);
          }
          break;

        case ELEMENT_TYPES.L4_SPLITTER_1:
          if (
            PONPortName !== "" &&
            L3Splitter1Name !== "" &&
            L3Splitter2Name !== "" &&
            L4CabinetName !== "" &&
            L4Splitter1Name !== ""
          ) {
            await handleONUDevicesFetch(actualNode);
          }
          break;
      }
    };

    fetchNodeData().catch((error) => {
      console.error("Error fetching node data:", error);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    actualNode,
    LTCardName,
    PONPortName,
    L3Splitter1Name,
    L3Splitter2Name,
    L4CabinetName,
    L4Splitter1Name,
  ]);

  // [SEARCH FEATURE] process Hierarchy to start searching for an element
  useEffect(() => {
    if (nodeNameFromURL && nodeTypeFromURL) {
      // disable deep search if element_type search is an OLT Cabinet or LT Card
      if (
        nodeTypeFromURL !== ELEMENT_TYPES.OLT_CABINET ||
        nodeTypeFromURL !== ELEMENT_TYPES.LT_CARD
      ) {
        setSearchFeature(true);
      }
    } else {
      setSearchFeature(false);
    }
  }, [nodeNameFromURL, nodeTypeFromURL]);

  useEffect(() => {
    if (!nodes || !nodes.length) return;

    if (
      siteName &&
      oltName &&
      searchFeature &&
      hierarchyData &&
      hierarchyData.data
    ) {
      toast({
        title: "Searching element...",
        description: `${nodeTypeFromURL}:  ${nodeNameFromURL}`,
        duration: toastDurationConstant,
      });

      processHierarchy(hierarchyData.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteName, oltName, nodes, searchFeature, hierarchyData?.data]);

  // TODO: Eduardo, can we remove this useEffect and use the regular useQuery?
  // Fetch Initial LT Cards
  useEffect(() => {
    fetchInitialLTCards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // trigger error placeholder
  if (isFetchLTCardsError) {
    return (
      <div className="flex items-center justify-center h-full">
        <RetryableCardError onRetry={fetchInitialLTCards} />
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height: "calc(100vh )" }}>
      <LoadingSpinner isLoading={isLoading} />
      <ReactFlow
        nodes={
          [...layoutedNodes, ...visibleContainers] as (
            | CustomNode
            | ContainerNode
          )[]
        }
        edges={layoutedEdges}
        nodeTypes={nodeTypes}
        onInit={(instance) => {
          reactFlowInstance.current = instance;
        }}
        onNodeClick={handleNodeClick}
        defaultViewport={defaultViewport}
      >
        <BackButton
          backToURL={`sites/${siteName}?siteId=${siteId}&siteName=${siteName}`}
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
