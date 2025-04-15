import { TopologyElementSummaryTickets } from "@/utils/types";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import React from "react";
import Badge from "../Badge";

export default function TicketDetails({
  data,
  index,
}: {
  data: TopologyElementSummaryTickets;
  index: number;
}) {
  return (
    <div className="my-3 mx-4">
      <div className="border border-border rounded-lg my-2 ">
        <AccordionItem value={`item-${index}`} className="border-none">
          <AccordionTrigger className="mx-1 px-3 my-auto font-bold hover:no-underline">
            <div className="flex flex-row justify-center items-center text-sm font-medium">
              <p className="mr-2 font-medium">{`Ticket# ${data.ticketId} `}</p>
              {data.closedAt ? (
                <Badge
                  label="Closed"
                  color="green"
                  className="font-medium text-xs px-2"
                  roundedFull={true}
                />
              ) : (
                <Badge
                  label="Open"
                  color="blue"
                  className="font-medium text-xs px-2"
                  roundedFull={true}
                />
              )}
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-0">
            <>
              {data.description ? (
                <>
                  <hr className="border-border" />
                  <div className="p-4">
                    <p> {data.description} </p>
                  </div>
                </>
              ) : null}
            </>
          </AccordionContent>
        </AccordionItem>
      </div>
    </div>
  );
}
