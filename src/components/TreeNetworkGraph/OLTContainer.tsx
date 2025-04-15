import Badge from "../Badge";
import { AlarmType, TopologyElementSummary } from "@/utils/types";
import { renderAlarm } from "./SiteCommonNode";
import { useShowRightSidebar } from "@/hooks/useShowRightSidebar";
import { useReactFlow, useNodes } from "@xyflow/react";

export type OltDataType = {
  id: string;
  oltName: string;
  oltStatus: string;
  isNodeAlarm: string;
  hasOutage: boolean;
  nodeName: string;
  nodeType: string;
  position: { x: number; y: number };
  alarms: AlarmType[];
  label: string;
  element_type?: string;
  style: {
    width: string;
    height: string;
  };
  summary: TopologyElementSummary;
};

const OLTContainer = ({ data, id }: { data: OltDataType; id: string }) => {
  const { handleShowSidebar } = useShowRightSidebar({
    elementName: data.oltName,
    elementType: data.label,
    summary: data.summary,
    macID: "",
    hasOutage: data.hasOutage,
    defaultSidebarTab: "details",
  });

  const { getNodesBounds } = useReactFlow();
  const nodes = useNodes();

  const selectedNodes = nodes.filter((node) => node.data.customParentId === id);
  const rectOfNodes = getNodesBounds(selectedNodes);

  return (
    <div
      className={`custom-node border border-slate-400 rounded-lg`}
      style={{
        width: rectOfNodes.width + 130,
        height: rectOfNodes.height + 130,
      }}
    >
      <div className="custom-node-header border-b-2 border-slate-400 bg-white rounded-tl-lg rounded-tr-lg p-4 flex justify-between w-full items-start">
        <div>
          <h3 onClick={handleShowSidebar} className="cursor-pointer ">
            <p className="text-card-foreground text-s font-semibold">
              {data.oltName}
            </p>
          </h3>
          <div className="flex flex-row font-xs">
            <p className="text-muted-foreground text-xs pr-1">OLT Cabinet</p>
            {data.oltStatus === "Online" || data.oltStatus === "Active" ? (
              <Badge label={data.oltStatus} color="green" />
            ) : (
              <Badge label={data.oltStatus} color="red" />
            )}
          </div>
        </div>
        <div className="flex flex-col">
          <div className="flex">
            {renderAlarm({ ...data, element_type: data.element_type || "" })}
          </div>
        </div>
      </div>
      <div className={`custom-node-content`}></div>
    </div>
  );
};

export default OLTContainer;
