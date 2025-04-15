import { LTCards } from "@/mocks/LTCards";

export async function GET() {
  return Response.json(LTCards);
}
