import { LTCardsResponse, GetDetailsResponse } from "@/utils/types";
import { axiosGet } from "../api";

export const fetchLTCards = async (
  siteId: string | null,
  oltName: string | null
): Promise<LTCardsResponse> => {
  const response = await axiosGet<LTCardsResponse>(
    `xgs-pon/sites/${siteId}/olts/${oltName}?GetLtCards=True`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

//get_details to change to GetDetails //TODO update
export const fetchSpecificOLTCardDetails = async (
  siteId: string | null,
  oltName: string | null
): Promise<GetDetailsResponse> => {
  const response = await axiosGet<GetDetailsResponse>(
    `xgs-pon/sites/${siteId}/olts/${oltName}?GetDetails=true`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
