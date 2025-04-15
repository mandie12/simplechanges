import { useInView } from "react-intersection-observer";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { fetchPagesOfDataStatus } from "@/services/api/events";
import { Status } from "./Status";
import { EventType, EventsResponse } from "@/utils/types";
import { Skeleton } from "@/components/ui/skeleton";
import { RESULTS_PER_PAGE } from "@/utils/constants";
import { useRouter } from "next/navigation";
import { useElementStore } from "@/providers/selected-element-store-provider";
import { SquareSplitHorizontal } from "lucide-react";
import NoDataContainer from "../NoDataContainer";
import { RetryableCardError } from "@/components/ErrorHandling";

export default function StatusTab({
  elementName,
  elementType,
  siteId,
  siteName,
}: {
  elementName: string;
  elementType: string;
  siteId: string;
  siteName: string;
}) {
  const { ref, inView } = useInView();
  const [resultPerPage] = useState(RESULTS_PER_PAGE);
  const router = useRouter();

  const fetchDataStatus = async ({ pageParam }: { pageParam: number }) => {
    let startIndex = 0;
    if (pageParam === 1) {
      startIndex = 0;
    } else {
      startIndex = (pageParam - 1) * resultPerPage;
    }

    return await fetchPagesOfDataStatus(
      siteId,
      elementName,
      elementType,
      resultPerPage,
      startIndex
    );
  };
  const {
    status,
    data,
    refetch,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ["statusTab", elementName],
    queryFn: fetchDataStatus,
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const nextPage =
        allPages.length < Math.ceil(lastPage?.total_records / resultPerPage)
          ? allPages.length + 1
          : undefined;

      return nextPage;
    },
  });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);
  const { setEventLogFilter } = useElementStore((state) => state);

  const handleNavigate = () => {
    setEventLogFilter({
      siteId: siteId,
      elementType: elementType,
      elementName: elementName,
      siteName: siteName,
    });
    router.push(`/event-logs`);
  };

  const content = data?.pages.map((page: EventsResponse, pageIndex: number) => {
    if (page.statusCode === 404 || !page.data.length) {
      return (
        <NoDataContainer
          key={"NoDataContainer"}
          label="No status yet"
          icon={<SquareSplitHorizontal size={35} />}
        />
      );
    } else if (page.statusCode !== 200) {
      return (
        <RetryableCardError key={"RetryableCardError"} onRetry={refetch} />
      );
    }

    return page.data.map((event: EventType, index: number) => {
      return (
        <Status
          key={`status-page${pageIndex}-index${index}`}
          statusDetails={event}
          index={index}
          numberOfStatus={page.data.length}
          pageIndex={pageIndex}
          maxPages={Math.ceil(page?.total_records / resultPerPage)}
        />
      );
    });
  });

  if (status === "error") {
    return <RetryableCardError onRetry={refetch} />;
  }

  return (
    <div className="mx-0">
      <div className="p-4">
        <div className="flex flex-row justify-between items-center ">
          {isFetching && !isFetchingNextPage ? (
            <div className="space-y-2" data-testid="statusTab-loading">
              <Skeleton className="h-3 w-[80px] " />
              <Skeleton className="h-3 w-[80px] " />
            </div>
          ) : (
            <>
              <div>
                <p className="font-semibold text-card-foreground">
                  {" "}
                  {elementName}
                </p>
                <p className="text-xs text-muted-foreground`">{elementType}</p>
              </div>
              <div className="flex flex-row space-x-2 items-center">
                <Button
                  variant="default"
                  size="sm"
                  className="font-normal"
                  onClick={() => handleNavigate()}
                >
                  All history
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
      <hr className="border-border " />
      <div>
        {isFetching && !isFetchingNextPage ? (
          <div className="space-y-2 p-5 ">
            <Skeleton className="h-3 w-[80px] " />
            <Skeleton className="h-3 w-[80px] " />
          </div>
        ) : (
          <div
            className="py-4 pr-4 overflow-y-scroll h-[calc(100vh-142px)]"
            data-testid="components-tab-content"
            id="components-tab-content"
          >
            {content}

            {isFetchingNextPage && (
              <div className="space-y-2 px-5 pt-4">
                <Skeleton className="h-3 w-full " />
                <Skeleton className="h-3 w-full " />
              </div>
            )}

            <div ref={ref}></div>
          </div>
        )}
      </div>
    </div>
  );
}
