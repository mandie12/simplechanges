import {
  GenericTopology,
  PhysicalCapacityOLTDataResponse,
  PhysicalCapacityOLTSite,
} from "@/utils/types";
import { axiosGet } from "../api";

//TODO: need a generic type for the response
type SiteOltsResponse = {
  status: string;
  data: GenericTopology[];
  statusCode: number;
};

type SiteSingleOltResponse = {
  status: string;
  data: GenericTopology;
  statusCode: number;
};

type PhysicalCapacitySiteOltsResponse = {
  status: string;
  data: PhysicalCapacityOLTSite;
  statusCode: number;
};

export const fetchSiteOlts = async (
  siteNo: string | null
): Promise<SiteOltsResponse> => {
  const response = await axiosGet<SiteOltsResponse>(
    `xgs-pon/sites/${siteNo}/olts`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchSiteSingleOlt = async (
  siteName: string | null,
  oltName: string | null
): Promise<SiteSingleOltResponse> => {
  const response = await axiosGet<SiteSingleOltResponse>(
    `xgs-pon/sites/${siteName}/olts/${oltName}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchPhysicalCapacitySitesOlts = async (
  siteId: string | null
): Promise<PhysicalCapacitySiteOltsResponse> => {
  const response = await axiosGet<PhysicalCapacitySiteOltsResponse>(
    `xgs-pon/plan/sites/${siteId}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchPhysicalCapacityOLTData = async (
  siteId: string | null,
  oltName: string | null
): Promise<PhysicalCapacityOLTDataResponse> => {
  const response = await axiosGet<PhysicalCapacityOLTDataResponse>(
    `xgs-pon/plan/sites/${siteId}/olts/${oltName}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
