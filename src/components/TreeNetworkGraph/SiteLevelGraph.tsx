"use client";

import SiteCommonNode from "@/components/TreeNetworkGraph/SiteCommonNode";
import SiteCustomNode from "@/components/TreeNetworkGraph/SiteCustomNode";
import { fetchSiteOlts } from "@/services/api/siteOlts";
import { useQuery } from "@tanstack/react-query";
import {
  Background,
  BackgroundVariant,
  ReactFlow,
  useNodesState,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useSidebar } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import BackButton from "@/components/BackButton";
import {
  NoDataCard,
  RetryableCardError,
  RetryableNodeError,
} from "@/components/ErrorHandling";
import { reactFlowBackgroundColor } from "@/utils/colorConstants";
import { defaultViewport } from "./utils";

const nodeTypes = {
  siteNode: SiteCustomNode,
  commonNode: SiteCommonNode,
  errorNode: RetryableNodeError,
};

export default function SiteLevelGraph() {
  const searchParams = useSearchParams();
  const siteId = searchParams.get("siteId") || "";
  const siteName = searchParams.get("siteName") || "";
  const showRightSidebar = searchParams.get("showRightSidebar") || "";
  const siteAlarms = searchParams.get("alarms") || "";
  const { setOpen } = useSidebar();
  const {
    data: siteData,
    isLoading: isSitesOLTLoading,
    refetch: refetchSiteOLT,
  } = useQuery({
    queryKey: ["siteOltData", siteId],
    queryFn: () => fetchSiteOlts(siteId),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
  });

  const router = useRouter();

  const initialNodes: Node[] = [
    {
      id: siteId,
      type: "siteNode",
      position: { x: 24, y: 100 },
      data: {
        siteName: `${siteName}`,
        siteStatus: "Online",
        isSiteAlarm: false,
        numberOfNodes: siteData?.data?.length,
        siteAlarms: parseInt(siteAlarms),
      },
    },
  ];

  const commonNodeXPosition = 45;

  const getNodeYPosition = (childNodeID: number) => {
    const commonNodeYPosition = 200;
    const commonNodeHeightAndSpace = 150;

    if (childNodeID === 0) {
      return commonNodeYPosition;
    } else {
      return commonNodeYPosition + commonNodeHeightAndSpace * childNodeID;
    }
  };

  const handleNavigateToOLTS = (oltId: string) => {
    //redirecting to olt level graph with search params
    router.push(`/olts/${oltId}?siteId=${siteId}&siteName=${siteName}`);
  };

  const handleRetry = () => {
    setNodes((prevNodes) => prevNodes.filter((node) => node.id !== "error"));
    refetchSiteOLT().then((result) => {
      if (result?.data && !result.data?.data?.length) {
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
    if (siteData?.data?.length) {
      siteData.data.map((olt, index) => {
        initialNodes.push({
          id: olt.name,
          type: "commonNode",
          position: { x: commonNodeXPosition, y: getNodeYPosition(index) },
          data: {
            nodeName: olt.name,
            nodeType: olt.element_type,
            hasOutage: olt.has_outage,
            isNodeAlarm: olt?.summary?.alarms?.length ? true : false,
            nodeOnlineNo: olt.summary.total_connected_devices,
            nodeOfflineNo: olt.summary.connected_devices_offline,
            handleNavigateToOLTS: () => handleNavigateToOLTS(olt.name),
            handleShowCommentsTab: true,
            hasParentAlarm: olt?.summary?.has_parent_alarm,
            hasChildAlarm: olt?.summary?.has_child_alarm,
            alarms: olt?.summary?.alarms,
            hasSource: true,
            summary: olt.summary,
            details: olt.details,
          },
        });
      });
    } else {
      initialNodes.push({
        id: "error",
        type: "errorNode",
        position: { x: 100, y: getNodeYPosition(0) },
        data: {
          nodeName: "Error Node",
          onRetry: handleRetry,
        },
      });
    }

    setNodes(initialNodes);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteData?.data]);

  useEffect(() => {
    if (showRightSidebar) {
      setOpen(true);
    }
    return () => {
      setOpen(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showRightSidebar]);

  if (isSitesOLTLoading) {
    return (
      <Skeleton className="h-64 m-4 w-full max-w-[calc(100%-32px)]"></Skeleton>
    );
  }

  if (
    !isSitesOLTLoading &&
    (siteData?.statusCode === 404 || !siteData?.data?.length)
  ) {
    return (
      <div className="flex items-center justify-center h-full">
        <NoDataCard />
      </div>
    );
  }

  if (!isSitesOLTLoading && siteData?.statusCode !== 200) {
    return (
      <div className="flex items-center justify-center h-full">
        <RetryableCardError onRetry={refetchSiteOLT} />
      </div>
    );
  }

  return (
    <div style={{ width: "100", height: "100" }} className="relative h-full">
      <ReactFlow
        nodes={nodes}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        nodesDraggable={false}
        zoomOnDoubleClick={false}
        elevateNodesOnSelect={false}
        defaultViewport={defaultViewport}
      >
        <BackButton backToURL={"sites"} label={"Back to XGS PON Network"} />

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
