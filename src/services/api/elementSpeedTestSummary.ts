import { ElementSpeedTestSummaryResponse } from "@/utils/types";
import { axiosGet } from "../api";

export const fetchElementSpeedTestSummaryDL = async (
  filters: string
): Promise<ElementSpeedTestSummaryResponse> => {
  const response = await axiosGet<ElementSpeedTestSummaryResponse>(
    `xgs-pon/ElementSpeedTestSummary${filters}&trafficDirection=DL`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchElementSpeedTestSummaryUL = async (
  filters: string
): Promise<ElementSpeedTestSummaryResponse> => {
  const response = await axiosGet<ElementSpeedTestSummaryResponse>(
    `xgs-pon/ElementSpeedTestSummary${filters}&trafficDirection=UL`
  ).catch((error) => error);

  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
