export const dynamic = "force-dynamic";

import NetworkOverviewSidebar from "@/components/NetworkOverview/NetworkOverviewSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import NetworkOverviewElementDetailsRightSideBar from "@/components/NetworkOverview/NetworkOverviewElementDetailsRightSideBar";

export default async function SitesLayout({
  children, // will be a page or nested layout
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider className="min-h-0" defaultOpen={false}>
      <section className="flex flex-1 relative">
        <section
          className={`shrink-0 border-r border-border shadow-md absolute bg-white z-[49] h-full`}
        >
          <NetworkOverviewSidebar />
        </section>
        <section className="w-full flex flex-col pl-[63px]">
          <section className="w-full h-full">{children}</section>
          <NetworkOverviewElementDetailsRightSideBar />
        </section>
      </section>
    </SidebarProvider>
  );
}
