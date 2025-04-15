import { MoreVertical } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AlarmElement, TopologyElementSummary } from "@/utils/types";
import { Dispatch, SetStateAction, useState } from "react";
import Badge from "../Badge";
import BellBadge from "@/components/AlarmBadge";
import { useShowRightSidebar } from "@/hooks/useShowRightSidebar";
import { useElementStore } from "@/providers/selected-element-store-provider";
import { Button } from "../ui/button";
import moment from "moment";
import { updateAlarmState } from "@/services/api/updateAlarmState";
import { useQueryClient } from "@tanstack/react-query";
import LoadingSpinner from "../LoadingSpinner";
import { ELEMENT_TYPES } from "@/utils/constants";
import { toast } from "@/hooks/use-toast";
import { toastDurationConstant } from "@/utils/toastConstant";

const renderAlarm = (
  data: TopologyElementSummary,
  className: string,
  size: number
) => {
  if (data.hasOwnProperty("alarms") && data?.alarms?.length > 0) {
    return (
      <>
        <BellBadge
          color="red"
          dataTestId="common-node-bell-red"
          className={className}
          size={size}
        />
      </>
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

export default function NetworkOverviewListCard({
  alarmElement,
  siteName,
  setExpanded,
}: {
  alarmElement: AlarmElement;
  siteName: string;
  setExpanded: Dispatch<SetStateAction<boolean>>;
}) {
  const { setSelectedElement } = useElementStore((state) => state);
  const [currentAlarmState, setCurrentAlarmState] = useState<string>(
    alarmElement?.summary?.alarms?.[0]?.alarmState || ""
  );
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const { handleShowSidebar } = useShowRightSidebar({
    siteId: alarmElement.site_name,
    siteName: siteName,
    elementName: alarmElement.element_name,
    elementType: alarmElement.element_type,
    summary: alarmElement?.summary,
    hasOutage: alarmElement?.has_outage,
    macID:
      alarmElement.element_type == ELEMENT_TYPES.ONU ? alarmElement.mac : "",
    defaultSidebarTab: "comments",
  });
  const handleCommentClick = () => {
    setExpanded(false);
    setSelectedElement(alarmElement);
    handleShowSidebar();
  };

  const cardBorderAndBg = alarmElement.summary?.tickets?.length
    ? "bg-orange-100 border-orange-600"
    : currentAlarmState?.toLowerCase() === "reviewed (no action required)"
    ? "bg-accent border-slate-400"
    : "bg-red-100 border-red-600";

  const isDisabled = (newValue: string) => {
    if (newValue === "Awaiting Action (Soak Period)") {
      return true;
    }
    if (newValue === "Awaiting Action") {
      if (
        currentAlarmState === "Awaiting Action (Soak Period)" ||
        currentAlarmState === "Awaiting Action" ||
        currentAlarmState === "Reviewed (Ticket Raised)"
      ) {
        return true;
      }
      return false;
    }
    if (newValue === "Reviewed (No Action Required)") {
      if (
        currentAlarmState === "Reviewed (No Action Required)" ||
        currentAlarmState === "Reviewed (Ticket Raised)"
      ) {
        return true;
      }
      return false;
    }
    if (newValue === "Under Review") {
      if (
        currentAlarmState === "Under Review" ||
        currentAlarmState === "Reviewed (Ticket Raised)"
      ) {
        return true;
      }
      return false;
    }
    if (newValue === "Reviewed (Ticket Raised)") {
      return true;
    }
  };

  const handleAlarmStateChange = async (newState: string) => {
    setLoading(true);
    const payload = {
      event_type: "ALARM_STATE_CHANGE",
      event_data: {
        update_timestamp: moment()
          .utc()
          .format("YYYY-MM-DDTHH:mm:ss.SSS") as string,
        alarmId: alarmElement?.summary?.alarms?.[0]?.alarmId,
        newAlarmState: newState,
        userId: "test user", //TODO : update this with real user id / name ?
        correlatedTicketId:
          alarmElement?.summary?.alarms?.[0]?.correlatedTicketId,
      },
    };
    const response = await updateAlarmState(payload);
    if (!response?.error?.length) {
      queryClient.invalidateQueries({
        queryKey: ["alarmElements", "bannerData"],
      });
      setCurrentAlarmState(newState);
    } else if (response.statusCode === 400) {
      toast({
        title: "Error",
        description: `${response.message}. Please refresh your browser page.`,
        duration: toastDurationConstant,
      });
    } else {
      toast({
        title: "Error",
        description: `Error updating alarm state.`,
        duration: toastDurationConstant,
      });
    }

    setLoading(false);
  };

  return (
    <>
      <LoadingSpinner isLoading={loading} />
      <section className={`py-2 px-2.5 border mb-2 rounded ${cardBorderAndBg}`}>
        <section className="flex justify-between">
          <section className="">
            <h3 className="text-sm font-semibold text-card-foreground mb-1">
              {alarmElement.element_name}
            </h3>
            <div className="flex">
              <p className="text-xs text-muted-foreground flex items-center">
                {alarmElement.element_type}{" "}
              </p>
              <Badge
                label={alarmElement.has_outage === true ? "Offline" : "Online"}
                color={alarmElement.has_outage === true ? "red" : "green"}
                className="ml-2"
              />
            </div>
          </section>
          <section className="flex">
            {alarmElement.summary
              ? renderAlarm(alarmElement.summary, "h-6 w-6", 24)
              : null}
            {!loading ? (
              <Popover>
                <PopoverTrigger className="flex h-6">
                  <MoreVertical className="cursor-pointer text-foreground" />
                </PopoverTrigger>
                <PopoverContent className="border-border text-xs w-52 py-2 px-0 rounded-md">
                  <Button
                    variant={"ghost"}
                    className="px-3 h-auto text-xs w-full justify-start"
                    disabled={isDisabled("Awaiting Action (Soak Period)")}
                  >
                    Awaiting Action (Soak Period)
                  </Button>
                  <Button
                    variant={"ghost"}
                    className="px-3 h-auto text-xs w-full justify-start"
                    disabled={isDisabled("Awaiting Action")}
                    onClick={() => handleAlarmStateChange("Awaiting Action")}
                  >
                    Awaiting Action
                  </Button>
                  <Button
                    variant={"ghost"}
                    className="px-3 h-auto text-xs w-full justify-start"
                    disabled={isDisabled("Reviewed (No Action Required)")}
                    onClick={() =>
                      handleAlarmStateChange("Reviewed (No Action Required)")
                    }
                  >
                    Reviewed (No Action Required)
                  </Button>
                  <Button
                    variant={"ghost"}
                    className="px-3 h-auto text-xs w-full justify-start"
                    disabled={isDisabled("Under Review")}
                    onClick={() => handleAlarmStateChange("Under Review")}
                  >
                    Under Review
                  </Button>
                  <Button
                    variant={"ghost"}
                    className="px-3 h-auto text-xs w-full justify-start"
                    disabled={isDisabled("Reviewed (Ticket Raised)")}
                  >
                    Reviewed (Ticket Raised)
                  </Button>
                  <Button
                    variant={"ghost"}
                    className="px-3 text-xs border-t border-border w-full text-left pt-2 justify-start"
                    onClick={handleCommentClick}
                  >
                    Comment
                  </Button>
                </PopoverContent>
              </Popover>
            ) : null}
          </section>
        </section>
        <section className="flex items-center mt-1.5">
          <Badge
            nodes={alarmElement.summary.total_connected_devices}
            online={true}
            color="white"
            className="mr-2"
          />

          <Badge
            nodes={alarmElement.summary.connected_devices_offline}
            offline={true}
            color="white"
          />
          {alarmElement?.summary?.tickets?.length &&
          alarmElement?.summary?.tickets?.length > 1 ? (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <p className="ml-2 text-xs bg-white px-1 py-0.5 rounded-md font-medium">
                    Multiple tickets
                  </p>
                </TooltipTrigger>
                <TooltipContent>
                  {alarmElement.summary?.tickets.map((ticket) => (
                    <p className="pb-1 silviu" key={ticket.ticketId}>
                      {ticket.ticketId}
                    </p>
                  ))}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : alarmElement.summary?.tickets?.length === 1 ? (
            <Badge
              nodes={alarmElement.summary.tickets[0].ticketId}
              online={true}
              color="white"
              className="ml-2"
            />
          ) : currentAlarmState.toLowerCase() ===
            "reviewed (no action required)" ? (
            <p className="ml-2 text-xs bg-muted px-1 py-0.5 rounded-md font-medium">
              No action required
            </p>
          ) : null}
        </section>
      </section>
    </>
  );
}
