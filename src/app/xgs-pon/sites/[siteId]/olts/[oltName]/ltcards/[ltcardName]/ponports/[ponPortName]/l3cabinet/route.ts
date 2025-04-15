import { L3Cabinet } from "@/mocks/L3Cabinet";
import { IRVIXBALT1PON1 } from "@/mocks/L3Cabinet-IRVI-X-BA.LT1.PON1";
import { IRVIXBALT1PON16 } from "@/mocks/L3Cabinet-IRVI-X-BA.LT1.PON16";
import { IRVIXBALT1PON2 } from "@/mocks/L3Cabinet-IRVI-X-BA.LT1.PON2";
import { IRVIXBALT1PON3 } from "@/mocks/L3Cabinet-IRVI-X-BA.LT1.PON3";
import { IRVIXBALT1PON4 } from "@/mocks/L3Cabinet-IRVI-X-BA.LT1.PON4";
import { IRVIXBALT1PON9 } from "@/mocks/L3Cabinet-IRVI-X-BA.LT1.PON9";

import { IRVIXBALT2PON2 } from "@/mocks/L3Cabinet-IRVI-X-BA.LT2.PON2";
import { IRVIXBALT2PON3 } from "@/mocks/L3Cabinet-IRVI-X-BA.LT2.PON3";

import { type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  console.log("pathname", pathname);
  console.log("pathname", pathname.includes("IRVI-X-BA.LT1.PON1"));
  if (pathname.includes("IRVI-X-BA.LT1.PON16")) {
    console.log("16");
    return Response.json(IRVIXBALT1PON16);
  } else if (pathname.includes("IRVI-X-BA.LT1.PON1")) {
    console.log("1");
    return Response.json(IRVIXBALT1PON1);
  } else if (pathname.includes("IRVI-X-BA.LT1.PON2")) {
    console.log("2");
    return Response.json(IRVIXBALT1PON2);
  } else if (pathname.includes("IRVI-X-BA.LT1.PON3")) {
    console.log("3");
    return Response.json(IRVIXBALT1PON3);
  } else if (pathname.includes("IRVI-X-BA.LT1.PON4")) {
    console.log("4");
    return Response.json(IRVIXBALT1PON4);
  } else if (pathname.includes("IRVI-X-BA.LT1.PON9")) {
    console.log("9");
    return Response.json(IRVIXBALT1PON9);
  } //LT Card 2
  else if (pathname.includes("IRVI-X-BA.LT2.PON2")) {
    console.log("LT2 2");
    return Response.json(IRVIXBALT2PON2);
  } else if (pathname.includes("IRVI-X-BA.LT2.PON3")) {
    console.log("LT2 3");
    return Response.json(IRVIXBALT2PON3);
  } else {
    console.log("random");
    return Response.json(L3Cabinet);
  }
}
