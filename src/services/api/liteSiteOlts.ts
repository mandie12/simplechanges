import { axiosGet } from "../api";
import { LiteSiteOlts } from "@/utils/types";

type LiteSiteOltsResponse = {
  status: string;
  data: LiteSiteOlts[];
  statusCode: number;
};

export const fetchLiteSiteOlts = async (
  siteName: string | undefined
): Promise<LiteSiteOltsResponse> => {
  const response = await axiosGet<LiteSiteOltsResponse>(
    `xgs-pon/lite/sites/${siteName}/olts`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
