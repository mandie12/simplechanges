import { useElementStore } from "@/providers/selected-element-store-provider";
import { TopologyElementSummary } from "@/utils/types";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const useShowRightSidebar = ({
  elementType,
  elementName,
  siteId,
  defaultSidebarTab,
  summary,
  macID,
  hasOutage,
}: {
  elementType?: string | undefined;
  elementName?: string;
  siteId?: string;
  siteName?: string;
  defaultSidebarTab: string;
  summary?: TopologyElementSummary;
  macID?: string;
  hasOutage: boolean;
}) => {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const urlSiteId = searchParams.get("siteId") || "";
  const urlSiteName = searchParams.get("siteName") || "";
  const urlAlarms = searchParams.get("alarms") || "";
  const { setElementSummary, elementSummary } = useElementStore(
    (state) => state
  );

  const handleShowSidebar = () => {
    if (summary && elementSummary !== summary) {
      setElementSummary(summary);
    }

    if (pathName.includes("sites/")) {
      router.replace(
        `${pathName}/?siteId=${urlSiteId}&siteName=${urlSiteName}&alarms=${urlAlarms}&showRightSidebar=${true}&elementType=${elementType}&elementName=${elementName}&macID=${macID}&hasOutage=${hasOutage}&defaultSidebarTab=${defaultSidebarTab}`
      );
    } else if (pathName.includes("olts/")) {
      router.replace(
        `${pathName}/?siteId=${urlSiteId}&siteName=${urlSiteName}&showRightSidebar=${true}&elementType=${elementType}&elementName=${elementName}&macID=${macID}&hasOutage=${hasOutage}&defaultSidebarTab=${defaultSidebarTab}`
      );
    } else {
      router.replace(
        `${pathName}/?siteId=${siteId}&showRightSidebar=${true}&elementType=${elementType}&elementName=${elementName}&macID=${macID}&hasOutage=${hasOutage}&defaultSidebarTab=${defaultSidebarTab}&graphLevel=true` //sites at graph level
      );
    }
  };

  return { handleShowSidebar };
};
