import AssureSideNavigation from "@/components/Navigation/assure/AssureSideNavigation";

export default async function AssureLayout({
  children, // will be a page or nested layout
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AssureSideNavigation />
      {children}
    </>
  );
}
