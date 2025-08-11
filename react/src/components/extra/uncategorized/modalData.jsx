import { DialogFooter } from "@/components/ui/dialog";
import { Button } from "@ui/button";
import { DataTable } from "./data-table";  
import { DataTableColumnHeader } from "./data-table-column-header";


const SubRowModal = ({ isOpen, closeModal, subRows }) => {
  if (!isOpen) return null;

  // Define custom columns for the SubRowModal
  const columns = [
    {
      accessorKey: "employee",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Employee" />
      ),
      cell: ({ row }) => (
        <span className="pr-10">{row.original.employee}</span> )
    },
  
    {
      accessorKey: "count",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Time" />
      ),
      cell: ({ row }) => ( <span className="pr-10">{row.original.count}</span>),
    },
    {
      accessorKey: "totalDuration",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Duration" />
      ),
      cell: ({ row }) => {
        const totalDuration = row.original.totalDuration; // Assume totalDuration is in seconds
        let formattedDuration = "";
    
        if (totalDuration && totalDuration > 0) {
          const hours = Math.floor(totalDuration / 3600);  // Get hours
          const minutes = Math.floor((totalDuration % 3600) / 60);  // Get remaining minutes
          const seconds = totalDuration % 60;  // Get remaining seconds
    
          // Only append if the values are greater than 0
          if (hours > 0) {
            formattedDuration += `${hours} hours `;
          }
          if (minutes > 0) {
            formattedDuration += `${minutes} minutes `;
          }
          if (seconds > 0 || formattedDuration === "") {
            formattedDuration += `${seconds} seconds`; // Always show seconds, but not if zero unless no other duration
          }
    
          return formattedDuration.trim();
        }
    
        return "0 seconds"; // Default if no duration
      },
    },    
    {
      accessorKey: "description",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Description" />
      ),
      cell: ({ row }) => ( <span className="pr-10">{row.original.description}</span>),
    },
 
  ];

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-center items-center  shadow-red-600">
      <div className="bg-white p-8 rounded-lg w-4/5 max-w-screen-lg relative border bg-background shadow-lg shadow-red-600  ">
        <h2 className="text-2xl font-semibold mb-6 pb-3">Sub-Row Details</h2>

        {/* Table Container with Scrollable Content */}
        <div className="overflow-y-auto max-h-96 mb-12 p-8">
          <div className="overflow-x-auto pr-2">
            {/* Use DataTable with its own columns for the subRows */}
            <DataTable
              data={subRows}
              columns={columns}
              isLoading={false}
              error={null}
              // Apply custom classNames to make it spacious
              className="table-auto whitespace-nowrap w-full"
            />
          </div>
        </div>

        {/* Footer with Close Button */}
        <DialogFooter className="justify-between space-x-2 mt-4">
          <Button onClick={closeModal} type="button">
            Cancel
          </Button>
        </DialogFooter>
      </div>
    </div>
  );
};

export default SubRowModal;
