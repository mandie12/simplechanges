import { OutageSummaryResponse } from "@/utils/types";
import { axiosGet } from "../api";

export const fetchOutageSummary = async (
  filters: string
): Promise<OutageSummaryResponse> => {
  const response = await axiosGet<OutageSummaryResponse>(
    `xgs-pon/ElementOutageSummary${filters}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
