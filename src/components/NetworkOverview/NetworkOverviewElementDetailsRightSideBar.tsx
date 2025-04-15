"use client";

import { useElementStore } from "@/providers/selected-element-store-provider";

import { useSearchParams } from "next/navigation";

import { useEffect, useState } from "react";

export default function NetworkOverviewElementDetailsRightSideBar() {
  const { elementSummary, setElementSummary } = useElementStore(
    (state) => state
  );

  const [tabValue, setTabValue] = useState<string | undefined>(undefined);
  const [expandedMenu, setExpandedMenu] = useState<boolean>(false);

  const searchParams = useSearchParams();

  const defaultSidebarTab = searchParams.get("defaultSidebarTab");

  if (expandedMenu === true && defaultSidebarTab && tabValue === undefined) {
    setTabValue(defaultSidebarTab);
  }

  // Cleanup logic here on unmount
  useEffect(() => {
    return () => {
      setElementSummary(null);
    };
  }, []);

  return <></>;
}
