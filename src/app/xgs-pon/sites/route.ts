import { SitesData } from "@/mocks/SitesData";

export async function GET() {
  return Response.json(SitesData);
}
