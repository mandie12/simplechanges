import { PonPorts } from "@/mocks/PONPorts";
import { PonPorts2 } from "@/mocks/PONPorts2";
import { PonPorts3 } from "@/mocks/PONPorts3";
import { type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  console.log("pathname", pathname);
  if (pathname.includes("IRVI-X-BA.LT1")) {
    return Response.json(PonPorts);
  } else if (pathname.includes("IRVI-X-BA.LT2")) {
    return Response.json(PonPorts2);
  } else if (pathname.includes("IRVI-X-BA.LT3")) {
    return Response.json(PonPorts3);
  } else {
    return Response.json(PonPorts);
  }
}
