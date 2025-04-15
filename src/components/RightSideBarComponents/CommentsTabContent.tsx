import { Skeleton } from "@/components/ui/skeleton";
import { fetchEventComments } from "@/services/api/events";
import { RESULTS_PER_PAGE } from "@/utils/constants";
import { EventType, EventsResponse } from "@/utils/types";
import { InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import { MessagesSquare } from "lucide-react";
import moment from "moment";
import { JSX, useCallback, useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import NoDataContainer from "../NoDataContainer";
import DividerWithComments from "./DividerWithComments";
import UserCommentTexArea from "./UserCommentTextArea";
import { RetryableCardError } from "@/components/ErrorHandling";

export default function CommentsTabContent({
  elementName,
  elementType,
  siteId,
}: {
  elementName: string;
  elementType: string;
  siteId: string;
}) {
  const { ref, inView } = useInView();
  const [resultPerPage] = useState(RESULTS_PER_PAGE);

  const {
    status,
    data,
    refetch,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ["commentsTab", elementName, elementType],
    queryFn: ({ pageParam }) =>
      fetchEventComments(
        siteId,
        elementName,
        elementType,
        resultPerPage,
        pageParam === 1 ? 0 : (pageParam - 1) * resultPerPage
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const nextPage =
        allPages.length < Math.ceil(lastPage?.total_records / resultPerPage)
          ? allPages.length + 1
          : undefined;

      return nextPage;
    },
    enabled: elementName && elementType && siteId ? true : false,
  });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, hasNextPage]);

  const getOrderedCommentsEvents = useCallback((details: EventType[]) => {
    if (details.length > 0) {
      return Object.groupBy(details, ({ event_timestamp }) =>
        moment(event_timestamp).format("yyyy-mm-DD")
      );
    }
  }, []);

  const content = (data: InfiniteData<EventsResponse, unknown> | undefined) => {
    const arrayComments: JSX.Element[] = [];

    data?.pages.map((page: EventsResponse, pageIndex: number) => {
      if (page.statusCode === 404 || !page.data?.length) {
        return arrayComments.push(
          <NoDataContainer
            key={"NoDataContainer"}
            label="No comments yet"
            icon={<MessagesSquare size={35} />}
          />
        );
      } else if (page.statusCode !== 200) {
        return arrayComments.push(
          <RetryableCardError key={"RetryableCardError"} onRetry={refetch} />
        );
      }

      const result = getOrderedCommentsEvents(page.data) || {};

      for (const [key, value] of Object.entries(result)) {
        arrayComments.push(
          <DividerWithComments
            date={key}
            events={value}
            key={`page-${pageIndex}-comment-${key}`}
          />
        );
      }
    });
    return arrayComments;
  };

  if (status === "error") {
    return <RetryableCardError onRetry={refetch} />;
  }

  return (
    <div>
      {isFetching && !isFetchingNextPage ? (
        <div
          className="flex items-center space-x-4 py-5 mx-8"
          data-testid="components-tab-content-loading"
          id="components-tab-content-loading"
        >
          <div className="flex flex-col ">
            <div className="flex flex-row pb-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2 pl-2 pt-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
            <div className="flex flex-row pb-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2 pl-2 pt-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div
            className="overflow-y-scroll h-[calc(100vh-200px)] pb-4"
            data-testid="components-tab-content"
            id="components-tab-content"
          >
            {/* TODO add skelletons to comments tab */}
            {content(data)}
            {isFetchingNextPage && (
              <div className="flex items-center space-x-4 mx-8">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-[250px]" />
                  <Skeleton className="h-4 w-[200px]" />
                </div>
              </div>
            )}
            <div ref={ref}></div>
          </div>
          <div className="p-4 bg-accent">
            <UserCommentTexArea
              elementName={elementName}
              elementType={elementType}
            />
          </div>
        </>
      )}
    </div>
  );
}
