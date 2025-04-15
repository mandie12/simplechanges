"use client";

import { ColumnDef } from "@tanstack/react-table";

import { DataTableColumnHeader } from "@/components/ui/DataTableColumnHeader";
import { PhysicalCapacity } from "@/utils/types";

export const columns: ColumnDef<PhysicalCapacity>[] = [
  {
    accessorKey: "l4_name",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-32"
        column={column}
        title="L4 name"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l4_homes_passed",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L4 homes passed"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l4_port_capacity",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L4 Port capacity"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l4_active_customers",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L4 active customers"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l4_free_ports",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L4 free ports"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l4_port_supply_rate",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L4 Port supply"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l4_port_allocation_rate",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L4 Port allocation"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l4_category",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-32"
        column={column}
        title="L4 category"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l4_severity",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L4 severity"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l3_name",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-32"
        column={column}
        title="L3 name"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l3_dps_capacity",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L3 DPS capacity"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l3_dps_connected",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L3 DPS connected"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l3_free_dp_ports",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L3 free DPS Ports"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l3_dp_port_allocation_rate",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L3 DP Port allocation rate"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l3_severity",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="L3 severiry"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "l3_category",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-32"
        column={column}
        title="L3 category"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "olt_name",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-32"
        column={column}
        title="OLT name"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "olt_pon_port_capacity",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="OLT PON Port capacity"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "olt_pon_port_connected",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="OLT PON Port connected"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "olt_free_pon_ports",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="OLT free PON ports"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "olt_pon_port_allocation_rate",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="OLT PON Port allocation rate"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "olt_severity",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-max"
        column={column}
        title="OLT severity"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "olt_category",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-32"
        column={column}
        title="OLT category"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
  {
    accessorKey: "overall_category",
    header: ({ column }) => (
      <DataTableColumnHeader
        className="min-w-32"
        column={column}
        title="Overall category"
      />
    ),
    meta: true, //Using this attribute to know which column needs the custom sort
    enableSorting: false, // disabling native sorting
  },
];
