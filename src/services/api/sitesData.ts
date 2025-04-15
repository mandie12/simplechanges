import { SiteData, PhysicalCapacitySiteData } from "@/utils/types";
import { cache } from "react";
import { axiosGet } from "../api";

type SitesDataResponse = {
  status: string;
  data: SiteData[];
  statusCode: number;
};

type PhysicalCapacitySitesDataResponse = {
  status: string;
  data: PhysicalCapacitySiteData[];
  statusCode: number;
};

export const fetchSites = cache(async (): Promise<SitesDataResponse> => {
  const response = await axiosGet<SitesDataResponse>("xgs-pon/sites").catch(
    (error) => error
  );
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
});

export const fetchPhysicalCapacitySites = cache(
  async (): Promise<PhysicalCapacitySitesDataResponse> => {
    const response = await axiosGet<PhysicalCapacitySitesDataResponse>(
      "xgs-pon/plan/sites"
    ).catch((error) => error);
    return {
      ...(response.hasOwnProperty("data") && response.data),
      ...(response.status !== 200 && response?.response?.data),
      statusCode: response.status,
    };
  }
);
