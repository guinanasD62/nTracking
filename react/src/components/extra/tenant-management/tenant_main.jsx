import React, { useEffect, useState } from "react";
import { DataTable } from "./tenant-table/data-table";
import { columns } from "./tenant-table/columns";
import axiosClient from "@/lib/axios-client";
import AddTenant from "./add-tenant-modal";

const TenantMain = () => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddTenantModal, setShowAddTenantModal] = useState(false);

  const fetchTenants = async () => {
    setIsLoading(true);
    try {
      const response = await axiosClient.get("/tenants");
      if (response.data.message === "Success") {
        setData(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching tenants:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold my-4 pt-4 text-gray-800 border-b">
          Tenants List
        </h2>

        <button
          className="bg-[#e11d48] text-white p-2 rounded-lg hover:bg-gray-500"
          onClick={() => setShowAddTenantModal(true)}
        >
          Add Tenant
        </button>
      </div>

      <DataTable columns={columns()} data={data} isLoading={isLoading} />

      {showAddTenantModal && (
        <AddTenant
          onClose={() => {
            setShowAddTenantModal(false);
            fetchTenants();
          }}
        />
      )}
    </div>
  );
};

export default TenantMain;
