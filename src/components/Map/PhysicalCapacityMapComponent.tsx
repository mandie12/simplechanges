"use client";

import { Map as MapBox, Marker } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { SiteMarkers } from "@/utils/types";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { BellRing, UsersRound } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchPhysicalCapacitySites } from "@/services/api/sitesData";

export default function PhysicalCapacityMapComponent({
  mapT,
}: {
  mapT: string;
}) {
  const router = useRouter();
  const {
    data: sitesData,
    // isLoading: isSitesLoading, TODO: handle isLoading and isError states
    // isError: isSitesError,
  } = useQuery({
    queryKey: ["physicalCapacitySitesData"],
    queryFn: () => fetchPhysicalCapacitySites(),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
  });

  //prepare the data to generate Markers and memoize it
  let sitesMarkers: SiteMarkers[] = useMemo(() => [], []);
  if (sitesData?.data?.length) {
    sitesData?.data.map(
      (site) =>
        (sitesMarkers = [
          ...sitesMarkers,
          {
            geometry: {
              coordinates: [site.longitude, site.latitude],
            },
            properties: {
              id: site.site_name,
              siteName: site.hubsite,
              alarms: site.count_red_capacity_issues || 0,
              customersAffected: site.count_amber_capacity_issues || 0,
            },
          },
        ])
    );
  }

  const handleNavigate = (siteName: string, siteId: string) => {
    router.push(`/plan/sites/${siteId}?siteName=${siteName}`);
  };

  const markers = useMemo(
    () =>
      sitesMarkers.map((site, index) => (
        <Marker
          key={index}
          longitude={site.geometry.coordinates[0]}
          latitude={site.geometry.coordinates[1]}
          onClick={() =>
            handleNavigate(site.properties.siteName, site.properties.id)
          }
          className="cursor-pointer"
        >
          {/** This is the css created for the marker */}
          <div
            className={`w-[36px] h-[36px] absolute cursor-pointer rounded-[50%] rounded-bl-none bg-primary -rotate-45 left-1/2 top-1/2 mt-[-20px] ml-[-20px] ${
              site.properties.alarms > 0 ? "alarmMarker bg-red-500" : ""
            } marker z-10`}
          ></div>

          {/** This will show the alarms no, if applicable */}
          {site.properties.alarms > 0 ? (
            <div className="markerAlarmsNo flex items-center justify-center absolute text-red-500 top-[-15px] left-[-15px] text-xs w-[25px] h-[25px] z-10">
              {site.properties.alarms}
            </div>
          ) : null}

          {/** This shows the popup while hovering the marker */}
          <div
            data-testid="popup"
            className="custom-popup hidden absolute bg-white rounded-md min-w-48 min-h-12 left-[30px] top-[-52px] shadow-md"
          >
            <div className="p-3">
              <p className="text-sm font-semibold text-primary pb-1">
                {site?.properties?.siteName}
              </p>
              <p className="text-xs text-foreground flex items-center mb-1">
                <BellRing className="text-destructive mr-2 h-4 w-4" /> Red
                Capacity Issues:{" "}
                <span className="text-destructive font-semibold ml-1">
                  {site?.properties?.alarms}
                </span>
              </p>
              <p className="text-xs text-foreground flex items-center">
                <UsersRound className="mr-2 h-4 w-4" /> Amber Capacity Issues:{" "}
                <span className="font-semibold ml-1">
                  {site?.properties?.customersAffected}
                </span>
              </p>
            </div>
          </div>
        </Marker>
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sitesMarkers]
  );

  return (
    <MapBox
      mapboxAccessToken={mapT}
      reuseMaps
      initialViewState={{
        longitude: -3.31977,
        latitude: 53.11677,
        zoom: 5.59,
      }}
      style={{ width: "100%", height: "100%" }}
      mapStyle="mapbox://styles/mapbox/outdoors-v12"
    >
      {markers}
    </MapBox>
  );
}
