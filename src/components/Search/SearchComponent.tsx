import { ChevronLast, RefreshCcw, SearchIcon } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import Select from "react-select";
import { useQuery } from "@tanstack/react-query";
import { fetchLiteSites } from "@/services/api/liteSitesData";
import { FilterOption } from "@/utils/types";
import { useState } from "react";
import { fetchLiteSiteOlts } from "@/services/api/liteSiteOlts";
import { fetchLiteOltHierarchyList } from "@/services/api/liteOltHierarchyList";
import { useRouter } from "next/navigation";
import { NoDataCard, RetryableCardError } from "@/components/ErrorHandling";

export default function SearchComponent({
  isPhysicalCapacity = false,
}: {
  isPhysicalCapacity?: boolean;
}) {
  const { setOpen } = useSidebar();
  const router = useRouter();
  const [selectedSite, setSelectedSite] = useState<FilterOption | null>(null);
  const [selectedOlt, setSelectedOlt] = useState<FilterOption | null>(null);
  const [selectedOltElement, setSelectedOltElement] =
    useState<FilterOption | null>(null);
  const {
    data: sitesData,
    isLoading: isSitesLoading,
    refetch,
  } = useQuery({
    queryKey: ["liteSites"],
    queryFn: () => fetchLiteSites(),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
  });

  const { data: oltsData, isLoading: isOltsLoading } = useQuery({
    queryKey: ["liteOlts", selectedSite?.value],
    queryFn: () => fetchLiteSiteOlts(selectedSite?.value),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
    enabled: selectedSite?.value ? true : false,
  });

  const { data: oltElementsData, isLoading: isOltElementsLoading } = useQuery({
    queryKey: ["liteOltElementsList", selectedSite?.value, selectedOlt?.value],
    queryFn: () =>
      fetchLiteOltHierarchyList(selectedSite?.value, selectedOlt?.value),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
    enabled: selectedOlt?.value ? true : false,
  });

  const siteOptions: FilterOption[] = [];
  if (sitesData?.data?.length) {
    sitesData.data.map((site) =>
      siteOptions.push({ value: site.site_name, label: site.hubsite })
    );
  }
  const oltsOptions: FilterOption[] = [];
  if (oltsData?.data?.length) {
    oltsData.data.map((olt) =>
      oltsOptions.push({ value: olt.name, label: olt.name })
    );
  }
  const oltElementsOptions: FilterOption[] = [];
  if (oltElementsData?.data?.lite_child_hierarchy?.length) {
    oltElementsData.data.lite_child_hierarchy.map((element) =>
      oltElementsOptions.push({
        value: element.element_type,
        label: element.element_name,
      })
    );
  }

  const handleSiteChange = (newVal: FilterOption | null) => {
    if (newVal) {
      setSelectedSite(newVal);
    } else {
      setSelectedSite(null);
      setSelectedOlt(null);
      setSelectedOltElement(null);
    }
  };

  const handleOltChange = (newVal: FilterOption | null) => {
    if (newVal) {
      setSelectedOlt(newVal);
    } else {
      setSelectedOlt(null);
      setSelectedOltElement(null);
    }
  };

  const handleSearch = () => {
    if (isPhysicalCapacity) {
      router.push(
        `/plan/olts/${selectedOlt?.label}?siteId=${selectedSite?.value}&siteName=${selectedSite?.label}&nodeName=${selectedOltElement?.label}&nodeType=${selectedOltElement?.value}`
      );
    } else {
      router.push(
        `/olts/${selectedOlt?.label}?siteId=${selectedSite?.value}&siteName=${selectedSite?.label}&nodeName=${selectedOltElement?.label}&nodeType=${selectedOltElement?.value}`
      );
    }
    setOpen(false);
    setSelectedSite(null);
    setSelectedOlt(null);
    setSelectedOltElement(null);
  };

  const handleClear = () => {
    setSelectedSite(null);
    setSelectedOlt(null);
    setSelectedOltElement(null);
  };

  const handleRetry = () => {
    setSelectedSite(null);
    setSelectedOlt(null);
    setSelectedOltElement(null);
    refetch();
  };

  return (
    <div>
      <Button
        className="border border-input rounded-md shadow-sm p-1 min-w-9 min-h-9  text-white"
        onClick={() => setOpen(true)}
        variant={"ghost"}
      >
        <SearchIcon />
      </Button>

      <Sidebar side="right">
        <SidebarHeader className="border-b border-border px-0">
          <Button
            variant={"ghost"}
            onClick={() => setOpen(false)}
            className="pl-3 font-semibold justify-start text-base text-card-foreground hover:bg-transparent [&_svg]:h-6 [&_svg]:w-6 [&_svg]:font-normal"
          >
            <ChevronLast className="text-foreground" size={24} />
            <span className="font-semibold ">Search</span>
          </Button>
        </SidebarHeader>
        <SidebarContent className="px-4 mt-7">
          {(sitesData && sitesData?.statusCode === 404) ||
          !sitesData?.data?.length ? (
            <div className="mt-6">
              <NoDataCard />
            </div>
          ) : (sitesData && sitesData?.statusCode === 500) ||
            (oltsData && oltsData?.statusCode === 500) ||
            (oltElementsData && oltElementsData?.statusCode === 500) ? (
            <div className="mt-6">
              <RetryableCardError onRetry={handleRetry} />
            </div>
          ) : (
            <>
              <div>
                <p className="text-sm font-medium">Site</p>
                <Select
                  options={siteOptions}
                  isLoading={isSitesLoading}
                  isDisabled={isSitesLoading}
                  className="mt-2 border-input text-sm"
                  value={selectedSite}
                  onChange={handleSiteChange}
                  placeholder={"Please select a site"}
                  isClearable={true}
                />
              </div>
              <div className="mt-5">
                <p className="text-sm font-medium">OLT</p>
                <Select
                  options={oltsOptions}
                  isLoading={isSitesLoading || isOltsLoading}
                  isDisabled={
                    isSitesLoading ||
                    isOltsLoading ||
                    !selectedSite?.value?.length
                  }
                  className="mt-2 border-input text-sm"
                  value={selectedOlt}
                  onChange={handleOltChange}
                  placeholder={"Please select an OLT"}
                  isClearable={true}
                />
              </div>
              <div className="mt-5">
                <p className="text-sm font-medium">Element</p>
                <Select
                  options={oltElementsOptions}
                  isLoading={
                    isSitesLoading || isOltsLoading || isOltElementsLoading
                  }
                  isDisabled={
                    isSitesLoading ||
                    isOltsLoading ||
                    isOltElementsLoading ||
                    !selectedSite?.value?.length ||
                    !selectedOlt?.value?.length
                  }
                  className="mt-2 border-input text-sm"
                  value={selectedOltElement}
                  onChange={(newVal) => setSelectedOltElement(newVal)}
                  placeholder={"Please select an element"}
                  isClearable={true}
                />
              </div>
              <div className="flex items-center justify-end text-right mt-5">
                {selectedOlt?.value ? (
                  <Button
                    onClick={handleClear}
                    className="hover:bg-transparent mr-2"
                    variant={"ghost"}
                  >
                    <RefreshCcw />
                    <span>Clear</span>
                  </Button>
                ) : null}
                <Button
                  disabled={selectedOltElement?.value ? false : true}
                  onClick={handleSearch}
                >
                  Search
                </Button>
              </div>
            </>
          )}
        </SidebarContent>
        <SidebarFooter />
      </Sidebar>
    </div>
  );
}
