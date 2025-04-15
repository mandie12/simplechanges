export const L3CabinetGetDetails = {
  status: "SUCCESS",
  data: {
    parent_name: "IRVI-X-BA.LT1.PON1",
    cabinet_name: "IRVI-X-BA01",
    name: "IRVI-X-BA01-S0201",
    element_type: "L3 Splitter 1",
    has_outage: false,
    has_splitter2: true,
    summary: null,
    details: {
      snapshot_timestamp: "2025-03-07T16:52:00Z",
      element_name: "IRVI-X-BA01-S0201",
      connected_device_status: {
        snapshot_timestamp: "2025-03-07T16:52:00Z",
        element_name: "IRVI-X-BA01-S0201",
        granularity: 180,
        start_time: "2025-03-07T13:52:00Z",
        end_time: "2025-03-07T16:52:00Z",
        status: [
          {
            snapshot_timestamp: "2025-03-07T16:52:00Z",
            total_connected_devices: 0,
            connected_devices_online: 0,
            connected_devices_offline: 0,
          },
        ],
      },
      customer_efforts: {
        snapshot_timestamp: "2025-03-07T16:52:00Z",
        element_name: "IRVI-X-BA01-S0201",
        start_time: "2025-03-05T16:52:00Z",
        end_time: "2025-03-07T16:52:00Z",
        faults: 0,
        trucks: 0,
      },
      traffic_stats: {
        snapshot_timestamp: "2025-03-07T16:52:00Z",
        element_name: "IRVI-X-BA01-S0201",
        start_time: "2025-03-06T16:52:00Z",
        end_time: "2025-03-07T16:52:00Z",
        avg_dl_speed: 50,
        avg_ul_speed: 20,
        udp_pkt_loss: 10,
      },
      customer_tier_of_service: {
        snapshot_timestamp: "2025-01-02T13:21:48.484Z",
        element_id: "string",
        tier_of_service: "100 / 200 mbps",
      },
    },
    l3_splitter_2s: null,
  },
};
