"use client";
import { TopologyElementSummaryAlarms } from "@/utils/types";
import Select from "react-select";

import React from "react";
import Badge from "../Badge";

interface AlarmState {
  [key: string]: string;
}

//TODO: needs more work
const alarmStateColor: AlarmState = {
  ["Awaiting Action"]: "red",
  ["Under Review"]: "amber",
  ["Reviewed (No Action Required)"]: "white",
  ["Reviewed (Ticket Raised)"]: "",
  ["Clear (Higher Point Of Failure Identified)"]: "",
  ["Clear (Issue Not Applicable After Cool-Off)"]: "",
};

export default function AlarmDetails({
  alarm,
}: {
  alarm: TopologyElementSummaryAlarms;
}) {
  return (
    <div className="px-4 pb-4">
      <div className="border border-border rounded-lg my-3">
        <div className="flex flex-row items-center">
          <p className="p-3 text-sm font-medium text-foreground">
            {`Recommended Priority ${alarm.perceivedSeverity} `}
          </p>
          {alarm.alarmState ? (
            <Badge
              label={alarm.alarmState}
              color={alarmStateColor[alarm.alarmState]}
              className="font-normal py-0 px-2"
              roundedFull={true}
            />
          ) : null}
        </div>

        <>
          <div className="flex flex-col">
            {alarm.specificProblem ? (
              <>
                <hr className="border-sidebar-border" />
                <p className="p-4 text-sm text-foreground">
                  {" "}
                  {alarm.specificProblem}{" "}
                </p>
              </>
            ) : null}
          </div>
        </>
      </div>
      <div className=" flex justify-between w-30 ">
        <Select
          options={[
            { value: "Reboot", label: "Reboot" },
            { value: "Pause", label: "Pause" },
          ]}
          className="text-sm w-30 "
        />

        <Select
          placeholder="Alarm actions"
          options={[
            { value: "Alarm actions", label: "Alarm actions" },
            { value: "Pause", label: "Pause" },
          ]}
          className="text-sm w-30 "
        />
      </div>
    </div>
  );
}
