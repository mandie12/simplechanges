import { AlarmElements } from "@/mocks/AlarmElements";

export async function GET() {
  return Response.json(AlarmElements);
}
