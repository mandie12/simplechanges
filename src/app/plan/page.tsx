export const dynamic = "force-dynamic";

import PhysicalCapacityMapComponent from "@/components/Map/PhysicalCapacityMapComponent";
const mapT = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

export default function PhysicalCapacityTopology() {
  return (
    <div className="w-full h-full">
      <PhysicalCapacityMapComponent mapT={mapT} />
    </div>
  );
}
