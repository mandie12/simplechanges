import SiteLevelGraph from "@/components/PhysicalGraph/SiteLevelGraph";
import { ReactFlowProvider } from "@xyflow/react";

export default async function SiteLvlPhysicalGraph() {
  return (
    <div className="h-full">
      <ReactFlowProvider>
        <SiteLevelGraph />
      </ReactFlowProvider>
    </div>
  );
}
