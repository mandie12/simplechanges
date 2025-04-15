import PlanSideNavigation from "@/components/Navigation/plan/PlanSideNavigation";
import PhysicalCapacityBanner from "@/components/PhysicalCapacity/PhysicalCapacityBanner";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Suspense } from "react";

export default async function PlanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PlanSideNavigation />
      <SidebarProvider className="min-h-0" defaultOpen={false}>
        <section className="w-full">
          <Suspense>
            <PhysicalCapacityBanner />
          </Suspense>
          <section className="w-full h-[calc(100%-128px)]">{children}</section>
        </section>
      </SidebarProvider>
    </>
  );
}
