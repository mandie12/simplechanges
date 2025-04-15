import { STATUS_TIMELINE_EVENT_TYPES } from "@/utils/constants";
import { EventType } from "@/utils/types";
import moment from "moment";
import { Circle } from "lucide-react";

export const Status = ({
  statusDetails,
  numberOfStatus,
  index,
  pageIndex,
  maxPages,
}: {
  statusDetails: EventType;
  numberOfStatus: number | undefined;
  index: number;
  pageIndex: number;
  maxPages: number;
}) => {
  const statusTime = `${moment(statusDetails.event_timestamp).format(
    "DD/MM/yyyy HH:mm "
  )} `;

  const renderDateAndTicketType = () => {
    return (
      <>
        <p className="text-xs font-normal text-muted-foreground">
          {statusTime}
        </p>
        <p className="font-medium text-sm text-foreground">
          {statusDetails.user_id.replace(".", " ")}{" "}
          {STATUS_TIMELINE_EVENT_TYPES[
            statusDetails.event_type as keyof typeof STATUS_TIMELINE_EVENT_TYPES
          ]
            ? STATUS_TIMELINE_EVENT_TYPES[
                statusDetails.event_type as keyof typeof STATUS_TIMELINE_EVENT_TYPES
              ]
            : statusDetails.event_type}
        </p>
      </>
    );
  };

  return (
    <div className="flex ">
      <div className="flex flex-col px-5 items-center ">
        <div className="text-chart-4">
          <Circle size={17} />
        </div>

        {pageIndex + 1 === maxPages &&
        numberOfStatus &&
        numberOfStatus - 1 === index ? null : (
          <div className=" grow h-8 bg-border w-[2px] mx-auto rounded-xl flex justify-center items-center my-0.5"></div>
        )}
      </div>
      <div className="flex-col pl-2 w-full">
        {statusDetails.event_type === "Comment" ? (
          <>
            {renderDateAndTicketType()}
            <div className=" rounded-lg p-2 mb-4 border border-border  mt-2 w-full">
              <p className="text-sm text-foreground">
                {statusDetails.event_detail}
              </p>
            </div>
          </>
        ) : (
          renderDateAndTicketType()
        )}
      </div>
    </div>
  );
};
