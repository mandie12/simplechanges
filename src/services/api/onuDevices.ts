import { axiosGet } from "../api";
import { ONUDevicesResponse, GetDetailsResponse } from "@/utils/types";

export const fetchONUDevices = async (
  siteId: string | undefined,
  oltName: string | undefined,
  ltCardName: string | undefined,
  ponPortName: string | undefined,
  l3Splitter1Name: string | undefined,
  l3Splitter2Name: string | undefined,
  l4CabinetName: string | undefined,
  l4Splitter1Name: string | undefined
): Promise<ONUDevicesResponse> => {
  const url = `xgs-pon/sites/${siteId}/olts/${oltName}/ltcards/${ltCardName}/ponports/${ponPortName}/l3cabinet/${l3Splitter1Name}/l3splitters2/${l3Splitter2Name}/l4cabinets/${l4CabinetName}/${l4Splitter1Name}/onus?GetDetails=true`;
  const response = await axiosGet<ONUDevicesResponse>(url).catch(
    (error) => error
  );
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchLSpecificL4Splitter = async (
  siteId: string | null,
  l4Splitter1Name: string | null
): Promise<GetDetailsResponse> => {
  const url = `xgs-pon/sites/${siteId}/olts/olt_name/ltcards/ltcard_name/ponports/ponport_name/l3cabinet/l3cabinet_name/l3splitters2/l3splitter2_name/l4cabinets/l4cabinet_name/${l4Splitter1Name}?GetDetails=true`;
  const response = await axiosGet<GetDetailsResponse>(url).catch(
    (error) => error
  );
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchSpecificONUDetails = async (
  siteId: string | null,
  serialNumber: string | null
): Promise<GetDetailsResponse> => {
  const url = `xgs-pon/sites/${siteId}/olts/olt_name/ltcards/ltcard_name/ponports/ponport_name/l3cabinet/l3cabinet_name/l3splitters2/l3splitter2_name/l4cabinets/l4cabinet_name/l4splitter1_name/onus/${serialNumber}?GetDetails=true`;
  const response = await axiosGet<GetDetailsResponse>(url).catch(
    (error) => error
  );
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
