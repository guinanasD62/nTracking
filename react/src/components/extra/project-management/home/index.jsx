import React from "react";
import QuickStartCard from "./quick-start";
import { Separator } from "@/components/ui/separator";
import RecentTable from "./recent-activity";
import { ToastContainer } from 'react-toastify';



const Main = () => {
  return (
    <>
      <QuickStartCard />
      <Separator className="my-4" />
      <RecentTable />
      <Separator className="my-4" />
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
};

export default Main;
