import {
  TopologyElementSummary,
  TopologyElementSummaryAlarms,
  TopologyElementSummaryTickets,
} from "@/utils/types";
import AlarmDetails from "@/components/RightSideBarComponents/AlarmDetails";
import TicketDetails from "@/components/RightSideBarComponents/TicketDetails";

import Badge from "@/components/Badge";
import DevicesOnline from "@/components/RightSideBarComponents/DevicesOnline";
import { Accordion } from "@/components/ui/accordion";

import { SectionLabel } from "@/components/RightSideBarComponents/SectionLabel";
import { CustomerIssues } from "@/components/RightSideBarComponents/CustomerIssues";
import { InternetPerformance } from "@/components/RightSideBarComponents/InternetPerformance";
import { fetchSpecificOLTCardDetails } from "@/services/api/ltCards";
import BellBadge from "@/components/AlarmBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchSpecificLTCardDetails } from "@/services/api/ponPorts";
import { fetchSpecificPONPortDetails } from "@/services/api/l3Cabinet";
import {
  fetchLSpecificL4Splitter,
  fetchSpecificONUDetails,
} from "@/services/api/onuDevices";
import {
  fetchLSpecificL3Splitter1,
  fetchLSpecificL3Splitter2,
} from "@/services/api/l4Cabinet";
import { useQuery } from "@tanstack/react-query";
import { ELEMENT_TYPES } from "@/utils/constants";
import {
  NoDataCardError,
  RetryableCardError,
} from "@/components/ErrorHandling";

//alarmdata.length>0 means you have an alarm on you red bell
//hasParentAlarm  means you have alarm on your parent  pink bell
//hasChildAlarm  means you have alarm on child blue bell
//This is highest point of failure so there should be no case when you have hasParentAlarm and hasChildAlarm true

const renderAlarm = (
  data: TopologyElementSummary,
  className: string,
  size: number
) => {
  if (data.hasOwnProperty("alarms") && data?.alarms?.length > 0) {
    return (
      <BellBadge
        color="red"
        dataTestId="common-node-bell-red"
        className={className}
        size={size}
      />
    );
  } else if (data.has_parent_alarm) {
    return (
      <BellBadge
        color="pink"
        dataTestId="common-node-bell-pink"
        className={className}
        size={size}
      />
    );
  } else if (data.has_child_alarm) {
    return (
      <BellBadge
        color="cyan"
        dataTestId="common-node-bell-blue"
        className={className}
        size={size}
      />
    );
  } else {
    return null;
  }
};

export default function DetailsTabContent({
  siteId,
  elementName,
  elementType,
  elementSummary,
  macID,
  hasOutage,
}: {
  elementName: string;
  elementType: string;
  siteId: string;
  elementSummary: TopologyElementSummary | null;
  macID?: string;
  hasOutage: string;
}) {
  const {
    data: details,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["elementDetails", siteId, elementType, elementName],
    queryFn: () => getDetails(siteId, elementType, elementName),

    staleTime: 3 * 60 * 1000, // revalidate every 3 mins,
  });

  const getDetails = (
    siteId: string,
    elementType: string,
    elementName: string
  ) => {
    if (elementType === "OLT Cabinet") {
      return fetchSpecificOLTCardDetails(siteId, elementName);
    } else if (elementType === "LT Card") {
      return fetchSpecificLTCardDetails(siteId, elementName);
    } else if (elementType === "PON Port") {
      return fetchSpecificPONPortDetails(siteId, elementName);
    } else if (elementType === "L3 Splitter 1") {
      return fetchLSpecificL3Splitter1(siteId, elementName);
    } else if (elementType === "L3 Splitter 2") {
      return fetchLSpecificL3Splitter2(siteId, elementName);
    } else if (elementType === "L4 Splitter 1") {
      return fetchLSpecificL4Splitter(siteId, elementName);
    } else if (elementType === "ONU") {
      return fetchSpecificONUDetails(siteId, elementName);
    }
  };

  if (elementSummary === null) {
    return (
      <div className="mx-0">
        <div className="p-4">
          <div className="flex flex-row justify-between items-center ">
            <div className="space-y-2  ">
              <Skeleton className="h-3 w-[80px] " />
              <Skeleton className="h-3 w-[80px] " />
            </div>
          </div>
        </div>

        <hr className="border-border " />

        <div className="p-4">
          <div className="flex flex-row justify-between items-center ">
            <div className="space-y-2  h-[140px]">
              <Skeleton className="h-3 w-[80px] " />
              <Skeleton className="h-3 w-[80px] " />
            </div>
          </div>
        </div>

        <hr className="border-border " />

        <div className="p-4">
          <div className="flex flex-row justify-between items-center ">
            <div className="space-y-2  h-[140px]">
              <Skeleton className="h-3 w-[80px] " />
              <Skeleton className="h-3 w-[80px] " />
            </div>
          </div>
        </div>
        <hr className="border-border " />
        <div className="p-4">
          <div className="flex flex-row justify-between items-center ">
            <div className="space-y-2  h-[140px]">
              <Skeleton className="h-3 w-[80px] " />
              <Skeleton className="h-3 w-[80px] " />
            </div>
          </div>
        </div>
        <hr className="border-border " />
      </div>
    );
  }

  if (elementSummary !== null) {
    return (
      <div>
        <div className="p-4">
          <div className="flex flex-row justify-between items-center ">
            <div>
              <p className="font-semibold text-card-foreground">
                {elementName}
              </p>
              <p className="text-xs text-muted-foreground`">
                {elementType === ELEMENT_TYPES.ONU
                  ? "Customer equipment"
                  : elementType}
              </p>
              <p>
                {elementType == ELEMENT_TYPES.ONU ? (
                  <Badge nodes={`Mac:${macID}`} mac={true} color="grey" />
                ) : null}
              </p>
            </div>
            <div className="flex flex-row space-x-2 items-center ">
              {elementSummary
                ? renderAlarm(elementSummary, "h-6 w-6", 32)
                : null}

              <Badge
                label={
                  hasOutage.toLowerCase() === "true" ? "Offline" : "Online"
                }
                color={hasOutage.toLowerCase() === "true" ? "red" : "green"}
                className="text-sm rounded-md py-1 px-3"
              />
            </div>
          </div>
        </div>
        <hr className="border-border" />

        <div className="overflow-y-scroll h-[calc(100vh-142px)]">
          {elementSummary && elementSummary.alarms?.length > 0 ? (
            <>
              <SectionLabel label="Alarm Status" hideTopBorder={true} />
              {elementSummary.alarms.map(
                (alarm: TopologyElementSummaryAlarms, index: number) => {
                  return (
                    <div key={index}>
                      <AlarmDetails alarm={alarm}></AlarmDetails>
                    </div>
                  );
                }
              )}
            </>
          ) : null}

          <SectionLabel label="Ticket Status" css="mb-3" />

          <Accordion type="single" collapsible>
            {elementSummary && elementSummary?.tickets?.length
              ? elementSummary?.tickets.map(
                  (ticket: TopologyElementSummaryTickets, index: number) => {
                    return (
                      <div key={index}>
                        <TicketDetails
                          data={ticket}
                          index={index}
                        ></TicketDetails>
                      </div>
                    );
                  }
                )
              : null}
          </Accordion>

          {isLoading ? (
            <div className="mx-0">
              <hr className="border-border " />

              <div className="p-4">
                <div className="flex flex-row justify-between items-center ">
                  <div className="space-y-2  h-[140px]">
                    <Skeleton className="h-3 w-[80px] " />
                    <Skeleton className="h-3 w-[80px] " />
                  </div>
                </div>
              </div>

              <hr className="border-border " />

              <div className="p-4">
                <div className="flex flex-row justify-between items-center ">
                  <div className="space-y-2  h-[140px]">
                    <Skeleton className="h-3 w-[80px] " />
                    <Skeleton className="h-3 w-[80px] " />
                  </div>
                </div>
              </div>
              <hr className="border-border " />
              <div className="p-4">
                <div className="flex flex-row justify-between items-center ">
                  <div className="space-y-2  h-[140px]">
                    <Skeleton className="h-3 w-[80px] " />
                    <Skeleton className="h-3 w-[80px] " />
                  </div>
                </div>
              </div>
              <hr className="border-border " />
            </div>
          ) : details?.statusCode === 404 || !details?.data?.details ? (
            <div className="p-4">
              <div className=" w-full h-[250px] border border-border rounded-lg">
                <div className="my-3 mx-4">
                  <div className="flex items-center justify-center h-[250px]">
                    <NoDataCardError message="No data found." />
                  </div>
                </div>
              </div>
            </div>
          ) : details?.statusCode !== 200 ? (
            <div className="p-4">
              <div className=" w-full h-[250px] border border-border rounded-lg">
                <div className="my-3 mx-4">
                  <div className="flex items-center justify-center h-[250px]">
                    <RetryableCardError onRetry={refetch} />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <DevicesOnline
                details={details}
                elementName={elementName}
                elementType={elementType}
              />

              <SectionLabel label="Customers issues" subLabel="Last 48 hrs" />

              <CustomerIssues details={details} elementType={elementType} />
              <SectionLabel
                label="Internet performance "
                subLabel="Last 3 hrs"
              />

              <InternetPerformance details={details} />
            </>
          )}
        </div>
      </div>
    );
  }
}
