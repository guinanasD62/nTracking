import { useEffect, useState } from "react";
import { Cross2Icon } from "@radix-ui/react-icons";
import { Button } from "@ui/button";
import { Input } from "@ui/input";
import { DataTableViewOptions } from "./data-table-view-options";
import { DataTableFacetedFilter } from "./data-table-faceted-filter";
import AddMemberModal from "./../add-member-modal";

export function DataTableToolbar({ table, projectId }) {
  const [showModal, setShowModal] = useState(false);
  const isFiltered = table.getState().columnFilters.length > 0;

  useEffect(() => {
    // table.getColumn("status")?.setFilterValue(undefined);
  }, [table]);

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center space-x-2">
          <h2 className="text-xl font-bold mr-4">Members</h2>

          <Input
            placeholder="Search Name..."
            value={table.getColumn("full_name")?.getFilterValue() ?? ""}
            onChange={(event) =>
              table.getColumn("full_name")?.setFilterValue(event.target.value)
            }
            className="h-8 w-[150px] lg:w-[250px] shadow-md hover:shadow-xl transition-shadow duration-400"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowModal(true)}
            className="h-8 w-[150px] rounded-lg border border-gray-300 shadow-md bg-[#e11d48] text-white hover:shadow-xl transition-shadow duration-400"
          >
            Add Member
          </button>
          <DataTableViewOptions table={table} />
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="relative bg-white rounded-md shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
            <button
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 text-2xl"
              onClick={() => setShowModal(false)}
            >
              ×
            </button>
            <AddMemberModal
              onClose={() => setShowModal(false)}
              onAdd={() => {
                setShowModal(false);
                // optionally trigger toast or action
              }}
              projectId={projectId}
            />
          </div>
        </div>
      )}
    </>
  );
}
