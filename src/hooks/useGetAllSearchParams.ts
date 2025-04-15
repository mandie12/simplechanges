import { useSearchParams } from "next/navigation";

//this custom hook will return all the URL search params as a string
//Eg. : url /pathname?param1=lorem&param2=ipsum&param3=dolor&param4=sit
//returned value : param1=lorem&param2=ipsum&param3=dolor&param4=sit

function useGetAllSearchParams() {
  const searchParams = useSearchParams();
  const params: { [anyProp: string]: string } = {};

  searchParams.forEach((value, key) => {
    params[key] = value;
  });

  const queryString = Object.keys(params)
    .filter(
      (key) =>
        params[key] !== "" && params[key] !== undefined && params[key] !== null
    )
    .map(
      (key: string) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`
    )
    .join("&");

  return queryString;
}

export default useGetAllSearchParams;
