import React, { useEffect, useState, useRef } from "react";
import { DataTable } from "./work-item-table/data-table";
import { columns as getColumns } from "./work-item-table/columns";
import SideDetailModal from "./view_action/view_modal";
import { useSidebar } from "@/context/PMSidebarContext";
import NewTask from "./view_action/new_task";
import { useParams } from "react-router-dom";

export default function WorkItem() {
  const [data, setData] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const panelRef = useRef(null);
  const { sidebarCollapsed } = useSidebar();
  const [showModal, setShowModal] = useState(false);
  const { projectId } = useParams();
  const tempProjectId = projectId || "temp-project-1234";
  // ── Load initial data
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

  // ── Close detail panel if clicked outside
  useEffect(() => {
    function onClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setSelectedId(null);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  // ── Update an existing item (passed to SideDetailModal)
  const handleUpdate = (updatedItem) => {
    setData((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
  };

  // ── Append a new item (passed to NewTask)
  const handleCreate = (newItem) => {
    setData((prev) => [...prev, newItem]);
  };

  // ── Configure columns so clicking on work_item opens detail panel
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
    <>
      <div className="relative h-screen flex">
        <button
          className="absolute right-0 rounded-md px-4 py-1.5 top-0 text-xs bg-[#e11d48] text-white shadow-md hover:shadow-xl transition-shadow duration-200"
          onClick={() => setShowModal(true)}
        >
          Add new ticket
        </button>

        <div
          className={`mt-4 pt-4 flex-1 overflow-hidden ${
            sidebarCollapsed ? "max-w-[750px]" : "max-w-[600px]"
          }`}
        >
          <p className="text-xs text-gray-200"> Project id: {tempProjectId}</p>
          <div className="h-full w-full overflow-auto">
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
            onUpdate={handleUpdate}
          />
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-gray-50 rounded-md p-4 w-1/3 shadow-2xl relative">
            <button
              className="absolute top-2 right-2 text-gray-600 hover:text-black"
              onClick={() => setShowModal(false)}
            >
              &times;
            </button>
            <NewTask
              onCreate={handleCreate}
              onClose={() => setShowModal(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
