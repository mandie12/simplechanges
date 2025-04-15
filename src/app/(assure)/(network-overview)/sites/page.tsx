import MapComponent from "@/components/Map/MapComponent";
const mapT = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

export default async function Sites() {
  return (
    <div className="w-full h-full">
      <MapComponent mapT={mapT} />
    </div>
  );
}
