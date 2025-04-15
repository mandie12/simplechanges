import SiteLevelGraph from "@/components/TreeNetworkGraph/SiteLevelGraph";
import { ReactFlowProvider } from "@xyflow/react";

export default async function SiteLvlGraph() {
  return (
    <div className="h-full">
      <ReactFlowProvider>
        <SiteLevelGraph />
      </ReactFlowProvider>
    </div>
  );
}
