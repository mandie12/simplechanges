import { EventType } from "@/utils/types";
import moment from "moment";
import UserComment from "./UserComment";

const DateDivider = ({
  label,
  events,
}: {
  label: string;
  events: EventType[] | undefined;
}) => {
  let dividerText =
    events && events.length > 0
      ? moment(events[0].event_timestamp).calendar()
      : label;

  dividerText = dividerText.includes("at")
    ? dividerText.substring(0, dividerText.indexOf("at"))
    : moment(dividerText).format("DD/MM/yyyy");

  return (
    <div className="relative flex py-5 items-center">
      <div className="flex-grow border-t border-border"></div>
      <span
        className="flex-shrink bg-secondary rounded-md min-w-[90px] text-center text-xs font-semibold px-2.5 py-0.5"
        data-testid="divider-with-comments-label"
      >
        {dividerText}
      </span>
      <div className="flex-grow border-t border-border"></div>
    </div>
  );
};

export default function DividerWithComments({
  date,
  events,
}: {
  date: string;
  events: EventType[] | undefined;
}) {
  return (
    <div data-testid="divider-with-comments">
      <DateDivider label={date} events={events} />

      {events &&
        events.map((event: EventType, index: number) => (
          <UserComment event={event} key={`${date}-${index}`}></UserComment>
        ))}
    </div>
  );
}
