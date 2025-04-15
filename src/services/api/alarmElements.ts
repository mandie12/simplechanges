import { AlarmElement } from "@/utils/types";
import { cache } from "react";
import { axiosGet } from "../api";

type AlarmElementsResponse = {
  status: string;
  data: AlarmElement[];
  statusCode: number;
};

export const fetchAllAlarmElements = cache(
  async (): Promise<AlarmElementsResponse> => {
    const response = await axiosGet<AlarmElementsResponse>(
      "xgs-pon?has_alarm=true"
    ).catch((error) => error);
    return {
      ...(response.hasOwnProperty("data") && response.data),
      ...(response.status !== 200 && response?.response?.data),
      statusCode: response.status,
    };
  }
);
