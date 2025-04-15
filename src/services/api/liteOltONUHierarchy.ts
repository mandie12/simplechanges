import { axiosGet } from "../api";
import { LiteOltONUHierarchyData } from "@/utils/types";

type LiteOltONUHierarchyResponse = {
  status: string;
  data: LiteOltONUHierarchyData;
  statusCode: number;
};

export const fetchLiteOltONUHierarchy = async (
  l4Splitter1Name: string | undefined
): Promise<LiteOltONUHierarchyResponse> => {
  const response = await axiosGet<LiteOltONUHierarchyResponse>(
    `xgs-pon/lite/onus?l4splitter1_name=${l4Splitter1Name}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
