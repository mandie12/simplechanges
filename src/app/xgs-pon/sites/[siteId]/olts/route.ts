import { SiteOlts } from "@/mocks/SiteOlts";

export async function GET() {
  return Response.json(SiteOlts);
}
