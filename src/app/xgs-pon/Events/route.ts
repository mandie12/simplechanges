import { twohundred } from "@/mocks/EventsTwoHundredStatus";
import { commentEvents } from "@/mocks/EventComments";
import { type NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const startIndex = Number(searchParams.get("start_index")) || 0;
  const pageSize = Number(searchParams.get("page_size")) || 0;

  const eventType = String(searchParams.get("event_type")) || null;

  if (eventType) {
    return Response.json({
      status: "success",
      data: commentEvents.data.slice(startIndex, startIndex + pageSize),
      total_records: commentEvents.data.length,
    });
  }

  return Response.json({
    status: "success",
    data: twohundred.data.slice(startIndex, startIndex + pageSize),
    total_records: twohundred.data.length,
  });
}
