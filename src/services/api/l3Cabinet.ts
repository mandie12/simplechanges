import { axiosGet } from "../api";
import { L3CabinetResponse, GetDetailsResponse } from "@/utils/types";

export const fetchL3Cabinet = async (
  siteId: string | null,
  oltName: string | null,
  ltCardName: string | null,
  ponPortName: string | null
): Promise<L3CabinetResponse> => {
  const response = await axiosGet<L3CabinetResponse>(
    `xgs-pon/sites/${siteId}/olts/${oltName}/ltcards/${ltCardName}/ponports/${ponPortName}/l3cabinet?GetSplitters=true`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

//get_details to change to GetDetails
export const fetchSpecificPONPortDetails = async (
  siteId: string | null,
  ponPortName: string | null
): Promise<GetDetailsResponse> => {
  const response = await axiosGet<GetDetailsResponse>(
    `xgs-pon/sites/${siteId}/olts/olt_name/ltcards/ltcard_name/ponports/${ponPortName}?GetDetails=true`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
