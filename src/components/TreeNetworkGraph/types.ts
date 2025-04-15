import { TopologyElementDetails, TopologyElementSummary } from "@/utils/types";
import { Node } from "@xyflow/react";

export type ExpandCollapseNode = Node<{
  expanded: boolean;
  expandable?: boolean;
  id: string;
  siteId: string; // Add siteId property
  siteName: string;
  oltName: string;
  LTCardName: string;
  type: string;
  name: string;
  PONPortName?: string;
  L3Splitter1Name?: string;
  L3Splitter2Name?: string;
  L4CabinetName?: string;
  L4Splitter1Name?: string;
  nodeName?: string;
  nodeType?: string;
  mac?: string;
  hasOutage: boolean;
  summary: TopologyElementSummary;
  // alarms: TopologyElementSummaryAlarms[] ;
  isNodeAlarm?: boolean;
  hasTarget?: boolean;
  hasSource?: boolean;
  nodeOnlineNo?: number;
  nodeOfflineNo?: number;
  customParentId: string;
  onNodeClick: (id: string) => void;
  // activateLoading: (loading: boolean) => void;
  element_type?: string;
  details?: TopologyElementDetails;
  hasParentAlarm?: boolean;
  hasChildAlarm?: boolean;
  cabinetName?: string;
}>;

export type DataNodeType = {
  expanded?: boolean;
  expandable?: boolean | undefined;
  siteId: string;
  siteName: string;
  oltName: string;
  LTCardName?: string;
  type: string;
  name?: string;
  PONPortName?: string | undefined;
  L3Splitter1Name?: string | undefined;
  L3Splitter2Name?: string | undefined;
  L4CabinetName?: string | undefined;
  L4Splitter1Name?: string | undefined;
  nodeName?: string | undefined;
  nodeType?: string | undefined;
  mac?: string | undefined;
  hasOutage?: boolean | undefined;
  summary?: TopologyElementSummary | undefined;
  alarms?: { perceivedSeverity: string; specificProblem: string }[] | undefined;
  isNodeAlarm?: boolean | undefined;
  hasTarget?: boolean | undefined;
  hasSource?: boolean | undefined;
  nodeOnlineNo?: number | undefined;
  nodeOfflineNo?: number | undefined;
  onNodeClick: (id: string) => void;
  // activateLoading: (loading: boolean) => void;
  customParentId: string;
};

export type BasicNodeType = {
  id: string;
  data: DataNodeType[];
  measured:
    | { width: number; height: number }
    | { width: number; height: number };
  position: { x: number; y: number };
  type: string;
  zIndex: number;
};
