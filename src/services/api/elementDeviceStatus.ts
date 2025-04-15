import { ElementDeviceStatusResponse } from "@/utils/types";
import { cache } from "react";
import { axiosGet } from "../api";

export const fetchElementDeviceStatus = cache(
  async (
    filters: string,
    startDateTime?: string,
    endDateTime?: string,
    elementName?: string,
    elementType?: string
  ): Promise<ElementDeviceStatusResponse> => {
    const response =
      filters !== ""
        ? await axiosGet<ElementDeviceStatusResponse>(
            `xgs-pon/ElementDeviceStatus${filters}` //Used for the Device Diagnostic Trending Chart page
          ).catch((error) => error)
        : await axiosGet<ElementDeviceStatusResponse>( //Used for the right side bar
            `xgs-pon/ElementDeviceStatus?start_datetime_utc=${startDateTime}&end_datetime_utc=${endDateTime}&element_type=${elementType}&element_name=${elementName}`
          ).catch((error) => error);
    return {
      ...(response.hasOwnProperty("data") && response.data),
      ...(response.status !== 200 && response?.response?.data),
      statusCode: response.status,
    };
  }
);
