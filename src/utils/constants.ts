import { FilterOption } from "@/utils/types";

export const ELEMENT_DETAILS_TABS = {
  details: "Details",
  comments: "Comments",
  status_timeline: "Status timeline",
};

export const DASHBOARD_TABS = {
  NETWORK_SUMMARY: "Network summary",
  DEVICE_DIAGNOSIC_TRENDING: "Device diagnostic trending",
  KPI: "KPI",
};

export const STATUS_TIMELINE_EVENT_TYPES = {
  ALARM_CREATED: "Alarm Created",
  ALARM_UPDATED_UNDER_REVIEW: "Alarm Updated Under Review",
  ALARM_UPDATED_REVIEWED_TICKET_RAISED: "Alarm Updated Reviewed Ticket Raised",
  ALARM_UPDATED_REVIEWED_NO_ACTION_REQUIRED:
    "Alarm Updated Reviewed No Action Required",
  ALARM_UPDATED_CLEARED_HIGHER_POINT_OF_FAILURE_IDENTIFIED:
    "Alarm Updated Cleared Higher Point Of Failure Identified",
  ALARM_UPDATED_CLEARED_POST_COOL_OFF_PERIOD:
    "Alarm_updated_cleared_post_cool_off_period",
  TICKET_CREATED: "Ticket Created",
  TICKET_CLOSED: " Ticket Closed",
  USER_COMMENT: "commented",
  COMMAND_EXECUTED: "Command Executed",
};

export const MAX_RESULTS = 4;
export const PAGE_SIZE = 100;
export const RESULTS_PER_PAGE = 25;

export const elementTypeOptions: FilterOption[] = [
  { value: "OLT Cabinet", label: "OLT Cabinet" },
  { value: "LT Card", label: "LT Card" },
  { value: "PON Port", label: "PON Port" },
  { value: "L3 Splitter 1", label: "L3 Splitter 1" },
  { value: "L3 Splitter 2", label: "L3 Splitter 2" },
  { value: "L4 Splitter 1", label: "L4 Splitter 1" },
  { value: "ONU", label: "ONU" },
];

export const eventNameOptions: FilterOption[] = [
  { value: "Alarm", label: "Alarm" },
  { value: "Command", label: "Command" },
  { value: "Comment", label: "Comment" },
  { value: "Ticket", label: "Ticket" },
];

export const ELEMENT_TYPES = {
  OLT_CABINET: "OLT Cabinet",
  LT_CARD: "LT Card",
  PON_PORT: "PON Port",
  L3_CABINET: "L3 Cabinet",
  L3_SPLITTER_1: "L3 Splitter 1",
  L3_SPLITTER_2: "L3 Splitter 2",
  L4_CABINET: "L4 Cabinet",
  L4_SPLITTER_1: "L4 Splitter 1",
  ONU: "ONU",
};

export const SITES_DATA_STALE_TIME = 60 * 60 * 1000  // revalidate every 60 mins