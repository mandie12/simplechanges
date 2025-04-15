import { axiosGet } from "../api";
import { LiteOltHierarchyListData } from "@/utils/types";

type LiteOltHierarchyListResponse = {
  status: string;
  data: LiteOltHierarchyListData;
  statusCode: number;
};

export const fetchLiteOltHierarchyList = async (
  siteName: string | undefined,
  oltName: string | undefined
): Promise<LiteOltHierarchyListResponse> => {
  const response = await axiosGet<LiteOltHierarchyListResponse>(
    `xgs-pon/lite/sites/${siteName}/olts/${oltName}?GetChildHierarchyAsList=true`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
