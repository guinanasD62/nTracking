import React, { useEffect, useState, useRef } from "react";
import { DataTable } from "./work-item-table/data-table";
import { columns as getColumns } from "./work-item-table/columns";
import SideDetailModal from "./view_action/view_modal";
import { useSidebar } from "@/context/PMSidebarContext";

export default function ViewTable() {
  const [data, setData] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const panelRef = useRef(null);
  const { sidebarCollapsed } = useSidebar();

  useEffect(() => {
    async function loadRecentActivities() {
      try {
        const result = {
          message: [
            {
              id: 1,
              identifierId: "PROJX-1",
              work_item: "Dashboard",
              description:
                "A dashboard is a visual representation of data and KPIs",
              state: "Todo",
              priority: "High",
              assignees: "dguinanas",
              labels: "labels Landing page",
              modules: "null",
              cycle: "null",
              start_date: "2025-05-02",
              due_date: "2025-05-07",
              estimate: "null",
              created_on: "2025-05-02",
              updated_on: "2025-05-02",
              link: "null",
              attachment: "null",
              sub_work_item: "null",
              created_by: "admin",
            },
            {
              id: 2,
              identifierId: "PROJX-1",
              work_item: "Landing Page",
              description:
                "A landing Page is a visual representation of data and KPIs",
              state: "Pending",
              priority: "High",
              assignees: "dguinanas",
              labels: "Landing label",
              modules: "null",
              cycle: "null",
              start_date: "2025-05-02",
              due_date: "2025-05-07",
              estimate: "null",
              created_on: "2025-05-02",
              updated_on: "2025-05-02",
              link: "null",
              attachment: "null",
              sub_work_item: "null",
              created_by: "admin",
            },
          ],
        };
        setData(result.message);
      } catch (err) {
        console.error(err);
      }
    }
    loadRecentActivities();
  }, []);

  useEffect(() => {
    function onClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setSelectedId(null);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  // Update item in data list
  const handleUpdate = (updatedItem) => {
    setData((prevData) =>
      prevData.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
  };

  const columns = React.useMemo(() => {
    return getColumns().map((col) => {
      if (col.accessorKey === "work_item") {
        return {
          ...col,
          cell: (info) => (
            <button
              className="text-blue-600 hover:underline"
              onClick={() => setSelectedId(info.row.original.id)}
            >
              {info.getValue()}
            </button>
          ),
        };
      }
      return col;
    });
  }, []);

  const selectedItem = data.find((d) => d.id === selectedId);

  return (
    <div className="relative h-screen flex">
      <div
        className={`flex-1 overflow-hidden ${
          sidebarCollapsed ? "max-w-[750px]" : "max-w-[600px]"
        }`}
      >
        <div className="h-full w-full overflow-auto">
          <div className="min-w-full overflow-x-auto">
            <DataTable columns={columns} data={data} isLoading={!data.length} />
          </div>
        </div>
      </div>

      {selectedItem && (
        <div
          ref={panelRef}
          className="absolute inset-y-0 right-0 w-85 bg-white border-l shadow-2xl hover:shadow-xl transition-all duration-200 z-50"
        >
          <SideDetailModal
            item={selectedItem}
            onClose={() => setSelectedId(null)}
            onUpdate={handleUpdate} // Pass update callback
          />
        </div>
      )}
    </div>
  );
}
