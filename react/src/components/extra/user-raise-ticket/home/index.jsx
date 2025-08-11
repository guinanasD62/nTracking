import React from "react";
import QuickStartCard from "./quick-start";
import { Separator } from "@/components/ui/separator";
import RecentTable from "./recent-activity";

const Main = () => {
  return (
    <>
      <QuickStartCard />
      <Separator className="my-4 " />
      <RecentTable />
      <Separator className="my-4" />
    </>
  );
};

export default Main;
