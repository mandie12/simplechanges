import { ELEMENT_TYPES } from "@/utils/constants";
import {
  L3CabinetResponse,
  L4CabinetResponse,
  LTPonPortsResponse,
  ONUDevicesResponse,
} from "@/utils/types";
import { id } from "date-fns/locale";
import { Edge } from "reactflow";
import { DataNodeType, ExpandCollapseNode } from "./types";

export const validatePonPortData = (
  ponPortsData: LTPonPortsResponse | undefined,
  data: DataNodeType,
  addNodes: (payload: ExpandCollapseNode[] | ExpandCollapseNode) => void,

  addEdges: (payload: Edge | Edge[]) => void,
  id: string,
  positionAbsoluteX: number,
  positionAbsoluteY: number
) => {
  console.log("ponPortsData", ponPortsData);
  if (
    ponPortsData?.statusCode === 404 ||
    (ponPortsData?.data && !ponPortsData?.data?.length)
  ) {
    console.log("no data ");
  } else if (ponPortsData?.statusCode !== 200) {
    console.log("no data and need refresh ");
  } else {
    ponPortsData.data.map((ponport) => {
      addNodes({
        id: ponport.name,
        position: {
          x: positionAbsoluteX,
          y: positionAbsoluteY,
        },
        zIndex: 10,
        data: {
          id: ponport.name,
          type: "ponport",
          name: `${id}-ponport-${ponport.name}`,
          siteId: data.siteId,
          siteName: data.siteName,
          oltName: data.oltName,
          LTCardName: `${ponport.parent_name}`,
          PONPortName: `${ponport.name}`,
          customParentId: data.oltName,
          expanded: false,
          onNodeClick: (id: string) => data.onNodeClick(id),
          // activateLoading: data.activateLoading,

          nodeName: ponport.name,
          nodeType: ponport.element_type,
          hasOutage: ponport.has_outage ?? false,
          element_type: ELEMENT_TYPES.PON_PORT,
          isNodeAlarm: ponport?.summary?.alarms?.length ? true : false,
          nodeOnlineNo: ponport.summary.total_connected_devices,
          nodeOfflineNo: ponport.summary.connected_devices_offline,
          hasTarget: true,
          hasSource: true,
          summary: ponport.summary,
          details: ponport.details,
          // alarms: ponport.summary.alarms ? [ponport.summary.alarms[0]] : [],
          hasParentAlarm: ponport.summary.has_parent_alarm,
          hasChildAlarm: ponport.summary.has_child_alarm,
        },
      });
      addEdges({
        id: `${id}->${ponport.name}`,
        source: id,
        target: ponport.name,
      });
    });
  }
  console.log("i get here");
};

export const validateL3CabinetData = (
  l3CabinetData: L3CabinetResponse | undefined,
  addNodes: (payload: ExpandCollapseNode[] | ExpandCollapseNode) => void,

  addEdges: (payload: Edge | Edge[]) => void,
  id: string,
  positionAbsoluteX: number,
  positionAbsoluteY: number,
  addCabinet: (cabinetName: string, cabinetType: string) => void,
  data: DataNodeType
) => {
  console.log("l3CabinetData", l3CabinetData);
  if (
    l3CabinetData?.statusCode === 404 ||
    (l3CabinetData?.data && !l3CabinetData?.data?.element_type)
  ) {
    console.log("no data ");
    console.log(
      "hello,",
      l3CabinetData?.data && !l3CabinetData?.data?.l3_splitter_1
    );
  } else if (l3CabinetData?.statusCode !== 200) {
    console.log("no data and need refresh ");
  } else {
    addNodes({
      id: l3CabinetData.data.l3_splitter_1.name,
      position: {
        x: positionAbsoluteX,
        y: positionAbsoluteY,
      },
      zIndex: 10,
      data: {
        id: l3CabinetData.data.l3_splitter_1.name,
        type:
          l3CabinetData.data.l3_splitter_1.l3_splitter_2s?.length > 0
            ? "l3splitter1"
            : "l3splitter2", //"l3Splitter2" if no l3splitter2 set type to be l3splitter2 to skip adding l3splitter2
        name: `${id}-l3splitter1-${l3CabinetData.data.l3_splitter_1.name}`,
        siteId: data.siteId,
        siteName: data.siteName,
        oltName: data.oltName,
        LTCardName: `${data.LTCardName}`,
        PONPortName: `${data.PONPortName}`,
        L3Splitter1Name: `${l3CabinetData.data.l3_splitter_1.name}`,
        customParentId: l3CabinetData.data.l3_splitter_1.cabinet_name ?? "",
        expanded: false,
        onNodeClick: (id: string) => data.onNodeClick(id),

        //
        nodeName: l3CabinetData.data.l3_splitter_1.name,
        nodeType: l3CabinetData.data.element_type,
        hasOutage: l3CabinetData.data.has_outage ?? false,

        element_type: ELEMENT_TYPES.L3_SPLITTER_1,
        isNodeAlarm: l3CabinetData.data.l3_splitter_1?.summary?.alarms?.length
          ? true
          : false,
        nodeOnlineNo:
          l3CabinetData.data.l3_splitter_1.summary.total_connected_devices,
        nodeOfflineNo:
          l3CabinetData.data.l3_splitter_1.summary.connected_devices_offline,
        hasTarget: true,
        hasSource: l3CabinetData.data.l3_splitter_1?.has_splitter2,
        summary: l3CabinetData.data.l3_splitter_1.summary,
        details: l3CabinetData.data.l3_splitter_1.details,
        // alarms: l3CabinetData.data.l3_splitter_1.summary.alarms
        //   ? l3CabinetData.data.l3_splitter_1.summary.alarms[0]
        //   : [],
        hasParentAlarm:
          l3CabinetData.data.l3_splitter_1.summary.has_parent_alarm,
        hasChildAlarm: l3CabinetData.data.l3_splitter_1.summary.has_child_alarm,
        // isExpanded:
        //  actualNode?.data.nodeName === l3CabinetData.data.l3Splitter1.name ? true : false,
      },
    });

    // const newNodeId = `${l3CabinetData.data.l3_splitter_1.name}`;

    addEdges({
      id: `${id}->${l3CabinetData.data.l3_splitter_1.name}`,
      source: id,
      target: l3CabinetData.data.l3_splitter_1.name,
    });

    if (l3CabinetData.data.l3_splitter_1.cabinet_name) {
      addCabinet(
        l3CabinetData.data.l3_splitter_1.cabinet_name,
        "l3SplitterGroupNode"
      );
    } else {
      console.error("Cabinet name is undefined");
    }
  }
};

export const validateL3Splitter2Data = (
  l3CabinetData: L3CabinetResponse | undefined,
  positionAbsoluteX: number,
  positionAbsoluteY: number,
  addNodes: (payload: ExpandCollapseNode[] | ExpandCollapseNode) => void,
  addEdges: (payload: Edge | Edge[]) => void,
  data: DataNodeType
) => {
  if (
    l3CabinetData &&
    l3CabinetData.data.l3_splitter_1.l3_splitter_2s.length > 0
  ) {
    const listSplitters2Nodes: ExpandCollapseNode[] = [];
    const listSplitters2Edges: Edge[] = [];
    console.log("l3Splitter2.name", l3CabinetData);
    l3CabinetData.data.l3_splitter_1.l3_splitter_2s.map((l3Splitter2) => {
      console.log("l3Splitter2.name", l3Splitter2.name);

      listSplitters2Nodes.push({
        id: l3Splitter2.name,
        position: {
          x: positionAbsoluteX,
          y: positionAbsoluteY,
        },
        zIndex: 10,
        data: {
          id: l3Splitter2.name,
          type: "l3Splitter2",
          name: `${l3Splitter2.name}`,
          siteId: data.siteId,
          siteName: data.siteName,
          oltName: data.oltName,
          LTCardName: `${data.LTCardName}`,
          PONPortName: `${data.PONPortName}`,

          L3Splitter1Name: `${l3CabinetData.data.l3_splitter_1.name}`,
          L3Splitter2Name: `${l3Splitter2.name}`,
          customParentId: l3CabinetData.data.l3_splitter_1.cabinet_name ?? "",
          expanded: false,
          onNodeClick: (id: string) => data.onNodeClick(id),

          nodeName: l3Splitter2.name,
          nodeType: l3Splitter2.element_type,
          hasOutage: l3Splitter2.has_outage ?? false,

          element_type: ELEMENT_TYPES.L3_SPLITTER_2,
          isNodeAlarm: l3Splitter2?.summary?.alarms?.length ? true : false,
          nodeOnlineNo: l3Splitter2.summary.total_connected_devices,
          nodeOfflineNo: l3Splitter2.summary.connected_devices_offline,
          hasTarget: true,
          hasSource: true,
          summary: l3Splitter2.summary,
          details: l3Splitter2.details,
          // alarms: l3Splitter2.summary.alarms
          //   ? l3Splitter2.summary.alarms[0]
          //   : [],
          hasParentAlarm: l3Splitter2.summary.has_parent_alarm,
          hasChildAlarm: l3Splitter2.summary.has_child_alarm,
          // isExpanded:
          //   actualNode?.data.nodeName === l3Splitter2.name ? true : false,
        },
      });

      listSplitters2Edges.push({
        id: `${l3CabinetData.data.l3_splitter_1.name}->${l3Splitter2.name}`,
        source: l3CabinetData.data.l3_splitter_1.name,
        target: `${l3Splitter2.name}`,
      });
    });

    addNodes(listSplitters2Nodes);
    addEdges(listSplitters2Edges);
  }
};

export const validatel4CabinetData = (
  l4CabinetData: L4CabinetResponse | undefined,
  positionAbsoluteX: number,
  positionAbsoluteY: number,
  id: string,
  data: DataNodeType,
  addNodes: (payload: ExpandCollapseNode[] | ExpandCollapseNode) => void,
  addEdges: (payload: Edge | Edge[]) => void,
  addCabinet: (cabinetName: string, cabinetType: string) => void
) => {
  console.log("l4CabinetData", l4CabinetData);

  if (
    l4CabinetData?.statusCode === 404 ||
    (l4CabinetData?.data && !l4CabinetData?.data?.length)
  ) {
    console.log("no data ");
  } else if (l4CabinetData?.statusCode !== 200) {
    console.log("no data and need refresh ");
  } else {
    l4CabinetData.data.map((l4Cabinet) => {
      console.log("l4", l4Cabinet);
      l4Cabinet.l4_splitter_1s.map((l4Splitter) => {
        console.log("name l4 ", l4Splitter.name);
        addNodes({
          id: l4Splitter.name,
          position: {
            x: positionAbsoluteX,
            y: positionAbsoluteY,
          },
          zIndex: 10,
          data: {
            id: l4Splitter.name,
            type: "l4splitter1",
            name: `${id}-${l4Cabinet}-${l4Splitter.name}`,
            siteId: data.siteId,
            siteName: data.siteName,
            oltName: data.oltName,
            LTCardName: `${data.LTCardName}`,
            PONPortName: `${data.PONPortName}`,
            L3Splitter1Name: `${data.L3Splitter1Name}`,
            L3Splitter2Name: `${data.L3Splitter2Name}`,
            L4CabinetName: `${l4Cabinet.name}`,
            L4Splitter1Name: `${l4Splitter.name}`,
            customParentId: l4Splitter.cabinet_name ?? "",
            expanded: false,
            onNodeClick: (id: string) => data.onNodeClick(id),

            //
            nodeName: l4Splitter.name,
            nodeType: l4Splitter.element_type,
            hasOutage: l4Splitter.has_outage ?? false,

            element_type: ELEMENT_TYPES.L4_SPLITTER_1,
            isNodeAlarm: l4Splitter?.summary?.alarms?.length ? true : false,
            cabinetName: l4Splitter.cabinet_name,
            nodeOnlineNo: l4Splitter.summary.total_connected_devices,
            nodeOfflineNo: l4Splitter.summary.connected_devices_offline,
            hasTarget: true,
            hasSource: true,
            summary: l4Splitter.summary,
            details: l4Splitter.details,
            // alarms: l4Splitter.summary.alarms
            //   ? l4Splitter.summary.alarms[0]
            //   : [],
            hasParentAlarm: l4Splitter.summary.has_parent_alarm,
            hasChildAlarm: l4Splitter.summary.has_child_alarm,
            // isExpanded:
            //   actualNode?.data.nodeName === l4Splitter.name
            //     ? true
            //     : false,
          },
        });
        addEdges({
          id: `${id}->${l4Splitter.name}`,
          source: `${data.L3Splitter2Name}`,
          target: `${l4Splitter.name}`,
        });
      }); //close lsplitter4 loop

      addCabinet(l4Cabinet.name, "L4SplitterGroupNode");
    });
  }
};

export const validataONUData = (
  ONUDevicesData: ONUDevicesResponse | undefined,
  data: DataNodeType,
  positionAbsoluteX: number,
  positionAbsoluteY: number,
  addNodes: (payload: ExpandCollapseNode[] | ExpandCollapseNode) => void,
  addEdges: (payload: Edge | Edge[]) => void
) => {
  if (
    ONUDevicesData?.statusCode === 404 ||
    (ONUDevicesData?.data && !ONUDevicesData?.data?.length)
  ) {
    console.log("no data ");
  } else if (ONUDevicesData?.statusCode !== 200) {
    console.log("no data and need refresh ");
  } else {
    console.log("ONUDevicesData", ONUDevicesData);
    ONUDevicesData.data.map((onuDevice) => {
      console.log("onuDevice", onuDevice);

      addNodes({
        id: onuDevice.id,
        position: {
          x: positionAbsoluteX,
          y: positionAbsoluteY,
        },
        zIndex: 10,
        data: {
          id: onuDevice.id,
          type: "onu",
          name: `${onuDevice.id}-onu-${onuDevice.mac}`,
          siteId: data.siteId,
          siteName: data.siteName,
          oltName: data.oltName,
          LTCardName: `${data.LTCardName}`,
          expanded: false,
          expandable: false,
          onNodeClick: (id: string) => data.onNodeClick(id),
          //previous data
          nodeName: onuDevice.id,
          nodeType: onuDevice.element_type,
          hasOutage: onuDevice.has_outage ?? false,

          mac: onuDevice.mac,
          element_type: ELEMENT_TYPES.ONU,
          isNodeAlarm: onuDevice?.summary?.alarms?.length ? true : false,
          nodeOnlineNo: onuDevice.summary.total_connected_devices,
          nodeOfflineNo: onuDevice.summary.connected_devices_offline,
          hasTarget: true,
          hasSource: false,
          summary: onuDevice.summary,
          details: onuDevice.details,
          hasParentAlarm: onuDevice.summary.has_parent_alarm,
          hasChildAlarm: onuDevice.summary.has_child_alarm,
          customParentId: "",
          // alarms: onuDevice.summary.alarms ? onuDevice.summary.alarms[0] : [],
        },
      });

      addEdges({
        id: `${id}->${onuDevice.id}`,
        source: `${data.L4Splitter1Name}`,
        target: `${onuDevice.id}`,
      });
    });
  }
};
