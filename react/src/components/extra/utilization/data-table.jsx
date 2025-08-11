import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowSingle,
} from "@ui/table";

import { DataTablePagination } from "./data-table-pagination";
import { DataTableToolbar } from "./data-table-toolbar";
import moment from "moment";

const CellBgColor = (day, cell, row) => {
  const today = moment().format("dddd").toLowerCase();
  const userIdsWithExemption = [145, 197];

  // Default cell background for missing or empty data
  if (cell === undefined || cell === null || cell === "" || cell === "00:00") {
    return "bg-gray-100/60 border-r";
  }

  if (day === "name") return "border-r";
  // Optional: keep weekend gray
  if (day === "sunday") return "bg-gray-100/60 border-r";

  // For exempted users
  if (userIdsWithExemption.includes(row.original.employee.id)) {
    if (parseInt(cell) >= 7) {
      return "bg-green-200/60 border-r text-gray-800 hover:text-black";
    }
  }

  // Below productive threshold or Absent
  if (parseInt(cell) < 8 || cell === "Absent") {
    return "bg-red-200/60 border-r text-gray-800 hover:text-black";
  }

  // Productive
  if (parseInt(cell) >= 8) {
    return "bg-green-100/60 border-r text-gray-800 hover:text-black";
  }

  // Fallback
  return "border-r text-gray-800";
};

export function DataTable({ columns, data }) {
  const [rowSelection, setRowSelection] = React.useState({});
  const [columnVisibility, setColumnVisibility] = React.useState({
    sunday: false,
    saturday: false,
  });
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [sorting, setSorting] = React.useState([{ id: "name", desc: false }]);

  const [pagination, setPagination] = React.useState({
    pageSize: 20,
    pageIndex: 0,
  });

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  return (
    <div className="space-y-4">
      <DataTableToolbar table={table} />
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} colSpan={header.colSpan}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className="text-center">
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRowSingle
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="h-20"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      className={`hover:bg-muted/50 ${CellBgColor(
                        cell.column.columnDef.accessorKey,
                        cell.getValue(),
                        row
                      )}`}
                      key={cell.id}
                      data-id={cell.getValue()}
                    >
                      {cell.getValue() === undefined ||
                      cell.getValue() === null ||
                      cell.getValue() === "" ||
                      cell.getValue() === "00:00" ? (
                        <span className="text-gray-500 text-lg font-medium">
                          {cell.getValue() || "00:00"}
                        </span>
                      ) : (
                        flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )
                      )}
                    </TableCell>
                  ))}
                </TableRowSingle>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} />
    </div>
  );
}
