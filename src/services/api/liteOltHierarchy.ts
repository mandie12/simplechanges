import { axiosGet } from "../api";
import { LiteOltHierarchyData } from "@/utils/types";

type LiteOltHierarchyResponse = {
  status: string;
  data: LiteOltHierarchyData;
  statusCode: number;
};

export const fetchLiteOltHierarchy = async (
  siteId: string | undefined,
  oltName: string | undefined
): Promise<LiteOltHierarchyResponse> => {
  const response = await axiosGet<LiteOltHierarchyResponse>(
    `xgs-pon/lite/sites/${siteId}/olts/${oltName}?GetChildHierarchy=true`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
