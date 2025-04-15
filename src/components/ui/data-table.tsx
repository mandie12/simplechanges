"use client";

import * as React from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Input } from "@/components/ui/input";

import { DataTableViewOptions } from "@/components/ui/DataTableViewOptions";
import { ChevronsUpDown, ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PopoverContent, Popover, PopoverTrigger } from "./popover";
interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  showHideColumns?: boolean;
  showFilters?: boolean;
  setSort: React.Dispatch<React.SetStateAction<string>>;
  sort: string;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  showHideColumns = false,
  showFilters = false,
  setSort,
  sort,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});

  const [rowSelection, setRowSelection] = React.useState({});

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  const renderFilters = table.getHeaderGroups().map((headerGroup) => (
    <TableRow key={headerGroup.id}>
      {headerGroup.headers.map((header) => {
        return (
          <TableHead key={header.id}>
            <Input
              placeholder="Filter"
              value={
                (table.getColumn(header.id)?.getFilterValue() as string) ?? ""
              }
              onChange={(event) =>
                table.getColumn(header.id)?.setFilterValue(event.target.value)
              }
              className="max-w-sm"
            />
          </TableHead>
        );
      })}
    </TableRow>
  ));

  return (
    <div>
      {showHideColumns ? <DataTableViewOptions table={table} /> : null}

      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow className="bg-accent max-w-sm" key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead className="px-4" key={header.id}>
                    <div className="flex items-center">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                      {header?.column?.columnDef?.meta ? (
                        <Popover>
                          <PopoverTrigger className="ml-2">
                            {sort.includes(header.id) ? (
                              sort.includes("ASC") ? (
                                <ArrowUp className="cursor-pointer h-4 w-4" />
                              ) : (
                                <ArrowDown className="cursor-pointer h-4 w-4" />
                              )
                            ) : (
                              <ChevronsUpDown className="cursor-pointer h-4 w-4" />
                            )}
                          </PopoverTrigger>
                          <PopoverContent className="border-border text-xs rounded-md flex flex-col p-1 max-w-24">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="flex items-center text-xs h-auto w-auto justify-start px-2 py-1.5"
                              onClick={() =>
                                setSort(
                                  `&sort_by=ASC&sort_attribute=${header.id}`
                                )
                              }
                            >
                              <ArrowUp className="h-4 w-4" /> ASC
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="flex items-center text-xs h-auto w-auto justify-start px-2 py-1.5"
                              onClick={() =>
                                setSort(
                                  `&sort_by=DESC&sort_attribute=${header.id}`
                                )
                              }
                            >
                              <ArrowDown className="h-4 w-4" /> DESC
                            </Button>
                          </PopoverContent>
                        </Popover>
                      ) : null}
                    </div>
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
          {showFilters ? renderFilters : null}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell className="py-1 px-4" key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
