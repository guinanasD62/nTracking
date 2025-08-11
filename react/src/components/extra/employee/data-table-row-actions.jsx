import { DotsHorizontalIcon } from "@radix-ui/react-icons";

import { Button } from "@ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@ui/dropdown-menu";
import { useEffect } from "react";

// import { labels } from "../data/data"
// import { taskSchema } from "../data/schema"

export function DataTableRowActions({ row, setPage }) {
  // useEffect(() => {
  //   console.log("row: ", row);
  // }, [row]);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex h-8 w-8 p-0 data-[state=open]:bg-muted"
        >
          <DotsHorizontalIcon className="h-4 w-4" />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[160px]">
        {/* <DropdownMenuItem>Edit</DropdownMenuItem> */}
        <DropdownMenuItem
          onClick={() => setPage({ view: "2", selected: row.original })}
        >
          Add Shifts
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => setPage({ view: "3", selected: row.original })}
        >
          Show Shifts
        </DropdownMenuItem>
        {/* <DropdownMenuItem
          onClick={() => setPage({ view: "4", selected: row.original })}
        >
          Show All
        </DropdownMenuItem> */}
        {/* <DropdownMenuItem>Make a copy</DropdownMenuItem>
        <DropdownMenuItem>Favorite</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Labels</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={task.label}>
              {labels.map((label) => (
                <DropdownMenuRadioItem key={label.value} value={label.value}>
                  {label.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          Delete
          <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
        </DropdownMenuItem>*/}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
