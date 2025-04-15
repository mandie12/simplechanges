import { EventType } from "@/utils/types";

import React from "react";
import moment from "moment";

export default function CommentTextArea({ event }: { event: EventType }) {
  const getUserNameFirstLetters = (username: string | undefined) => {
    const nameInitals: Array<string> = [];
    if (username === undefined) return;
    username.split(" ", 2).map((name) => nameInitals.push(name.charAt(0)));
    return nameInitals;
  };

  return (
    <div className="mx-4 flex mb-4" data-testid="user-comment">
      <div className={`px-4 order-first`}>
        <div className="bg-accent w-12 h-12 relative rounded-full">
          <div className="absolute inset-0 flex justify-center items-center">
            <p className="font-bold">
              {event?.user_name
                ? getUserNameFirstLetters(event.user_name)?.map(
                    (initals) => initals
                  )
                : null}
            </p>
          </div>
        </div>
      </div>
      <div className="flex-col">
        <div className={`flex items-center`}>
          <p className="pr-2 text-foreground text-sm text-medium">
            {event?.user_name ? event.user_name : null}
          </p>
          <div className="bg-muted-foreground w-1 h-1 rounded-full my-auto"></div>
          <p className="px-2 text-muted-foreground text-xs">
            {moment(event.event_timestamp).format("DD/MM/yyyy HH:mm")}
          </p>
        </div>

        <div className="w-96 border border-border rounded-lg my-2">
          <p className="p-2 text-sm">{event.event_detail}</p>
        </div>
      </div>
    </div>
  );
}
