import { AlarmSummary } from "@/mocks/AlarmSummary";
import { type NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const startIndex = Number(searchParams.get("start_index")) || 0;
  const pageSize = Number(searchParams.get("page_size")) || 0;

  return Response.json({
    status: "success",
    data: AlarmSummary.data.slice(startIndex, startIndex + pageSize),
    total_records: AlarmSummary.data.length,
  });
}
