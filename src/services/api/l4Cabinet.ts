import { axiosGet } from "../api";
import { L4CabinetResponse, GetDetailsResponse } from "@/utils/types";

export const fetchL4Cabinet = async (
  siteId: string | null,
  oltName: string | null,
  ltCardName: string | null,
  ponPortName: string | null,
  l3Splitter1Name: string | null,
  l3Splitter2Name: string | null
): Promise<L4CabinetResponse> => {
  const response = await axiosGet<L4CabinetResponse>(
    `xgs-pon/sites/${siteId}/olts/${oltName}/ltcards/${ltCardName}/ponports/${ponPortName}/l3cabinet/${l3Splitter1Name}/l3splitters2/${l3Splitter2Name}/l4cabinets?GetSplitters=true`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchLSpecificL3Splitter1 = async (
  siteId: string | null,
  l3Splitter1Name: string | null
): Promise<GetDetailsResponse> => {
  const response = await axiosGet<GetDetailsResponse>(
    `xgs-pon/sites/${siteId}/olts/olt_name/ltcards/ltcard_name/ponports/ponport_name/l3cabinet/${l3Splitter1Name}?GetDetails=true`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchLSpecificL3Splitter2 = async (
  siteId: string | null,
  l3Splitter2Name: string | null
): Promise<GetDetailsResponse> => {
  const response = await axiosGet<GetDetailsResponse>(
    `xgs-pon/sites/${siteId}/olts/olt_name/ltcards/ltcard_name/ponports/ponport_name/l3cabinet/l3cabinet_name/l3splitters2/${l3Splitter2Name}?GetDetails=true`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
