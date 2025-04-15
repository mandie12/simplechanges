import { HierarchyData } from "@/mocks/HierarchyData";

export async function GET() {
  return Response.json(HierarchyData);
}
