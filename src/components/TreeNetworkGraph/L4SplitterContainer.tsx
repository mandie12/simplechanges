import { NodeProps, useReactFlow, useNodes } from "@xyflow/react";

import { ExpandCollapseNode } from "./types";

const L4SplitterContainer = ({ data, id }: NodeProps<ExpandCollapseNode>) => {
  const { getNodesBounds } = useReactFlow();
  const nodes = useNodes();
  const selectedNodes = nodes.filter((node) => node.data.customParentId === id);
  const rectOfNodes = getNodesBounds(selectedNodes);

  // console.log("rectOfNodes", rectOfNodes);

  return (
    <div
      className={`border border-slate-400 rounded-lg`}
      style={{
        width: rectOfNodes.width + 100,
        height: rectOfNodes.height + 40,
      }}
    >
      <div className="absolute -top-3 left-6 z-10 bg-primary px-2 rounded-md">
        <span className="text-xs font-medium leading-6 text-white">
          {data.id}
        </span>
      </div>
      <div className={`node-content`}></div>
    </div>
  );
};

export default L4SplitterContainer;
