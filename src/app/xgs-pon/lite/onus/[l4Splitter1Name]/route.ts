import { HierarchyONUData } from "@/mocks/HierarchyONUData";

export async function GET() {
  return Response.json(HierarchyONUData);
}
