import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@ui/dialog"; // Assuming you're using a UI library
import { DataTable } from "@/components/extra/categorization/data-table-modal";
import { columns } from "./columnsModal";

const CategorizationModal = ({ isOpen, onClose, data }) => {
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl  md:max-w-[80vw] lg:max-w-[80vw] max-h-[80vh] overflow-y-auto p-6 rounded-lg shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Category Details</DialogTitle>
        </DialogHeader>

        {/* Table Wrapper to ensure proper spacing and scrolling */}
        <div className="space-y-4">
          <div className="rounded-md border overflow-x-auto">
            <DataTable data={data} columns={columns} />
          </div>
        </div>

        {/* Close Button */}
        <div className="mt-4 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-md"
          >
            Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CategorizationModal;
