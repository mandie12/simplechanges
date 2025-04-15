"use client";

import { useSidebar } from "@/components/ui/sidebar";
import { ChevronLast } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Dispatch, SetStateAction, useEffect } from "react";
export default function CustomSidebarTrigger({
  setTabValue,
  setExpandedMenu,
}: {
  setTabValue: Dispatch<SetStateAction<string | undefined>>;
  setExpandedMenu: Dispatch<SetStateAction<boolean>>;
}) {
  const { open, setOpen } = useSidebar();

  useEffect(() => {
    setExpandedMenu(open);
  }, [open]);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const siteName = searchParams.get("siteName");
  const siteId = searchParams.get("siteId");
  const alarms = searchParams.get("alarms");
  const graphLevel = searchParams.get("graphLevel");
  const handleClose = () => {
    setOpen(false);
    setExpandedMenu(false);
    setTabValue(undefined);

    if (graphLevel) {
      router.replace(`${pathname}`);
    } else if (alarms) {
      router.replace(
        `${pathname}?siteName=${siteName}&siteId=${siteId}&alarms=${alarms}`
      );
    } else if (siteName && siteId) {
      router.replace(`${pathname}?siteName=${siteName}&siteId=${siteId}`);
    }
  };
  return (
    <button onClick={handleClose} className="pr-2">
      <ChevronLast />
    </button>
  );
}
