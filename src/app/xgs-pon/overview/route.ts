import { NetworkOverview } from "@/mocks/NetworkOverview";

export async function GET() {
  return Response.json(NetworkOverview);
}
