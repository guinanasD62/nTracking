import React from "react";
import TicketCS from "./statistic/ticket-created-resolve";
import PriorityBar from "./statistic/ticket-priority-bar";
import { Separator } from "@/components/ui/separator";

const PmAnalytics = () => {
  return (
    <div>
      <TicketCS />
      <Separator className="py-4 my-4 bg-white" />
      <PriorityBar />
    </div>
  );
};

export default PmAnalytics;
