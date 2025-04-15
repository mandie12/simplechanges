import { axiosGet } from "../api";

type ExportResponse = {
  status: string;
  data: string[];
  export_urls?: string[];
  statusCode: number;
};

export const fetchNetworkTopologyDownloadLink =
  async (): Promise<ExportResponse> => {
    const response = await axiosGet<ExportResponse>(
      "coss/dataexporter/v1/xgs-pon/data-export"
    ).catch((error) => error);
    return {
      ...(response.hasOwnProperty("data") && response.data),
      ...(response.status !== 200 && response?.response?.data),
      statusCode: response.status,
    };
  };

export const fetchPhysicalCapacityDownloadLink = async (
  destination: string | null | undefined
): Promise<ExportResponse> => {
  const response = await axiosGet<ExportResponse>(
    `coss/dataexporter/v1/xgs-pon/plan/physical?export=true&${destination ? `destination=${destination}` : ""}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchNetworkAlarmsDownloadLink = async (
  destination: string | null | undefined
): Promise<ExportResponse> => {
  const response = await axiosGet<ExportResponse>(
    `coss/eventmanager/v1/xgs-pon/AlarmSummary?export=true&${destination ? `destination=${destination}` : ""}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchEventLogsDownloadLink = async (
  destination: string | null | undefined
): Promise<ExportResponse> => {
  const response = await axiosGet<ExportResponse>(
    `coss/eventmanager/v1/xgs-pon/Events?export=true&${destination ? `destination=${destination}` : ""}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
