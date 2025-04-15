"use client";
import { columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { fetchPhysicalCapacity } from "@/services/api/physicalCapacity";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTableCustomPagination } from "@/components/ui/DataTableCustomPagination";
import PhysicalCapacityFilters from "./PhysicalCapacityFilters";
import { RESULTS_PER_PAGE } from "@/utils/constants";
import {
  NoDataCardError,
  RetryableCardError,
} from "@/components/ErrorHandling";

export default function EventLogs() {
  const [pageDestination, setPageDestination] = useState<string | null>(null);
  const [pageToken] = useState(null);
  const [startIndex, setStartIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [, setInputValue] = useState(currentPage);
  const [resultPerPage, setResultPerPage] = useState(RESULTS_PER_PAGE);
  const [filters, setFilters] = useState("");
  const [sort, setSort] = useState("");

  //Caching the api
  const { data, isLoading, isPlaceholderData, refetch } = useQuery({
    queryKey: [
      "physicalCapacity",
      resultPerPage,
      pageDestination,
      pageToken,
      startIndex,
      filters,
      sort,
    ],
    queryFn: () =>
      fetchPhysicalCapacity(
        resultPerPage,
        pageDestination,
        pageToken,
        startIndex,
        filters,
        sort
      ),
    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
  });

  return (
    <section className="w-full">
      <section className="m-4 border border-border rounded-md">
        <PhysicalCapacityFilters
          destination={data?.destination}
          setPageDestination={setPageDestination}
          physicalCapacityStatusCode={data?.statusCode}
          isLoading={isLoading}
          setFilters={setFilters}
          setStartIndex={setStartIndex}
          setCurrentPage={setCurrentPage}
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
        ) : (data && data.statusCode === 404) ||
          (data?.data && !data?.data?.length) ? (
          <div className="mt-6">
            <NoDataCardError message="No data found." />
          </div>
        ) : data?.statusCode !== 200 ? (
          <div className="mt-6">
            <RetryableCardError onRetry={refetch} />
          </div>
        ) : (
          <div className="max-w-[calc(100vw-106px)] 2xl:max-w-[calc(100vw-130px)]">
            <DataTable
              columns={columns}
              data={data.data}
              setSort={setSort}
              sort={sort}
            />
            <div>
              <DataTableCustomPagination
                pageDestination={data?.destination}
                setPageDestination={setPageDestination}
                isPlaceholderData={isPlaceholderData}
                setStartIndex={setStartIndex}
                startIndex={startIndex}
                maxResults={Math.ceil(data.total_records / resultPerPage)}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                setInputValue={setInputValue}
                resultPerPage={resultPerPage}
                setResultPerPage={setResultPerPage}
              />
            </div>
          </div>
        )}
      </section>
    </section>
  );
}
