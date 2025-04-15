"use client";

import { fetchAllAlarms } from "@/services/api/alarmSummary";
import { Suspense, useState } from "react";
import { DataTable } from "@/components/ui/data-table";
import { useAlarmsColumn } from "./useAlarmsColumn";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTableCustomPagination } from "@/components/ui/DataTableCustomPagination";
import AlarmsFilters from "./AlarmsFilters";
import { fetchSites } from "@/services/api/sitesData";
import { RESULTS_PER_PAGE, SITES_DATA_STALE_TIME } from "@/utils/constants";
import { NoDataCard, RetryableCardError } from "@/components/ErrorHandling";

export default function Alarms() {
  const [startIndex, setStartIndex] = useState(0);
  const [pageDestination, setPageDestination] = useState<string | null>(null);
  const [pageToken] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [, setInputValue] = useState(currentPage);
  const [resultPerPage, setResultPerPage] = useState(RESULTS_PER_PAGE);
  const [filters, setFilters] = useState("");
  const [sort, setSort] = useState("");
  const { columns } = useAlarmsColumn();

  const { data, isLoading, isPlaceholderData, refetch } = useQuery({
    queryKey: [
      "networkAlarms",
      resultPerPage,
      pageDestination,
      pageToken,
      startIndex,
      filters,
      sort,
    ],
    queryFn: () =>
      fetchAllAlarms(
        resultPerPage,
        pageDestination,
        pageToken,
        startIndex,
        filters,
        sort
      ),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
  });

  const { data: sitesData, isLoading: isSitesLoading } = useQuery({
    queryKey: ["sites"],
    queryFn: () => fetchSites(),
    staleTime: SITES_DATA_STALE_TIME,
  });

  return (
    <section className="w-full">
      <Suspense
        fallback={
          <Skeleton className="max-w-[calc(100vw-160px)] w-full h-[50px] m-4" />
        }
      ></Suspense>
      <section className="m-4 border border-border rounded-md">
        <AlarmsFilters
          destination={data?.destination}
          setPageDestination={setPageDestination}
          sitesData={sitesData?.data}
          setFilters={setFilters}
          isSitesLoading={isSitesLoading}
          alarmsStatusCode={data?.statusCode}
          sitesStatusCode={sitesData?.statusCode}
          isLoading={isLoading}
          setCurrentPage={setCurrentPage}
          setStartIndex={setStartIndex}
          setSort={setSort}
        />

        {isLoading ? (
          <>
            <Skeleton className="max-w-[calc(100vw-160px)] w-full h-[50px] m-4" />
            <Skeleton className="max-w-[calc(100vw-160px)] w-full h-[50px] m-4" />
            <Skeleton className="max-w-[calc(100vw-160px)] w-full h-[50px] m-4" />
            <Skeleton className="max-w-[calc(100vw-160px)] w-full h-[50px] m-4" />
            <Skeleton className="max-w-[calc(100vw-160px)] w-full h-[50px] m-4" />
          </>
        ) : data?.statusCode === 404 || (data?.data && !data?.data?.length) ? (
          <div className="mt-6">
            <NoDataCard />
          </div>
        ) : data?.statusCode !== 200 ? (
          <div className="mt-6">
            <RetryableCardError onRetry={refetch} />
          </div>
        ) : (
          <div className="max-w-[calc(100vw-106px)] 2xl:max-w-[calc(100vw-130px)]">
            <DataTable
              columns={columns}
              data={data?.data}
              setSort={setSort}
              sort={sort}
            />
            <DataTableCustomPagination
              pageDestination={data?.destination}
              setPageDestination={setPageDestination}
              isPlaceholderData={isPlaceholderData}
              setStartIndex={setStartIndex}
              startIndex={startIndex}
              maxResults={Math.ceil(data?.total_records / resultPerPage)}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              setInputValue={setInputValue}
              resultPerPage={resultPerPage}
              setResultPerPage={setResultPerPage}
            />
          </div>
        )}
      </section>
    </section>
  );
}
