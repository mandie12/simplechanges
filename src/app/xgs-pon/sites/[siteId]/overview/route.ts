import { SiteOnlyNetworkOverview } from "@/mocks/SiteOnlyNetworkOverview";

export async function GET() {
  return Response.json(SiteOnlyNetworkOverview);
}
