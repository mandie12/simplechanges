import { PhysicalNetworkOverviewResponse } from "@/utils/types";
import { axiosGet } from "../api";

export const fetchPhysicalNetworkOverview = async (
  filters: string
): Promise<PhysicalNetworkOverviewResponse> => {
  const response = await axiosGet<PhysicalNetworkOverviewResponse>(
    `xgs-pon/ElementPhysicalNetworkOverview${filters?.length ? filters : ""}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
