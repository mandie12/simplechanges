"use client";
import NetworkOverviewListCard from "./NetworkOverviewListCard";
import { AlarmElement, FilterOption } from "@/utils/types";
import { PanelRightOpen, PanelLeftOpen } from "lucide-react";
import Select from "react-select";
import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import _ from "lodash";
import { fetchSites } from "@/services/api/sitesData";
import { fetchAllAlarmElements } from "@/services/api/alarmElements";
import { Skeleton } from "../ui/skeleton";
import { NoDataCard, RetryableCardError } from "@/components/ErrorHandling";
import { SITES_DATA_STALE_TIME } from "@/utils/constants";

export default function NetworkOverviewSidebar() {
  const { data: sitesData, isLoading: isSitesLoading } = useQuery({
    queryKey: ["sitesData"],
    queryFn: () => fetchSites(),
    staleTime: SITES_DATA_STALE_TIME
  });

  const {
    data: alarmElements,
    isLoading: isAlarmElementsLoading,
    refetch: alarmsRefetch,
  } = useQuery({
    queryKey: ["alarmElements"],
    queryFn: () => fetchAllAlarmElements(),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
  });

  const initialChildrenSelectOptions = useCallback(
    () =>
      _.map(alarmElements?.data, (alarmItem) => ({
        value: alarmItem.element_name,
        label: alarmItem.element_name,
      })),
    [alarmElements?.data]
  );

  const [expanded, setExpanded] = useState<boolean>(false);
  const [siteChildrenSelectOptions, setSiteChildrenSelectOptions] = useState<
    FilterOption[] | undefined
  >(initialChildrenSelectOptions);
  const [siteChildrenValue, setSiteChildrenValue] =
    useState<FilterOption | null>(null);
  const [siteChildren, setSiteChildren] = useState<AlarmElement[] | undefined>(
    alarmElements?.data
  );
  const [selectedSite, setSelectedSite] = useState<FilterOption | null>(null);
  const siteOptions: FilterOption[] = [];
  if (sitesData?.data?.length) {
    sitesData?.data.map((site) =>
      siteOptions.push({ value: site.site_name, label: site.hubsite })
    );
  }

  useEffect(() => {
    if (!isAlarmElementsLoading) {
      setSiteChildrenSelectOptions(initialChildrenSelectOptions());
      setSiteChildren(alarmElements?.data);
    }
  }, [
    alarmElements?.data,
    initialChildrenSelectOptions,
    isAlarmElementsLoading,
  ]);

  const handleSiteChange = (newVal: FilterOption | null) => {
    if (newVal) {
      const newSiteChildrenSelectOptions: FilterOption[] = [];
      const newSiteChildren: AlarmElement[] = [];
      alarmElements?.data.map((alarmItem) => {
        if (alarmItem.site_name === newVal?.value) {
          newSiteChildrenSelectOptions.push({
            value: alarmItem.element_name,
            label: alarmItem.element_name,
          });
          newSiteChildren.push(alarmItem);
        }
      });
      setSelectedSite(newVal);
      setSiteChildrenSelectOptions(newSiteChildrenSelectOptions);
      setSiteChildrenValue(null);
      setSiteChildren(newSiteChildren);
    } else {
      setSelectedSite(null);
      setSiteChildren(alarmElements?.data);
      setSiteChildrenSelectOptions(initialChildrenSelectOptions);
      setSiteChildrenValue(null);
    }
  };

  const handleSiteChildrenChange = (newVal: FilterOption | null) => {
    if (newVal) {
      const newSiteChildren: AlarmElement[] = [];
      alarmElements?.data.map((alarmItem) => {
        if (alarmItem.element_name === newVal?.value) {
          newSiteChildren.push(alarmItem);
        }
      });
      setSiteChildrenValue(newVal);
      setSiteChildren(newSiteChildren);
    } else {
      setSiteChildrenValue(null);
      if (selectedSite) {
        const newSiteChildrenSelectOptions: FilterOption[] = [];
        const newSiteChildren: AlarmElement[] = [];
        alarmElements?.data.map((alarmItem) => {
          if (alarmItem.site_name === selectedSite?.value) {
            newSiteChildrenSelectOptions.push({
              value: alarmItem.element_name,
              label: alarmItem.element_name,
            });
            newSiteChildren.push(alarmItem);
          }
        });
        setSiteChildrenSelectOptions(newSiteChildrenSelectOptions);
        setSiteChildren(newSiteChildren);
      } else {
        setSiteChildren(alarmElements?.data);
      }
    }
  };

  const getSiteName = (siteId: string) => {
    const filter = sitesData?.data.filter((site) => site.site_name === siteId);
    return filter?.[0]?.hubsite || "";
  };

  return (
    <>
      {/* left sidebar*/}
      <aside
        className={`transition-all duration-300 h-full overflow-x-hidden ${
          expanded ? "sidebarOpened w-82" : "w-[62px]"
        }`}
      >
        {!expanded ? (
          <button
            className="h-[32px] w-[32px] flex justify-center items-center m-4"
            onClick={() => setExpanded(true)}
          >
            <PanelLeftOpen className="w-6 text-foreground" />
          </button>
        ) : null}
        {expanded ? (
          <>
            <section className="flex flex-col border-b border-border p-4 w-80">
              <section className="flex flex-1 mb-3">
                <Select
                  options={siteChildrenSelectOptions}
                  placeholder="Search elements"
                  className="w-full mr-2 text-sm border-border text-muted-foreground"
                  value={siteChildrenValue}
                  onChange={handleSiteChildrenChange}
                  isClearable={true}
                  isLoading={isAlarmElementsLoading}
                  isDisabled={
                    isAlarmElementsLoading ||
                    (alarmElements && alarmElements?.statusCode !== 200) ||
                    (sitesData && sitesData?.statusCode !== 200)
                  }
                />
                <button
                  className="max-w-[38px] w-full flex justify-center items-center"
                  onClick={() => setExpanded(false)}
                  data-testid="close-sidebar"
                >
                  <PanelRightOpen className="w-6 text-foreground" />
                </button>
              </section>

              <Select
                options={siteOptions}
                value={selectedSite}
                onChange={handleSiteChange}
                placeholder="Filter by site"
                className="text-sm border-border text-muted-foreground"
                isClearable={true}
                isLoading={isSitesLoading}
                isDisabled={
                  isSitesLoading || (sitesData && sitesData?.statusCode !== 200)
                }
              />
            </section>
            <section className="p-4 overflow-y-auto max-h-[calc(100vh-202px] w-80">
              {isSitesLoading || isAlarmElementsLoading ? (
                <>
                  <Skeleton className="h-[88px] mb-2" />
                  <Skeleton className="h-[88px] mb-2" />
                  <Skeleton className="h-[88px] mb-2" />
                  <Skeleton className="h-[88px] mb-2" />
                  <Skeleton className="h-[88px] mb-2" />
                </>
              ) : alarmElements?.statusCode === 404 ||
                !alarmElements?.data?.length ||
                sitesData?.statusCode === 404 ||
                !sitesData?.data?.length ||
                !siteChildren?.length ? (
                <NoDataCard message="No data" />
              ) : (alarmElements && alarmElements?.statusCode !== 200) ||
                (sitesData && sitesData?.statusCode !== 200) ? (
                <RetryableCardError onRetry={alarmsRefetch} />
              ) : (
                siteChildren?.map((alarmElement, i) => (
                  <NetworkOverviewListCard
                    key={`${alarmElement.element_name}-${i}`}
                    siteName={getSiteName(alarmElement.site_name)}
                    alarmElement={alarmElement}
                    setExpanded={setExpanded}
                  />
                ))
              )}
            </section>
          </>
        ) : null}
      </aside>
    </>
  );
}
