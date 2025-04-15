import { PhysicalGraphOLTDataType } from "@/utils/types";
import { Handle, Position } from "@xyflow/react";
import Badge from "@/components/Badge";
import { useState } from "react";
import { ELEMENT_TYPES } from "@/utils/constants";
import AlertBadge from "@/components/AlertBadge";

const PhysicalCapacityCommonNode = ({
  data: {},
  data,
}: {
  data: PhysicalGraphOLTDataType;
}) => {
  const [isExpanded, setIsExpanded] = useState(data.isExpanded || false);

  const handleNavigateClickToOLTS = data.handleNavigateToOLTS
    ? data.handleNavigateToOLTS
    : () => null;

  const handleExpandCollapseClick = () => {
    setIsExpanded(!isExpanded);
    if (
      data?.nodeType === ELEMENT_TYPES.OLT_CABINET &&
      data.handleNavigateToOLTS
    ) {
      return handleNavigateClickToOLTS();
    }
  };

  const getBadgeColor = () => {
    if (data.severity === null) return "green";
    if (data.severity === "a") return "orange";
    if (data.severity === "r") return "red";
  };

  return (
    <div className="border border-slate-400 w-[300px] rounded-lg bg-white cursor-default">
      {data.hasTarget ? (
        <Handle type="target" position={Position.Left}></Handle>
      ) : null}
      {/* Header */}
      <div className="bg-white rounded-lg p-3 flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-card-foreground text-lg">
            {data.nodeName}
          </h3>
          <div className="flex">
            <p className="text-muted-foreground text-sm pr-2">
              {data.nodeType == ELEMENT_TYPES.OLT_CABINET
                ? "OLT"
                : data.nodeType}
            </p>
            {data.capacityUsed !== undefined && (
              <Badge
                label={"Available Capacity"}
                extraLabelInfo={`${(
                  100 - Math.round(data.capacityUsed * 100)
                ).toString()}%`}
                color={getBadgeColor()}
                capacity={true}
              />
            )}
          </div>
        </div>

        {/* Alert Badge */}
        <div className="flex">
          <AlertBadge
            color={
              data.severity !== null
                ? "red"
                : data.hasChildIssue
                  ? "cyan"
                  : data.hasParentIssue
                    ? "purple"
                    : ""
            }
          />
        </div>
      </div>
      {/* Content */}
      <div className="space-y-1 px-2 pb-3">
        {/* Total Ports */}
        {data.totalPorts !== undefined && (
          <div className="flex justify-between">
            <Badge nodes={"Total Ports"} online={true} />
            <Badge nodes={data.totalPorts} />
          </div>
        )}

        {/* L4 Splitters Connected */}
        {data.connectedPorts !== undefined && (
          <div className="flex items-center justify-between">
            <Badge
              nodes={"L4 Splitters connected"}
              l4SplittersConnected={true}
            />
            <Badge nodes={data.connectedPorts} />
          </div>
        )}

        {/* Homes Passed */}
        {data.homesPassed !== undefined && (
          <div className="flex items-center justify-between">
            <Badge nodes={"Homes passed"} homes={true} />
            <Badge nodes={data.homesPassed} />
          </div>
        )}

        {/* Capacity Issue Message */}
        {data.capacityIssueCategory !== undefined &&
          data.capacityIssueCategory !== null && (
            <div className="flex items-center justify-between">
              <Badge nodes={data.capacityIssueCategory} />
            </div>
          )}
      </div>

      {/* Expand/Collapse Handle */}
      {data.hasSource ? (
        <Handle
          className="!cursor-pointer !bg-transparent !border-border !rounded-none !right-[-30px] !w-5 !h-5 flex items-center justify-center"
          onClick={handleExpandCollapseClick}
          type="source"
          position={Position.Right}
        >
          <span className="before:content-[''] before:absolute before:border before:border-border before:w-5 before:h-[2px] before:top-[10px] before:left-[-20px]">
            {isExpanded ? "-" : "+"}
          </span>
        </Handle>
      ) : null}
    </div>
  );
};

export default PhysicalCapacityCommonNode;
