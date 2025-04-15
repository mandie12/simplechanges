import { useEffect } from "react";
import {
  Handle,
  NodeProps,
  Position,
  useReactFlow,
  useNodes,
} from "@xyflow/react";
import { useQuery } from "@tanstack/react-query";
import { MoreVertical } from "lucide-react";

import { DataNodeType, ExpandCollapseNode } from "./types";
import { fetchPONPorts } from "@/services/api/ponPorts";
import { fetchL3Cabinet } from "@/services/api/l3Cabinet";
import { fetchL4Cabinet } from "@/services/api/l4Cabinet";
import { fetchONUDevices } from "@/services/api/onuDevices";

import Badge from "../Badge";
import BellBadge from "../AlarmBadge";
import { useShowRightSidebar } from "@/hooks/useShowRightSidebar";
import { ELEMENT_TYPES } from "@/utils/constants";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { PopoverContent } from "@/components/ui/popover";
import {
  validatePonPortData,
  validateL3CabinetData,
  validateL3Splitter2Data,
  validatel4CabinetData,
  validataONUData,
} from "./utilsValidateData";
import {
  L3CabinetResponse,
  L4CabinetResponse,
  LTPonPortsResponse,
  ONUDevicesResponse,
} from "@/utils/types";

// this function returns the label for the node based on the current state
export const renderAlarm = (data: DataNodeType) => {
  if (
    data?.summary?.hasOwnProperty("alarms") &&
    data?.summary?.alarms?.length > 0
  ) {
    return <BellBadge color="red" dataTestId="common-node-bell-red" />;
  } else if (data?.summary?.has_parent_alarm) {
    return <BellBadge color="pink" dataTestId="common-node-bell-pink" />;
  } else if (data?.summary?.has_child_alarm) {
    return <BellBadge color="cyan" dataTestId="common-node-bell-blue" />;
  } else {
    return null;
  }
};

export default function CustomNode({
  data,
  id,
  positionAbsoluteX,
  positionAbsoluteY,
}: NodeProps<ExpandCollapseNode>) {
  const { addNodes, addEdges } = useReactFlow();

  // const [fetchingEndPoint, setFetchingEndPoint] = useState(false);
  // const [isLoading, setIsLoading] = useState(true);

  // const nodes = useNodes();

  const nodes = useNodes();

  const staleTime = 3 * 60 * 1000; //TODO 20 minutes shoul be 3 * 60 * 1000

  // console.log("edges", edges);

  // useEffect(() => {
  //   console.log(
  //     "",
  //     data.expanded === true && ponPortsData && data.type === "ltcard"
  //   );
  //   console.log("mmeeee", data);
  //   handleExpandCollapseClick();
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [expand]);

  const {
    data: ponPortsData,
    // , refetch: refetchPonPorts
  } = useQuery<LTPonPortsResponse>({
    queryKey: [
      "OLT-ponPorts",
      data.siteId,
      data.siteName,
      data.oltName,
      data.LTCardName,
    ],
    queryFn: () => fetchPONPorts(data.siteId, data.oltName, data.name),
    staleTime: staleTime, // revalidate every 3 mins,
    enabled: data.type === "ltcard" && data.expanded ? true : false,
  });

  const {
    data: l3CabinetData,
    // ,
    // refetch: refetchL3Cabinet
  } = useQuery<L3CabinetResponse>({
    queryKey: [
      "OLT-l3Cabinet",
      data.siteId,
      data.siteName,
      data.oltName,
      data.LTCardName,
      data.PONPortName ?? null,
    ],
    queryFn: () =>
      fetchL3Cabinet(
        data.siteId,
        data.oltName,
        data.LTCardName,
        data.PONPortName ?? null
      ),
    staleTime: staleTime, // revalidate every 3 mins,
    //enabled: data.PONPortName.length ? true : false, //check that
    enabled: data.type === "ponport" && data.expanded ? true : false,
  });

  // fetch L4 Cabinet (L4 Splitter 1)
  const {
    data: l4CabinetData,
    // , refetch: refetchL4Cabinet
  } = useQuery<L4CabinetResponse>({
    queryKey: [
      "OLT-l4Cabinet",
      data.siteId,
      data.oltName,
      data.LTCardName,
      data.PONPortName,
      data.L3Splitter1Name,
      data.L3Splitter2Name,
    ],
    queryFn: () =>
      fetchL4Cabinet(
        data.siteId,
        data.oltName,
        data.LTCardName,
        data.PONPortName ?? null,
        data.L3Splitter1Name ?? null,
        data.L3Splitter2Name ?? null
      ),
    staleTime: staleTime, // revalidate every 3 mins,
    enabled: data.type === "l3Splitter2" && data.expanded ? true : false,
  });

  // fetch ONUs
  const {
    data: ONUDevicesData,
    // , refetch: refetchONUDevices
  } = useQuery<ONUDevicesResponse>({
    queryKey: [
      "OLT-onuDevices",
      data.siteId,
      data.oltName,
      data.LTCardName,
      data.PONPortName,
      data.L3Splitter1Name,
      data.L3Splitter2Name,
      data.L4CabinetName,
      data.L4Splitter1Name,
    ],
    queryFn: () =>
      fetchONUDevices(
        data.siteId,
        data.oltName,
        data.LTCardName,
        data.PONPortName,
        data.L3Splitter1Name,
        data.L3Splitter2Name,
        data.L4CabinetName,
        data.L4Splitter1Name
      ),
    staleTime: staleTime, // revalidate every 3 mins,
    enabled: data.type === "l4splitter1" && data.expanded ? true : false,
  });

  useEffect(() => {
    console.log("mmeeee", data);
    if (data.expanded) {
      handleExpandCollapseClick();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    data?.expanded === true &&
      ((ponPortsData && data.type === "ltcard") ||
        (l3CabinetData && data.type === "ponport") ||
        (l4CabinetData && data.type === "l3Splitter2") ||
        (ONUDevicesData && data.type === "l4splitter1")),
  ]);

  // useEffect(() => {
  //   console.log("data?.expanded ", data?.expanded);
  //   console.log("data.type ", data.type);
  //   console.log("ponPortsData ", ponPortsData);
  //   if (
  //     data?.expanded === true &&
  //     data.type === "ltcard" &&
  //     ponPortsData === undefined
  //   ) {
  //     data.activateLoading(true);
  //   } else if (
  //     data?.expanded === true &&
  //     data.type === "ltcard" &&
  //     ponPortsData !== undefined
  //   ) {
  //     //now add the data to nodes
  //     handleExpandCollapseClick();
  //   }
  // }, [data?.expanded === true && ponPortsData]);

  const addCabinet = (cabinetName: string, cabinetType: string) => {
    const cabinetsList = nodes.filter((node) => node.id === cabinetName);

    if (cabinetsList.length === 0) {
      addNodes({
        id: cabinetName,
        type: cabinetType,
        zIndex: 1,
        position: { x: 0, y: 0 },
        data: {
          id: cabinetName,
          type: cabinetType,
        },
      });
    }
  };

  // console.log("FetchingEndPoint", fetchingEndPoint);

  // const clickNodeAndExpand = (evt) => {
  //   handleExpandCollapseClick(evt);
  //   console.log("evt", evt);
  //   data.onNodeClick(evt, id);

  //   // setExpand(!expand);
  //   // data.onLoading(true);
  // };

  const handleExpandCollapseClick = () => {
    console.log("called me");
    if (data.type === "ltcard" && data.expanded && ponPortsData !== undefined) {
      validatePonPortData(
        ponPortsData,
        data,
        addNodes,
        addEdges,
        id,
        positionAbsoluteX,
        positionAbsoluteY
      );
      console.log("straightAway");
      // data.activateLoading(false);
    } else if (
      data.type === "ponport" &&
      data.expanded &&
      l3CabinetData !== undefined
    ) {
      validateL3CabinetData(
        l3CabinetData,
        addNodes,
        addEdges,
        id,
        positionAbsoluteX,
        positionAbsoluteY,
        addCabinet,
        data
      );
    } else if (
      data.type === "l3splitter1" &&
      data.expanded &&
      l3CabinetData !== undefined
    ) {
      console.log("nodes", nodes);
      console.log("l3CabinetData", l3CabinetData);
      validateL3Splitter2Data(
        l3CabinetData,
        positionAbsoluteX,
        positionAbsoluteY,
        addNodes,
        addEdges,
        data
      );

      // console.log("l3splitter1", l3CabinetData.data.l3_splitter_1);
    } else if (
      data.type === "l3Splitter2" &&
      data.expanded &&
      l4CabinetData !== undefined
    ) {
      validatel4CabinetData(
        l4CabinetData,
        positionAbsoluteX,
        positionAbsoluteY,
        id,
        data,
        addNodes,
        addEdges,
        addCabinet
      );
    } else if (
      data.type === "l4splitter1" &&
      data.expanded &&
      ONUDevicesData !== undefined
    ) {
      console.log("ONUDevicesData", ONUDevicesData);

      validataONUData(
        ONUDevicesData,
        data,
        positionAbsoluteX,
        positionAbsoluteY,
        addNodes,
        addEdges
      );
    } else {
    }
  };

  const { handleShowSidebar } = useShowRightSidebar({
    elementName: data.nodeName,
    elementType: data.nodeType,
    summary: data.summary,
    macID: data.nodeType == ELEMENT_TYPES.ONU ? data.mac : "",
    hasOutage: data.hasOutage,
    defaultSidebarTab: "details",
  });

  return (
    <>
      {/* <LoadingSpinner isLoading={isLoading} /> */}

      <div className="flex items-center">
        {data.hasTarget ? (
          <Handle type="target" position={Position.Left}></Handle>
        ) : null}
        <div
          className={`custom-node border w-[280px] h-[100px] rounded ${
            data.isNodeAlarm
              ? "border-destructive bg-red-100"
              : "border-sidebar-border bg-white"
          }`}
        >
          <div className="custom-node-header flex w-full items-start justify-between p-2">
            <div>
              <h3 onClick={handleShowSidebar} className="cursor-pointer">
                <p className="text-card-foreground text-s font-semibold ">
                  {data.nodeName}
                </p>
              </h3>

              <div className="flex flex-row font-xs items-center">
                <p className="text-muted-foreground text-xs pr-1">
                  {data.nodeType}
                </p>
                {data.hasOutage === false ? (
                  <Badge label={"Online"} color="green" />
                ) : (
                  <Badge label={"Offline"} color="red" />
                )}
              </div>
              <div>{data.isNodeAlarm}</div>
            </div>

            <div className="flex space-x-1">
              <Popover>
                <PopoverTrigger
                  className="flex h-6"
                  data-testid="common-node-popover"
                >
                  {renderAlarm(data)}
                  <MoreVertical width={13} />
                </PopoverTrigger>

                <PopoverContent
                  className="text-xs w-52 p-2 space-y-2"
                  showarrow={true}
                >
                  {data?.summary?.hasOwnProperty("alarms") &&
                    data?.summary?.alarms &&
                    data?.summary?.alarms[0] && (
                      <>
                        <p className="font-bold">
                          Priority: {data?.summary?.alarms[0].perceivedSeverity}
                        </p>
                        <p>{data?.summary?.alarms[0].specificProblem}</p>
                      </>
                    )}
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <div className="flex flex-row custom-node-content px-2 py-1 space-x-1">
            <Badge
              nodes={data.nodeOnlineNo}
              online={true}
              color="grey"
              dataTestId="common-node-status-online"
            />
            <Badge
              nodes={data.nodeOfflineNo}
              offline={true}
              color="grey"
              dataTestId="common-node-status-offline"
            />
            {data.nodeType == ELEMENT_TYPES.ONU ? (
              <Badge nodes={`Mac:${data.mac}`} mac={true} color="grey" />
            ) : null}
          </div>
        </div>

        {data.hasSource ? (
          <Handle
            className="!cursor-pointer !bg-transparent !border-border !rounded-none !right-[-30px] !w-5 !h-5 justify-center flex items-center"
            onClick={() => data.onNodeClick(id)}
            type="source"
            position={Position.Right}
          >
            <span
              className="before:content-[''] before:absolute before:border before:border-border before:w-5 before:h-[2px] before:top-[10px] before:left-[-20px]
          "
            >
              {data.expanded ? "-" : "+"}
            </span>
          </Handle>
        ) : null}
      </div>
    </>
  );
  // }
}
