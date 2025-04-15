import { LossServiceStatisticsResponse } from "@/utils/types";
import { axiosGet } from "../api";

export const fetchLossServiceStatistics = async (
  filters: string
): Promise<LossServiceStatisticsResponse> => {
  const response = await axiosGet<LossServiceStatisticsResponse>(
    `xgs-pon/ElementLossOfServiceStatsSummary${filters?.length ? filters : ""}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
