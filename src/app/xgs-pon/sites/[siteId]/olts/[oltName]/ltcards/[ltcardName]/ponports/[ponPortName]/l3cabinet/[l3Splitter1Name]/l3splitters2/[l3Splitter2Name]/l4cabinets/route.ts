import { L4Cabinet } from "@/mocks/L4Cabinet";

export async function GET() {
  return Response.json(L4Cabinet);
}
