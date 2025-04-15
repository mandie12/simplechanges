import { axiosGet } from "../api";
import { LiteSiteData } from "@/utils/types";
import { cache } from "react";

type SitesDataResponse = {
  status: string;
  data: LiteSiteData[];
  statusCode: number;
};

export const fetchLiteSites = cache(async (): Promise<SitesDataResponse> => {
  const response = await axiosGet<SitesDataResponse>(
    "xgs-pon/lite/sites"
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
});
