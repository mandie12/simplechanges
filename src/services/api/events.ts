import {
  EventsResponse,
  POSTCommentPayloadType,
  PostResponseType,
} from "@/utils/types";
import { cache } from "react";
import { axiosGet, axiosPost } from "../api";

export const fetchEvents = cache(
  async (
    selectedSite: string | undefined,
    resultPerPage: number,
    destination: string | null,
    page_token: string | null,
    startIndex: number | null,
    filters: string,
    sort: string
  ): Promise<EventsResponse> => {
    const endpoint = `coss/eventmanager/v1/xgs-pon/Events?site_name=${selectedSite}&page_size=${resultPerPage}&max_results=${resultPerPage}${
      destination ? `&destination=${destination}` : ""
    }${page_token ? `&page_token=${page_token}` : ""}${
      startIndex !== null ? `&start_index=${startIndex}` : ""
    }${filters?.length ? filters : ""}${sort?.length ? sort : ""}`;

    const response = await axiosGet<EventsResponse>(endpoint).catch(
      (error) => error
    );
    return {
      ...(response.hasOwnProperty("data") && response.data),
      ...(response.status !== 200 && response?.response?.data),
      statusCode: response?.status,
    };
  }
);

export const fetchEventComments = cache(
  async (
    siteId: string,
    elementName: string,
    elementType: string,
    pageSize: number,
    startIndex: number | null
  ): Promise<EventsResponse> => {
    const endpoint = `coss/eventmanager/v1/xgs-pon/Events?site_name=${siteId}&element_type=${elementType}&element_name=${elementName}&page_size=${pageSize}&max_results=${pageSize}&start_index=${startIndex}&event_type=Comment`;

    const response = await axiosGet<EventsResponse>(endpoint).catch(
      (error) => error
    );
    return {
      ...(response.hasOwnProperty("data") && response.data),
      ...(response.status !== 200 && response?.response?.data),
      statusCode: response?.status,
    };
  }
);

export const postComment = cache(
  async (
    elementType: string,
    elementName: string,
    comment: string
  ): Promise<PostResponseType> => {
    const endpoint = `xgs-pon/ElementComment`;

    const payloadData = {
      elementType: elementType,
      elementName: elementName,
      userId: "testUser", //TODO update when we have user details
      userName: "Test User", //TODO update when we have user details
      comment: comment,
    };

    const response = await axiosPost<PostResponseType, POSTCommentPayloadType>(
      endpoint,
      payloadData
    ).catch((error) => error);
    return {
      ...(response.status !== 200 && response?.response?.data),
      statusCode: response.status,
    };
  }
);

export const fetchPagesOfDataStatus = cache(
  async (
    siteId: string,
    elementName: string,
    elementType: string,
    pageSize: number,
    startIndex: number | null
  ): Promise<EventsResponse> => {
    const endpoint = `coss/eventmanager/v1/xgs-pon/Events?site_name=${siteId}&element_type=${elementType}&element_name=${elementName}&page_size=${pageSize}&max_results=${pageSize}&start_index=${startIndex}`;

    const response = await axiosGet<EventsResponse>(endpoint).catch(
      (error) => error
    );
    return {
      ...(response.hasOwnProperty("data") && response.data),
      ...(response.status !== 200 && response?.response?.data),
      statusCode: response?.status,
    };
  }
);
