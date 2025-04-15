import { OpticalStatisticsResponse } from "@/utils/types";
import { axiosGet } from "../api";

export const fetchOpticalStatistics = async (
  filters: string
): Promise<OpticalStatisticsResponse> => {
  const response = await axiosGet<OpticalStatisticsResponse>(
    `xgs-pon/ElementOpticalStatsSummary${filters?.length ? filters : ""}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
