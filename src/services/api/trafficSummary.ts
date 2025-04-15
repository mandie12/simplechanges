import { TrafficSummaryResponse } from "@/utils/types";
import { axiosGet } from "../api";

export const fetchElementTrafficSummary = async (
  filters: string
): Promise<TrafficSummaryResponse> => {
  const response = await axiosGet<TrafficSummaryResponse>(
    `xgs-pon/ElementTrafficSummary${filters?.length ? filters : ""}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
