import { PhysicalCapacity } from "@/utils/types";
import { cache } from "react";
import { axiosGet } from "../api";

type PhysicalCapacityResponse = {
  status: string;
  data: PhysicalCapacity[];
  page_token: string | null;
  destination: string | null;
  total_records: number;
  statusCode: number;
};

export const fetchPhysicalCapacity = cache(
  async (
    pageSize: number,
    destination: string | null,
    page_token: string | null,
    startIndex: number | null,
    filters: string,
    sort: string
  ): Promise<PhysicalCapacityResponse> => {
    const response = await axiosGet<PhysicalCapacityResponse>(
      `coss/dataexporter/v1/xgs-pon/plan/physical?page_size=${pageSize}&max_results=${pageSize}${
        destination ? `&destination=${destination}` : ""
      }${page_token ? `&page_token=${page_token}` : ""}${
        startIndex !== null ? `&start_index=${startIndex}` : ""
      }${filters?.length ? filters : ""}${sort?.length ? sort : ""}`
    ).catch((error) => error);
    return {
      ...(response.hasOwnProperty("data") && response.data),
      ...(response.status !== 200 && response?.response?.data),
      statusCode: response.status,
    };
  }
);
