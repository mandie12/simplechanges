"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/DataTableColumnHeader";
import moment from "moment";
import { EventManagerNetworkAlarm } from "@/utils/types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import AlarmStatus from "./AlarmStatus";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchHierarchyDataWithoutOlt } from "@/services/api/hierarchyData";
import { useEffect, useState } from "react";
import { toast } from "@/hooks/use-toast";
import { toastDurationConstant } from "@/utils/toastConstant";
import { ELEMENT_TYPES } from "@/utils/constants";

export const useAlarmsColumn = () => {
  const router = useRouter();
  const [elementName, setElementName] = useState<string>("");
  const [elementType, setElementType] = useState<string>("");
  const [siteName, setSiteName] = useState<string>("");
  const [siteId, setSiteId] = useState<string>("");

  const {
    refetch: refetchLiteHierarchyData,
    data: hierarchyData,
    isLoading: isHierarchyDataLoading,
    isError: isHierarchyDataError,
    error: hierarchyDataError,
  } = useQuery({
    queryKey: ["liteOltHierarchyAlarmsTable", elementName, elementType],
    queryFn: () => fetchHierarchyDataWithoutOlt(elementName, elementType),
    enabled: false,
  });

  const handleNavigate = (elementType: string, elementName: string) => {
    router.push(`/?elementType=${elementType}&elementName=${elementName}`);
  };

  const handleNavigateNetworkView = (
    type: string,
    name: string,
    siteName: string,
    siteId: string
  ) => {
    setElementName(name);
    setElementType(type);
    setSiteName(siteName);
    setSiteId(siteId);
  };

  useEffect(() => {
    if (!elementName || !elementType) return;
    refetchLiteHierarchyData();
  }, [elementName, elementType, refetchLiteHierarchyData]);

  useEffect(() => {
    if (!isHierarchyDataLoading) {
      if (hierarchyData) {
        let oltName = hierarchyData?.data?.olt_name;
        // if element_type is OLT Cabinet
        if(elementType === ELEMENT_TYPES.OLT_CABINET){
          oltName = hierarchyData?.data?.element_name
        }

        if (oltName && siteName && siteId) {
          router.push(
            `/olts/${oltName}?siteName=${siteName}&siteId=${siteId}&nodeType=${elementType}&nodeName=${elementName}`
          );
        }
      } else if (isHierarchyDataError) {
        toast({
          title: "Error",
          description: `${hierarchyDataError.message}`,
          duration: toastDurationConstant,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hierarchyData,
    isHierarchyDataLoading,
    isHierarchyDataError,
    hierarchyDataError,
    elementType,
    elementName,
    router,
  ]);

  const columns: ColumnDef<EventManagerNetworkAlarm>[] = [
    {
      accessorKey: "impactedDevices",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Devices Impacted"
          className="min-w-32"
        />
      ),
      cell: ({ row }) => {
        const apiData: number = row.getValue("impactedDevices");
        const formattedData = apiData.toString();
        return <>{formattedData}</>;
      },
      meta: true, //Using this attribute to know which column needs the custom sort
      enableSorting: false, // disabling native sorting
    },
    {
      accessorKey: "hubsite",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Site" />
      ),
      meta: true, //Using this attribute to know which column needs the custom sort
      enableSorting: false, // disabling native sorting
    },
    {
      accessorKey: "objectClass",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Element type"
          className="min-w-32"
        />
      ),
      meta: true, //Using this attribute to know which column needs the custom sort
      enableSorting: false, // disabling native sorting
    },
    {
      accessorKey: "objectInstance",
      header: ({ column }) => (
        <DataTableColumnHeader
          className="min-w-40"
          column={column}
          title="Element name"
        />
      ),
      meta: true, //Using this attribute to know which column needs the custom sort
      enableSorting: false, // disabling native sorting
    },
    {
      accessorKey: "alarmState",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Status" />
      ),
      cell: ({ row }) => {
        const eventData = {
          update_timestamp: moment()
            .utc()
            .format("YYYY-MM-DDTHH:mm:ss.SSS") as string,
          alarmId: row.original.alarmId as string,
          userId: "test user", //TODO: update this with real user id
          correlatedTicketId: row.original.correlatedTicketId as string,
        };

        const existingAlarmState = row.getValue("alarmState") as string;
        return (
          <AlarmStatus eventData={eventData} apiValue={existingAlarmState} />
        );
      },
      enableSorting: false, // disabling native sorting
      meta: true, //Using this attribute to know which column needs the custom sort
    },
    {
      accessorKey: "ticketId",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Ticket " />
      ),
      cell: ({ row }) => {
        const val = row.getValue("ticketId") as string;
        return val?.length ? val : "-";
      },
      meta: true, //Using this attribute to know which column needs the custom sort
      enableSorting: false, // disabling native sorting
    },
    {
      accessorKey: "raisedAt",
      header: ({ column }) => (
        <DataTableColumnHeader
          className="min-w-36"
          column={column}
          title="Ticket raised"
        />
      ),
      cell: ({ row }) => {
        const timeStamp = row.getValue("raisedAt");
        const formattedDate = timeStamp
          ? moment(timeStamp).format("DD/MM/yyyy HH:mm ")
          : "-";
        return formattedDate;
      },
      meta: true, //Using this attribute to know which column needs the custom sort
      enableSorting: false, // disabling native sorting
    },
    {
      accessorKey: "description",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Ticket short description"
          className="min-w-32"
        />
      ),
      cell: ({ row }) => {
        const apiData: string = row.getValue("description");
        const formattedData =
          apiData?.length > 30 ? `${apiData.substring(0, 20)}...` : apiData;
        return formattedData?.length ? (
          <>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>{formattedData}</TooltipTrigger>
                <TooltipContent>
                  <p>{apiData}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </>
        ) : (
          "-"
        );
      },
      enableSorting: false, // disabling native sorting
      meta: true, //Using this attribute to know which column needs the custom sort
    },
    {
      accessorKey: "priority",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Recommended priority" />
      ),
      meta: true, //Using this attribute to know which column needs the custom sort
      enableSorting: false, // disabling native sorting
    },
    {
      accessorKey: "specificProblem",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Alarm description" />
      ),
      cell: ({ row }) => {
        const apiData: string = row.getValue("specificProblem");
        const formattedData =
          apiData?.length > 30 ? `${apiData.substring(0, 20)}...` : apiData;
        return (
          <div className="min-w-44">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>{formattedData}</TooltipTrigger>
                <TooltipContent>
                  <p>{apiData}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
      enableSorting: false, // disabling native sorting
      meta: true, //Using this attribute to know which column needs the custom sort
    },
    {
      accessorKey: "AnalyseData",
      header: ({}) => (
        <p className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground rounded-md px-3 text-sm -ml-3 h-8  cursor-pointer">
          Analyse Data
        </p>
      ),
      cell: ({ row }) => {
        const elementType: string = row.getValue("objectClass");
        const elementName: string = row.getValue("objectInstance");
        return (
          <Button
            variant={"outline"}
            className="border-primary text-primary"
            onClick={() => handleNavigate(elementType, elementName)}
          >
            Analyse Data
          </Button>
        );
      },
      enableSorting: false, // disabling native sorting
    },
    {
      accessorKey: "NetworkView",
      header: () => (
        <p className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground rounded-md px-3 text-sm -ml-3 h-8  cursor-pointer">
          Network View
        </p>
      ),
      cell: ({ row }) => {
        const type: string = row.getValue("objectClass");
        const name: string = row.getValue("objectInstance");
        const siteName: string = row.getValue("hubsite");
        const siteId: string = row?.original?.site_name;
        return (
          <Button
            variant={"outline"}
            className="border-primary text-primary"
            onClick={() =>
              handleNavigateNetworkView(type, name, siteName, siteId)
            }
          >
            Network View
          </Button>
        );
      },
      enableSorting: false, // disabling native sorting
    },
  ];

  return { columns };
};
