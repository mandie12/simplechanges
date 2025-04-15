import Axios, { AxiosResponse } from "axios";

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL
  ? process.env.NEXT_PUBLIC_API_BASE_URL
  : typeof window !== "undefined"
  ? window?.location?.origin
  : "";

const axios = Axios.create({
  baseURL: baseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

export const axiosGet = <T>(endpoint: string): Promise<AxiosResponse<T>> => {
  return axios.get<T>(endpoint);
};

export const axiosPost = <T, B>(
  endpoint: string,
  data: B
): Promise<AxiosResponse<T>> => {
  return axios.post<T>(endpoint, data);
};

export const axiosPut = <T, B>(
  endpoint: string,
  data: B
): Promise<AxiosResponse<T>> => {
  return axios.put<T>(endpoint, data);
};

// export const axiosDelete = <T>(endpoint: string): Promise<AxiosResponse<T>> => {
//     return axios.delete<T>(endpoint)
// }
