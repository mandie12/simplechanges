"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Background,
  BackgroundVariant,
  ReactFlow,
  useNodesState,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useSidebar } from "@/components/ui/sidebar";
import BackButton from "@/components/BackButton";
import LoadingSpinner from "@/components/LoadingSpinner";
import {
  NoDataCard,
  RetryableCardError,
  RetryableNodeError,
} from "@/components/ErrorHandling";
import SiteCustomNode from "@/components/PhysicalGraph/SiteCustomNode";
import CommonNode from "@/components/PhysicalGraph/PhysicalGraphCommonNode";
import { fetchPhysicalCapacitySitesOlts } from "@/services/api/siteOlts";
import { reactFlowBackgroundColor } from "@/utils/colorConstants";
import { defaultViewport } from "./utils";

const nodeTypes = {
  siteNode: SiteCustomNode,
  commonNode: CommonNode,
  errorNode: RetryableNodeError,
};

export default function SiteLevelGraph() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const siteName = searchParams.get("siteName") || "";
  const siteId = pathname.split("/")[3]?.split("?")[0] || "";
  const showRightSidebar = searchParams.get("showRightSidebar") || "";
  const { setOpen } = useSidebar();
  const {
    refetch: refreshSites,
    data: siteData,
    isLoading: isLoadingSites,
  } = useQuery({
    queryKey: ["physicalSiteOlts", siteId],
    queryFn: () => fetchPhysicalCapacitySitesOlts(siteId),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
  });

  const router = useRouter();

  const initialNodes: Node[] = [
    {
      id: siteId,
      type: "siteNode",
      position: { x: 20, y: 0 },
      data: {
        siteName: `${siteName}`,
        siteStatus: "Online",
        isSiteAlarm: false,
        nodeType: "OLT",
        numberOfNodes: siteData?.data?.olts.length,
        countRedIssues: siteData?.data?.count_red_capacity_issues,
        countAmberIssues: siteData?.data?.count_amber_capacity_issues,
      },
    },
  ];

  const commonNodeXPosition = 45;

  const getNodeYPosition = (childNodeID: number) => {
    const commonNodeYPosition = 100;
    const commonNodeHeightAndSpace = 190;

    if (childNodeID === 0) {
      return commonNodeYPosition;
    } else {
      return commonNodeYPosition + commonNodeHeightAndSpace * childNodeID;
    }
  };

  const handleNavigateToOLTS = (oltId: string) => {
    //redirecting to olt level graph with search params
    router.push(`/plan/olts/${oltId}?siteId=${siteId}&siteName=${siteName}`);
  };
  

  const handleRetry = () => {
    setNodes((prevNodes) => prevNodes.filter((node) => node.id !== "error"));
    fetchPhysicalCapacitySitesOlts(siteId).then((result) => {
      if (result?.data && !result?.data.olts.length) {
        setNodes((prevNodes) => [
          ...prevNodes,
          {
            id: "error",
            type: "errorNode",
            position: { x: 100, y: getNodeYPosition(0) },
            data: {
              nodeName: "Error Node",
              onRetry: handleRetry,
            },
          },
        ]);
      }
    });
  };

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  //creating the olt nodes
  useEffect(() => {
    if (siteData?.data?.olts?.length) {
      siteData.data.olts.map((olt, index) => {
        initialNodes.push({
          id: olt.name,
          type: "commonNode",
          position: { x: commonNodeXPosition, y: getNodeYPosition(index) },
          data: {
            nodeName: olt.name,
            nodeType: olt.element_type,
            handleNavigateToOLTS: () => handleNavigateToOLTS(olt.name),
            hasSource: true,
            totalPorts: olt.total_ports,
            connectedPorts: olt.connected_ports,
            homesPassed: olt.home_passed,
            capacityUsed: olt.capacity_used,
            severity: olt.olt_severity,
            hasChildIssue: olt.has_child_capacity_issue,
          },
        });
      });
    } else if (!isLoadingSites && !siteData?.data?.olts?.length) {
      initialNodes.push({
        id: "error",
        type: "errorNode",
        position: { x: 80, y: getNodeYPosition(0) },
        data: {
          nodeName: "Error Node",
          onRetry: handleRetry,
        },
      });
    }

    setNodes(initialNodes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteData?.data, isLoadingSites]);

  useEffect(() => {
    if (showRightSidebar) {
      setOpen(true);
    }
    return () => {
      setOpen(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showRightSidebar]);

  if (
    !isLoadingSites &&
    (siteData?.statusCode === 404 || !siteData?.data?.olts?.length)
  ) {
    return (
      <div className="flex items-center justify-center h-full">
        <NoDataCard />
      </div>
    );
  }

  if (!isLoadingSites && siteData?.statusCode !== 200) {
    return (
      <div className="flex items-center justify-center h-full">
        <RetryableCardError onRetry={refreshSites} />
      </div>
    );
  }

  return (
    <div style={{ width: "100", height: "100" }} className="relative h-full">
      <LoadingSpinner isLoading={isLoadingSites} />
      <ReactFlow
        nodes={nodes}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        nodesDraggable={false}
        zoomOnDoubleClick={false}
        elevateNodesOnSelect={false}
        defaultViewport={defaultViewport}
      >
        <BackButton backToURL={"plan"} label={"Back to Capacity Network"} />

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
