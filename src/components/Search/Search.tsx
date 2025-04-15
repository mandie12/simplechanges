import { SidebarProvider } from "@/components/ui/sidebar";
import SearchComponent from "./SearchComponent";

export default function Search({
  isPhysicalCapacity = false,
}: {
  isPhysicalCapacity?: boolean;
}) {
  return (
    <div>
      <SidebarProvider defaultOpen={false} className="min-h-0">
        <SearchComponent isPhysicalCapacity={isPhysicalCapacity} />
      </SidebarProvider>
    </div>
  );
}
