import { L3Cabinet } from "@/mocks/L3Cabinet";
import { L3CabinetGetDetails } from "@/mocks/L3CabinetGetDetails";
import { type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const getDetails = String(searchParams.get("GetDetails")) || false;

  if (getDetails) {
    return Response.json(L3CabinetGetDetails);
  } else {
    return Response.json(L3Cabinet);
  }
}
