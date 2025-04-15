import { DataType } from "@/utils/types";
import { Handle, Position } from "@xyflow/react";
import { MoreVertical } from "lucide-react";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { PopoverContent } from "@/components/ui/popover";
import Badge from "../Badge";
import BellBadge from "../AlarmBadge";
import { useShowRightSidebar } from "@/hooks/useShowRightSidebar";
import { useEffect, useState } from "react";
import { ELEMENT_TYPES } from "@/utils/constants";

//alarmdata.length>0 means you have an alarm on you red bell
//hasParentAlarm  means you have alarm on your parent  pink bell
//hasChildAlarm  means you have alarm on child blue bell
//This is highest point of failure so there should be no case when you have hasParentAlarm and hasChildAlarm true

export const renderAlarm = (data: DataType) => {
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

const SiteCommonNode = ({ data: {}, data }: { data: DataType }) => {
  const [isExpanded, setIsExpanded] = useState(data.isExpanded || false);
  const handleNavigateClickToOLTS = data.handleNavigateToOLTS
    ? data.handleNavigateToOLTS
    : () => null;

  const currentExpandedPonPort = sessionStorage.getItem("ponPortExpandedNode");
  const currentExpandedL3Splitter2 = sessionStorage.getItem(
    "l3Splitter2ExpandedNode"
  );

  useEffect(() => {
    if (data.isExpanded) {
      setIsExpanded(true);
    } else {
      setIsExpanded(false);
    }
  }, [data.isExpanded]);

  //custom logic to handle isExpanded state for Pon Ports and L3 splitter 2
  useEffect(() => {
    if (
      data.element_type === ELEMENT_TYPES.PON_PORT ||
      data.element_type === ELEMENT_TYPES.L3_SPLITTER_2
    ) {
      if (
        currentExpandedPonPort === data.nodeName ||
        currentExpandedL3Splitter2 === data.nodeName
      ) {
        setIsExpanded(true);
      } else {
        setIsExpanded(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentExpandedPonPort, currentExpandedL3Splitter2]);

  const handleExpandCollapseClick = () => {
    //keep old logic for other element types than pon port and l3 splitter 2
    if (
      data?.nodeType !== ELEMENT_TYPES.PON_PORT ||
      data?.nodeType !== ELEMENT_TYPES.L3_SPLITTER_2
    ) {
      setIsExpanded(!isExpanded);
    }

    if (
      data?.nodeType === ELEMENT_TYPES.OLT_CABINET &&
      data.handleNavigateToOLTS
    ) {
      return handleNavigateClickToOLTS();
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
                {data.hasOwnProperty("alarms") &&
                  data.alarms &&
                  data.alarms.length > 0 && (
                    <>
                      <p className="font-bold">
                        Priority: {data?.alarms[0]?.perceivedSeverity}
                      </p>
                      <p>{data?.alarms[0]?.specificProblem}</p>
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
          onClick={handleExpandCollapseClick}
          type="source"
          position={Position.Right}
        >
          <span
            className="before:content-[''] before:absolute before:border before:border-border before:w-5 before:h-[2px] before:top-[10px] before:left-[-20px]
          "
          >
            {isExpanded ? "-" : "+"}
          </span>
        </Handle>
      ) : null}
    </div>
  );
};

export default SiteCommonNode;
