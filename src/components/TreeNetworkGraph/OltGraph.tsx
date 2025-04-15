"use client";

import { useCallback, useState, useEffect, useRef } from "react";
import useAnimatedNodes from "./useAnimatedNodes";
import useExpandCollapse from "./useExpandCollapse";

import {
  ReactFlow,
  applyEdgeChanges,
  applyNodeChanges,
  ReactFlowProvider,
  MiniMap,
  Background,
  OnNodesChange,
  OnEdgesChange,
  Controls,
  BackgroundVariant,
  Edge,
  ReactFlowInstance,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useSearchParams } from "next/navigation";
import { useSidebar } from "@/components/ui/sidebar";
import { useQuery } from "@tanstack/react-query";
import { fetchLTCards } from "@/services/api/ltCards";
import { findNodePath } from "./utilsSearchFunctions";
// import { RetryableCardError } from "@/components/ErrorHandling";
import { usePathname } from "next/navigation";
import { LTCardsResponse, TopologyElementSummary } from "@/utils/types";
import LoadingSpinner from "@/components/LoadingSpinner";
import BackButton from "@/components/BackButton";
import { ELEMENT_TYPES } from "@/utils/constants";
import { fetchSiteSingleOlt } from "@/services/api/siteOlts";
import {
  //   commonNodeXPosition,
  //   defaultViewport,
  //   extractLTCardName,
  //   getLayoutedElements,
  //   getNodeYPosition,
  handleCenterScreen,
  waitForNextFrame,
  //   isContainerVisible,
  //   NODE_CONTAINERS_TYPES,
  //   nodeHeight,
  //   // nodeTypes,
  //   nodeWidth,
  //   repositionNodes,
  //   waitForNextFrame,
} from "./utils";
import { reactFlowBackgroundColor } from "@/utils/colorConstants";
import {
  fetchHierarchyDataWithoutOlt,
  HierarchyDataWithoutOltResponse,
} from "@/services/api/hierarchyData";
import { toast } from "@/hooks/use-toast";
import { toastDurationConstant } from "@/utils/toastConstant";

import { ExpandCollapseNode } from "./types";

import L3plitterContainer from "./L3plitterContainer";
import L4SplitterContainer from "./L4SplitterContainer";
import OLTContainer from "./OLTContainer";

import CustomNode from "./CustomNode";

const proOptions = { account: "paid-pro", hideAttribution: true };

//initialize node and cabinet paddings and height
// const cabinetPadding = 100;
// const cabinetOuterPadding = 10;
// const nodePadding = 20;
// const l4NodeHeight = 100;

export const cabinetPadding = 100;

const nodeTypes = {
  custom: CustomNode,
  oltGroup: OLTContainer,
  l3SplitterGroupNode: L3plitterContainer,
  L4SplitterGroupNode: L4SplitterContainer,
};

type ExpandCollapseExampleProps = {
  treeWidth?: number;
  treeHeight?: number;
  animationDuration?: number;
};

function ReactFlowPro({
  treeWidth = 400,
  treeHeight = 200, //here
  animationDuration = 200,
}: ExpandCollapseExampleProps = {}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { setOpen } = useSidebar();

  const siteId = searchParams.get("siteId") || "";
  const siteName = searchParams.get("siteName") || "";
  const oltName = pathname.split("/")[2]?.split("?")[0] || "";
  const showRightSidebar = searchParams.get("showRightSidebar");

  //used for search
  const nodeNameFromURL = searchParams.get("nodeName");
  const nodeTypeFromURL = searchParams.get("nodeType");
  const [searchFeature, setSearchFeature] = useState(false);
  const [numberOfNodes, setNumberOfNodes] = useState(0);
  const [clickedValue, setClickedValue] = useState(false);

  const reactFlow = useReactFlow();
  const [count, setCount] = useState(0);

  //used for search
  const reactFlowInstance = useRef<ReactFlowInstance<
    ExpandCollapseNode,
    Edge
  > | null>(null);

  useEffect(() => {
    if (showRightSidebar) {
      setOpen(true);
    }
    return () => {
      setOpen(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showRightSidebar]);

  const [nodes, setNodes] = useState<ExpandCollapseNode[]>([]); //initalnodes
  const [edges, setEdges] = useState<Edge[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { nodes: visibleNodes, edges: visibleEdges } = useExpandCollapse(
    nodes,
    edges,
    { treeWidth, treeHeight }
  );

  const countNodes = useCallback(() => {
    setCount(reactFlow.getNodes().length);
    // you need to pass it as a dependency if you are using it with useEffect or useCallback
    // because at the first render, it's not initialized yet and some functions might not work.
  }, [reactFlow]);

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
    enabled: !!nodeNameFromURL && !!nodeTypeFromURL,
  });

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
      hierarchyData &&
      hierarchyData.data &&
      searchFeature !== false &&
      numberOfNodes !== nodes.length
    ) {
      console.log("nodes.length", nodes.length);
      setNumberOfNodes(nodes.length);
      // toast({
      //   title: "Searching element...",
      //   description: `${nodeTypeFromURL}:  ${nodeNameFromURL}`,
      //   duration: toastDurationConstant,
      // });

      console.log("call processHierarchy again");
      processHierarchy(hierarchyData.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteName, oltName, searchFeature, hierarchyData?.data, nodes]);

  // [SEARCH FEATURE]  process hierarchy to display all the path of expanded nodes
  const processHierarchy = useCallback(
    async (data: HierarchyDataWithoutOltResponse["data"]) => {
      if (!data || !nodeNameFromURL || !nodes) return;

      // toast({
      //   title: "Searching element...",
      //   description: `${nodeTypeFromURL}:  ${nodeNameFromURL}`,
      //   duration: toastDurationConstant,
      // });

      // Map hierarchy data returned to element names
      const hierarchyNodeNames = [
        data.olt_lt_card_name,
        data.olt_pon_port_name,
        // data.l3_cabinet_name,
        data.l3_splitter_1_name,
        data.l3_splitter_2_name,
        // data.l4_cabinet_name,
        data.l4_splitter_name,
        data.element_name,
      ];

      // Filter out null values
      const filteredHierarchyNodeNames = hierarchyNodeNames.filter(
        (nodeName) => nodeName !== null
      );

      console.log("filteredHierarchyNodeNames", filteredHierarchyNodeNames);

      // Find the path to the target node
      const path = findNodePath(
        filteredHierarchyNodeNames,
        nodeNameFromURL,
        nodeTypeFromURL || ""
      );

      console.log("path", path);

      if (!path) {
        // toast({
        //   title: "Error",
        //   description: `Element not present on the hierarchy`,
        //   duration: toastDurationConstant,
        // });
        return;
      } else if (path) {
        // Expand nodes along the path
        console.log("path", path);
        for (const eachNode of path) {
          await loopThroughHiearchy(eachNode, nodeNameFromURL);
          //await new Promise((resolve) => setTimeout(resolve, 3000));
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nodeNameFromURL, nodeTypeFromURL, nodes]
  );

  // fetch LT Cards
  const {
    data: ltCardsData,
    // refetch: refetchLTCards,
    // error: isFetchLTCardsError,
  } = useQuery<LTCardsResponse>({
    queryKey: ["OLT-ltCards", siteId, siteName, oltName],
    queryFn: () => fetchLTCards(siteId, oltName),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins, TODO its currently 20minutes
  });

  // [FETCH] process returned data and allocate nodes with information
  useEffect(() => {
    // validate for error node
    if (
      ltCardsData?.statusCode === 404 ||
      (ltCardsData?.data && !ltCardsData?.data?.lt_cards.length)
    ) {
      //setIsLoading(false);
      // const testNode: CustomNode = {
      //   id: "error",
      //   type: "errorNode",
      //   position: { x: commonNodeXPosition, y: getNodeYPosition(0) },
      //   data: {
      //     nodeName: "Error Node",
      //     element_type: ELEMENT_TYPES.LT_CARD,
      //     onRetry: () => refetchLTCards(),
      //   },
      // };
      // setNodes([testNode]);
      //TODO Amanda look at error card
      console.log("no data ");
    } else if (ltCardsData?.statusCode !== 200) {
      console.log("no data and need refresh ");
    } else {
      const ltCardNodes: ExpandCollapseNode[] = [];

      //add container OLT Group
      ltCardNodes.push({
        id: oltName,
        type: "oltGroup",
        zIndex: 1,
        position: { x: 0, y: 0 },
        data: {
          id: oltName,
          siteId: siteId,
          siteName: siteName,
          oltName: oltData?.data?.name || "",
          LTCardName: "",
          type: "container",
          name: oltData?.data?.name || "",
          expanded: false,
          expandable: false,
          customParentId: "",
          hasOutage: oltData?.data?.has_outage ?? false,
          element_type: "container",

          summary: oltData?.data?.summary ?? ({} as TopologyElementSummary),
          // alarms: Array.isArray(oltData?.data?.summary.alarms)
          //   ? oltData?.data?.summary.alarms
          //   : [],
          onNodeClick: (id: string) => onNodeClick(id),
          // activateLoading: (loading: boolean) => activateLoading(loading),
        },
      });

      const ltNodes = ltCardsData.data.lt_cards.map((ltCard) => ({
        id: `${ltCard.name}`,
        type: "custom",
        zIndex: 3,
        position: { x: 0, y: 0 },
        data: {
          //new stuff
          id: ltCard.name,
          expanded: false,
          name: ltCard.name,
          siteId: siteId,
          siteName: siteName,
          oltName: oltName,
          type: "ltcard",
          LTCardName: `${ltCard.name}`,
          customParentId: oltName,
          onNodeClick: (id: string) => onNodeClick(id),
          // activateLoading: (loading: boolean) => activateLoading(loading),
          // onLoading: (val) => onLoading(val),
          //old stuff
          // setNodes: (nodes) => setNodes(nodes),
          // setEdges: (nodes) => setEdges(nodes),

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
          // alarms: Array.isArray(ltCard.summary.alarms)
          //   ? ltCard.summary.alarms
          //   : [],
          hasParentAlarm: ltCard.summary.has_parent_alarm,
          hasChildAlarm: ltCard.summary.has_child_alarm,
          // isExpanded:
          //   actualNode?.data.nodeName === ltCard.name ? true : false,
        },
      }));
      ltCardNodes.push(...ltNodes);

      if (ltCardNodes.length > 0) {
        console.log("ltCardNodes", ltCardNodes);
        setNodes(ltCardNodes);
      }
      setIsLoading(false);
    }
  }, [ltCardsData]);

  const { nodes: animatedNodes } = useAnimatedNodes(visibleNodes, {
    animationDuration,
  });

  const onNodesChange: OnNodesChange<ExpandCollapseNode> = useCallback(
    (changes) => {
      return setNodes((nds) => {
        countNodes();
        return applyNodeChanges(changes, nds);
      });
    },

    []
  );
  const onEdgesChange: OnEdgesChange = useCallback((changes) => {
    setIsLoading(false);
    return setEdges((eds) => applyEdgeChanges(changes, eds));
  }, []);

  const onNodeClick = useCallback((id: string) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === id && id !== undefined) {
          console.log("clicked me with id", id);
          if (n.data.expanded === false) {
            console.log("expanded now");
            setIsLoading(true);
          }
          return {
            ...n,
            data: { ...n.data, expanded: !n.data.expanded },
          };
        }
        return n;
      })
    );
  }, []);

  const loopThroughHiearchy = async (nodeName, nodeNameFromURL) => {
    console.log("loop");
    console.log("[Loop] nodes", nodes);
    console.log("[Loop] SEARCH nodeName", nodeName);
    console.log("[Loop]searchFeature", searchFeature);
    console.log("countNodes", count);

    const currentNodes = nodes.map((n) => n.id);

    const activeNode = nodes.filter((n) => n.id === nodeName);
    console.log("[Loop] activeNode", activeNode);

    if (
      currentNodes.includes(nodeName) &&
      nodeNameFromURL !== nodeName &&
      activeNode.length === 1 &&
      activeNode[0].data.expanded === false &&
      numberOfNodes !== nodes.length
    ) {
      console.log("[Loop]clicking node", nodeName);
      await onNodeClick(nodeName);
      await waitForNextFrame();
      console.log("[Loop]waited but not enough id say", nodes);
    } else if (
      currentNodes.includes(nodeName) &&
      nodeNameFromURL === nodeName
    ) {
      console.log("[Loop]found me");
      handleCenterScreen(reactFlowInstance);
      setSearchFeature(false);
    } else if (
      !currentNodes.includes(nodeName) &&
      nodeNameFromURL === nodeName
    ) {
      console.log("[Loop]looped until end and no luck");
    } else if (activeNode.length > 1) {
      console.log("active nodes duplicates so an issue there", activeNode);
    } else {
      console.log("[Loop]nodes not updated yet");
      console.log("active nodes duplicates so an issue there", activeNode);
      return;
      // setSearchFeature(false);
      // toast({
      //   title: "Something Went Wrong",
      //   description: `${nodeTypeFromURL}:  ${nodeNameFromURL}`,
      //   duration: toastDurationConstant,
      // });
    }
  };

  return (
    <div style={{ width: "100%", height: "calc(100vh )" }}>
      <LoadingSpinner isLoading={isLoading} />

      <ReactFlow
        fitView
        nodes={animatedNodes}
        edges={visibleEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        // onClick={onNodeClick}
        proOptions={proOptions}
        nodeTypes={nodeTypes}
        //nodesDraggable={false}
        nodesConnectable={false}
        // className={styles.viewport}
        zoomOnDoubleClick={false}
        elementsSelectable={false}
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
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}

export default function OltLevelGraph() {
  return (
    <ReactFlowProvider>
      <ReactFlowPro />
    </ReactFlowProvider>
  );
}
