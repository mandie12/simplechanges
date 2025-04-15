import { Node } from "@xyflow/react";
import { JSX } from "react";

export type NavLink = {
  label: string;
  path: string;
  icon: JSX.Element;
  activeURL: string[];
};

export type HeaderNavLink = {
  label: string;
  path: string;
  activeURL: string[];
  isDisabled?: boolean;
};

export type BannerData = {
  snapshot_timestamp: string;
  sites: number | null;
  olts: number;
  olts_active: number;
  customers_active: number;
  alarms_active: number;
  alarms_under_review: number;
  alarms_verified: number;
  alarms_no_action_required: number;
  tickets: number;
  daily_traffic: number;
};

export type TopologyElementSummaryTickets = {
  ticketId: string;
  raisedAt: string;
  closedAt: string;
  description: string;
  priority: string;
};

export type TopologyElementSummaryAlarms = {
  alarmId: string;
  perceivedSeverity: string;
  alarmState: string;
  objectClass: string;
  objectInstance: string;
  probableCause: string;
  alarmType: string;
  specificProblem: string;
  impactedDevices: number;
  correlatedTicketId: string;
};

export type TopologyElementSummary = {
  snapshot_timestamp: string;
  element_name: string;
  total_connected_devices: number;
  connected_devices_offline: number;
  total_home_passed: number;
  supported_home_passed: number;
  has_parent_alarm: boolean;
  has_child_alarm: boolean;
  tickets: TopologyElementSummaryTickets[];
  alarms: TopologyElementSummaryAlarms[];
};

export type SiteData = {
  site_id: number;
  site_name: string;
  hubsite: string;
  element_type: string;
  latitude: number;
  longitude: number;
  summary: TopologyElementSummary;
};

export type PhysicalCapacitySiteData = {
  site_id: number;
  site_name: string;
  hubsite: string;
  element_type: string;
  latitude: number;
  longitude: number;
  count_red_capacity_issues: number;
  count_amber_capacity_issues: number;
  olts: null;
};

export type LiteSiteData = {
  site_id: number;
  site_name: string;
  hubsite: string;
};

export type LiteSiteOlts = {
  site_name: string;
  name: string;
  lite_lt_cards: null;
  lite_child_hierarchy: null;
};

export type LiteOltHierarchyListData = {
  site_name: string;
  name: string;
  lite_lt_cards: string;
  lite_child_hierarchy: LiteOltChildHierarchy[];
};

export type LiteOltChildHierarchy = {
  element_name: string;
  element_type: string;
};

export type LiteOltHierarchyData = {
  site_name: string | null;
  name: string;
  lite_lt_cards?: Array<LiteOltHierarchyData>;
  lite_lt_pon_ports?: Array<LiteOltHierarchyData>;
  lite_l3_cabinet?: LiteOltHierarchyData;
  lite_l3_splitter_1?: LiteOltHierarchyData;
  lite_l3_splitter_2s?: Array<LiteOltHierarchyData>;
  lite_l4_cabinets?: Array<LiteOltHierarchyData>;
  lite_l4_splitter_1s?: Array<LiteOltHierarchyData>;
  lite_onus?: Array<LiteOltHierarchyData>;
  [key: string]:
    | string
    | number
    | null
    | LiteOltHierarchyData
    | LiteOltHierarchyData[]
    | undefined;
};

export type LiteOltONUHierarchyData = {
  hub_onu_serial_number: string;
  parent_name: string;
  mac: string;
};

export type SiteMarkers = {
  geometry: {
    coordinates: number[];
  };
  properties: {
    id: string;
    siteName: string;
    alarms: number;
    customersAffected: number;
  };
};

export type AlarmElement = {
  site_name: string;
  bng_name: string;
  olt_name: string;
  olt_lt_card_name: string;
  olt_pon_port_name: string;
  l3_cabinet_name: string;
  l3_splitter_1_name: string;
  l3_splitter_2_name: string;
  l4_cabinet_name: string;
  l4_splitter_name: string;
  element_name: string;
  element_type: string;
  mac?: string;
  has_outage: boolean;
  summary: TopologyElementSummary;
};

export type StatusTimeline = {
  snapshot_timestamp: string;
  userId: string;
  fault_ticket: string;
  timeline_event_type: string;
  detail: string;
};

export type StatusTimelines = {
  snapshot_datetime: string;
  element_id: string;
  element_name: string;
  start_time: string;
  end_time: string;
  status_timelines: StatusTimeline[];
};

export type Status = {
  snapshot_datetime: string;
  total_connected_devices: number;
  connected_devices_online: number;
  connected_devices_offline: number;
};

export type ConnectedDeviceStatus = {
  snapshot_datetime: string;
  element_id: string;
  granularity: number;
  start_time: string;
  end_time: string;
  status: Status[];
};

export type CustomerEfforts = {
  snapshot_timestamp: string;
  element_id: string;
  start_time: string;
  end_time: string;
  faults: number;
  trucks: number;
};

export type TrafficStat = {
  snapshot_timestamp: string;
  element_id: string;
  element_name: string;
  start_time: string;
  end_time: string;
  avg_dl_speed: number;
  avg_ul_speed: number;
  udp_pkt_loss: number;
};

export type TierOfService = {
  snapshot_timestamp: string;
  element_id: string;
  tier_of_service: string;
};

export type Comment = {
  creation_time: string;
  user_id: string;
  user_name: string;
  element_id: string;
  element_name: string;
  comment: string;
};

export type Comments = {
  snapshot_timestamp: string;
  element_id: string;
  element_name: string;
  start_time: string;
  end_time: string;
  comments: Comment[];
};

export type TopologyElementDetails = {
  snapshot_timestamp: string;
  element_id: string;
  element_name: string;
  comments: Comments;
  status_timelines: StatusTimelines;
  connected_device_status: ConnectedDeviceStatus;
  customer_efforts: CustomerEfforts;
  traffic_stats: TrafficStat;
  customer_tier_of_service: TierOfService;
};

export type GenericTopology = {
  parent_name?: string;
  cabinet_name?: string;
  name: string;
  element_type: string;
  has_outage?: boolean;
  summary: TopologyElementSummary;
  details?: TopologyElementDetails;
};

export type LTCards = GenericTopology & {
  lt_pon_ports?: GenericTopology[];
};

export type OLTSite = {
  status: string;
  data: GenericTopology & {
    lt_cards: LTCards[];
  };
};

export type L3Cabinet = GenericTopology & {
  status: string;
  l3_splitter_1: L3Splitter1;
};

export type L3Splitter1 = GenericTopology & {
  has_splitter2: boolean;
  l3_splitter_2s: L3Splitter2[];
};

export type L3Splitter2 = GenericTopology;

export type L4Cabinet = GenericTopology & {
  status: string;
  l4_splitter_1s: L4Splitters1[];
};

export type L4Splitters1 = GenericTopology;

export type ONUDevices = GenericTopology & {
  id: string;
  mac: string;
};

export type FilterOption = {
  value: string;
  label: string;
};

export type EventManagerNetworkAlarm = {
  alarmId: string;
  perceivedSeverity: string;
  alarmState: string;
  objectClass: string;
  objectInstance: string;
  probableCause: string;
  alarmType: string;
  specificProblem: string;
  impactedDevices: number;
  correlatedTicketId: string;
  ticketId: string;
  raisedAt: string;
  closedAt: string;
  description: string;
  priority: string;
  site_id: string;
  site_name: string;
  hubsite: string;
};

export type EventsResponse = {
  status: string;
  data: EventType[];
  total_records: number;
  page_token: string;
  destination: string;
  export_urls: string | null;
  statusCode: number;
};

export type EventType = {
  event_timestamp: string;
  element_type: string;
  element_name: string;
  event_type: string;
  event_detail: string;
  ticket_id: string | null;
  user_id: string;
  user_name?: string; //waitiing on backend for this remove ? then
};

export type EventLogFilterType = {
  siteId: string;
  siteName: string;
  elementType: string;
  elementName: string;
};

export type PostResponseType = {
  status: number;
  error: string;
  message: string;
  details: string;
  statusCode: number;
};

export type PutResponseType = {
  status: number;
  error: string | null;
  message: string | null;
  details: string | null;
  statusCode: number;
};

export type CommentType = {
  elementType: string;
  elementName: string;
  comment: string;
};

export type POSTCommentPayloadType = {
  elementType: string;
  elementName: string;
  userId: string;
  userName: string;
  comment: string;
};

export type AlarmType = {
  alarmId: string;
  perceivedSeverity: string;
  alarmState: string;
  objectClass: string;
  objectInstance: string;
  probableCause: string;
  alarmType: string;
  specificProblem: string;
};

export type LTCardsResponse = {
  data: {
    lt_cards: Array<{
      name: string;
      element_type: string;
      has_outage: boolean;
      summary: TopologyElementSummary;
      details: TopologyElementDetails;
    }>;
  };
  status: string;
  statusCode: number;
};

export type PhysicalGraphOLTDataType = {
  id: string;
  hasSource?: boolean;
  hasTarget?: boolean;
  handleNavigateToOLTS?: () => () => void;
  handleExpandCollapse?: () => () => void;
  handleShowCommentsTab?: boolean;
  nodeName: string;
  nodeType: string;
  isExpanded?: boolean;
  onNodeClick?: (event: React.MouseEvent, node: CustomNode) => void;
  position: { x: number; y: number };
  totalPorts?: number;
  connectedPorts?: number;
  homesPassed?: number;
  capacityUsed?: number;
  hasChildIssue?: boolean;
  hasParentIssue?: boolean;
  severity?: string;
  capacityIssueCategory: string;
};

export type DataType = {
  id: string;
  hasOutage: boolean;
  hasSource?: boolean;
  hasTarget?: boolean;
  isAlarm?: boolean;
  handleNavigateToOLTS?: () => () => void;
  handleExpandCollapse?: () => () => void;
  handleShowCommentsTab?: boolean;
  nodeName: string;
  nodeType: string;
  element_type: string;
  isNodeAlarm: string;
  alarms: AlarmType[];
  hasParentAlarm?: boolean;
  hasChildAlarm?: boolean;
  nodeOnlineNo?: number;
  nodeOfflineNo?: number;
  mac?: string;
  isExpanded?: boolean;
  onNodeClick?: (event: React.MouseEvent, node: CustomNode) => void;
  position: { x: number; y: number };
  summary?: TopologyElementSummary;
  details?: TopologyElementDetails;
};

export interface PhysicalCapacityCustomNode extends Node {
  id: string;
  position: { x: number; y: number };
  parentNode?: string;
  data: {
    nodeName: string;
    nodeType?: string;

    element_type?: string;
    hasTarget?: boolean;
    hasSource?: boolean;
    onRetry?: () => void;
    totalPorts?: number;
    connectedPorts?: number;
    homesPassed?: number;
    capacityUsed?: number;
    hasChildIssue?: boolean;
    capacityIssueCategory?: string;
    severity?: string;
    l3Severity?: string;
    isExpanded?: boolean;
  };
}

export interface CustomNode extends Node {
  parentNode?: string;
  data: {
    nodeName: string;
    cabinetName?: string;
    nodeType?: string;
    isExpanded?: boolean;
    element_type?: string;
    nodeOnlineNo?: number;
    nodeOfflineNo?: number;
    hasTarget?: boolean;
    hasSource?: boolean;
    alarms?: AlarmType[];
    summary?: TopologyElementSummary;
    details?: TopologyElementDetails;
    onRetry?: () => void;
    message?: string;
  };
}

export type ContainerNode = {
  id: string;
  type: string;
  position: { x: number; y: number };
  style?: { zIndex: number };
  parentNode?: string;
  data: {
    nodeName: string;
    nodeType: string;
    element_type: string;
    hasParentAlarm?: boolean;
    hasChildAlarm?: boolean;
    nodeOnlineNo?: number;
    nodeOfflineNo?: number;
    hasTarget: boolean;
    hasSource: boolean;
    alarms: AlarmType[];
  };
};

export type PhysicalNetworkOverviewType = GenericChart & {
  data: PhysicalNetworkDataPoints[];
};

export type OpticalStatisticsType = GenericChart & {
  data: OpticalStatisticsDataPoints[];
};

export type LossServiceStatisticsType = GenericChart & {
  data: LossServiceStatisticsDataPoints[];
};

export type L3CabinetResponse = {
  status: boolean;
  data: L3Cabinet;
  statusCode: number;
};

export type L4CabinetResponse = {
  status: boolean;
  data: L4Cabinet[];
  statusCode: number;
};

export type OpticalStatisticsDataPoints = {
  snapshot_timestamp: string;
  rx_optical_signal_level_dbm: number;
  tx_optical_signal_level_dbm: number;
  optics_module_temperature_c: number;
  laser_bias_current_ua: number;
  optics_module_voltage_v: number;
  onus: number;
};

export type PhysicalNetworkDataPoints = {
  snapshot_timestamp: string;
  physical_end_ports: number;
  physical_home_passed: number;
  active_customers: number;
};

export type OpticalStatisticsResponse = {
  status: string;
  data: OpticalStatisticsType;
  statusCode: number;
};

export type LossServiceStatisticsDataPoints = {
  snapshot_timestamp: string;
  hub_count: number;
  operational_state_dying_gasp_flag: number;
  operational_state_inactive_flag: number;
  operational_state_signal_flag: number;
};

export type PhysicalNetworkOverviewResponse = {
  status: string;
  data: PhysicalNetworkOverviewType;
  statusCode: number;
};

export type LossServiceStatisticsResponse = {
  status: string;
  data: LossServiceStatisticsType;
  statusCode: number;
};

export type GenericChart = {
  element_name: string;
  start_time: string;
  end_time: string;
  reporting_interval: number;
};

export type TrafficSummaryDataPoints = {
  snapshot_timestamp: string;
  us_usage: number;
  ds_usage: number;
  total_usage: number;
};

export type ElementSpeedTestSummaryDataPoints = {
  snapshot_timestamp: string;
  count_range_1: number;
  count_range_2: number;
  count_range_3: number;
  count_range_4: number;
};

export type TrafficSummary = GenericChart & {
  data: TrafficSummaryDataPoints[];
};

export type TrafficSummaryResponse = {
  status: string;
  data: TrafficSummary;
  statusCode: number;
};

export type ElementSpeedTestSummary = GenericChart & {
  data: ElementSpeedTestSummaryDataPoints[];
};

export type ElementSpeedTestSummaryResponse = {
  status: string;
  data: ElementSpeedTestSummary;
  statusCode: number;
};

export type ONUDevicesResponse = {
  status: boolean;
  data: ONUDevices[];
  statusCode: number;
};

export type LTPonPortsResponse = {
  status: boolean;
  data: GenericTopology[];
  statusCode: number;
};

export type GetDetailsResponse = {
  status: string;
  data: GenericTopology & {
    lt_cards?: string[];
  };
  statusCode: number;
};

export type PhysicalCapacity = {
  l4_name: string;
  l4_homes_passed: number;
  l4_port_capacity: number;
  l4_active_customers: number;
  l4_free_ports: number;
  l4_port_supply_rate: number;
  l4_port_allocation_rate: number;
  l4_severity: string;
  l4_category: string;
  l3_name: string;
  l3_dps_capacity: number;
  l3_dps_connected: number;
  l3_free_dp_ports: number;
  l3_dp_port_allocation_rate: number;
  l3_severity: string;
  l3_category: string;
  olt_name: string;
  olt_pon_port_capacity: number;
  olt_pon_port_connected: number;
  olt_free_pon_ports: number;
  olt_pon_port_allocation_rate: number;
  olt_severity: string;
  olt_category: string;
  overall_category: string;
};

export type PhysicalCapacityOLTResponse = {
  status: boolean;
  data: PhysicalCapacityOLTSite;
};

export type PhysicalCapacityOLTSite = GenericTopology & {
  count_red_capacity_issues: number;
  count_amber_capacity_issues: number;
  l3_cabinets: PhysicalCapacityL3Cabinet[];
  olts: Array<{
    name: string;
    element_type: string;
    has_child_capacity_issue: boolean;
    capacity_used: number;
    total_ports: number;
    connected_ports: number;
    home_passed: number;
    olt_severity: string;
  }>;
};

export type PhysicalCapacityOLTDataResponse = {
  status: boolean;
  data: PhysicalCapacityOLTData;
  statusCode: number;
};

export type PhysicalCapacityOLTData = GenericTopology & {
  has_child_capacity_issue: false;
  capacity_used: number;
  total_ports: number;
  connected_ports: number;
  home_passed: number;
  olt_severity: string;
  capacity_issue_category: string;
  l3_cabinets: PhysicalCapacityL3Cabinet[];
};

export type PhysicalCapacityL3Cabinet = {
  name: string;
  element_type: string;
  has_parent_capacity_issue: boolean;
  has_child_capacity_issue: boolean;
  capacity_used: number;
  total_ports: number;
  connected_ports: number;
  home_passed: number;
  capacity_issue_category: string;
  l3_severity: string;
  l4_cabinets: PhysicalCapacityL4Cabinet[];
};

export type PhysicalCapacityL4Cabinet = {
  name: string;
  element_type: string;
  has_parent_capacity_issue: boolean;
  has_child_capacity_issue: boolean;
  capacity_used: number;
  total_ports: number;
  connected_ports: number;
  home_passed: number;
  capacity_issue_category: string;
  l4_severity: string;
};

export type OutageSummary = GenericChart & {
  data: OutageSummaryDataPoints[];
};

export type OutageSummaryResponse = {
  status: string;
  data: OutageSummary;
  statusCode: number;
};

export type OutageSummaryDataPoints = {
  snapshot_timestamp: string;
  customer_online_no_issue: number;
  customer_offline_single_issue: number;
  customer_offline_Correlated_No_Ticket: number;
  customer_offline_Correlated_With_Ticket: number;
};

export type ElementDeviceStatusResponse = {
  status: string;
  data: ConnectedDeviceStatus;
  statusCode: number;
};

// export type L3SplitterNode = {
//   data: {
//     L3Splitter1Name: string;
//     L3Splitter2Name: string;
//     alarm?: AlarmType[];
//     customParentId: string;
//     details?: TopologyElementDetails;
//     expandable?: boolean;
//     expanded?: boolean;
//     hasChildAlarm: boolean;
//     hasOutage: boolean;
//     hasParentAlarm: boolean;
//     hasSource: boolean;
//     hasTarget: boolean;
//     isNodeAlarm: boolean;
//     isExpanded?: boolean;
//     element_type?: string;
//     name: string;
//     nodeName: string;
//     nodeOfflineNo: number;
//     nodeOnlineNo: number;
//     nodeType: string;
//     onNodeClick: () => void;
//     summary?: TopologyElementSummary;
//     onRetry?: () => void;
//     message?: string;
//   };
//   position: { x: number; y: number };
//   id: string;
//   type: string;
//   zIndex: number;
// };

export type BasicNode = {
  id: string;
  data: Record<string, unknown>;
  measured?: { width: number; height: number };
  position: { x: number; y: number };
  type: string;
  zIndex: number;
};
