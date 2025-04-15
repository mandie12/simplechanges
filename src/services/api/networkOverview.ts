import { BannerData } from "@/utils/types";
import { axiosGet } from "../api";

type NetworkOverviewResponse = {
  status: string;
  data: BannerData;
  statusCode: number;
};

export const fetchNetworkOverview = async (
  siteNo: string | null
): Promise<NetworkOverviewResponse> => {
  const endpoint = siteNo
    ? `xgs-pon/sites/${siteNo}/overview`
    : "xgs-pon/overview";
  const response = await axiosGet<NetworkOverviewResponse>(endpoint).catch(
    (error) => error
  );
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
