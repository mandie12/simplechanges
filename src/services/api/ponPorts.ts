import { axiosGet } from "../api";
import { LTPonPortsResponse, GetDetailsResponse } from "@/utils/types";

export const fetchPONPorts = async (
  siteId: string | null,
  oltName: string | null,
  ltCardName: string | null
): Promise<LTPonPortsResponse> => {
  const response = await axiosGet<LTPonPortsResponse>(
    `xgs-pon/sites/${siteId}/olts/${oltName}/ltcards/${ltCardName}/ponports`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchSpecificLTCardDetails = async (
  siteId: string | null,
  ltCardName: string | null
): Promise<GetDetailsResponse> => {
  const response = await axiosGet<GetDetailsResponse>(
    `xgs-pon/sites/${siteId}/olts/olt_name/ltcards/${ltCardName}?GetDetails=true`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
