import React, { useState } from "react";
import { LuCircleDashed } from "react-icons/lu";
import { PiCircleLight } from "react-icons/pi";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { FaRegCircleDot } from "react-icons/fa6";
import StateGroup from "./state-group";
import { FaUserCircle } from "react-icons/fa";
import { TbProgressCheck } from "react-icons/tb";

export default function StatesBoard() {
  const [openStates, setOpenStates] = useState([
    {
      name: "Open",
      description: "",
      color: "#001111",
      isDefault: true,
    },
  ]);

  const [assignedStates, setAssignedStates] = useState([
    {
      name: "Assigned",
      description: "",
      color: "#4caf10",
      isDefault: true,
    },
  ]);

  const [inProgressStates, setInProgressStates] = useState([
    {
      name: "In Progress",
      description: "",
      color: "#ffaa00",
      isDefault: true,
    },
  ]);

  const [onHoldStates, setOnHoldStates] = useState([
    {
      name: "On Hold",
      description: "",
      color: "#000000",
      isDefault: true,
    },
  ]);

  const [resolvedStates, setResolvedStates] = useState([
    {
      name: "Resolved",
      description: "",
      color: "#4caf50",
      isDefault: true,
    },
  ]);

  const [closedStates, setClosedStates] = useState([
    {
      name: "Closed",
      description: "",
      color: "#cc0000",
      isDefault: true,
    },
  ]);

  const [reopenedStates, setReopenedStates] = useState([
    {
      name: "Reopened",
      description: "",
      color: "#999999",
      isDefault: true,
    },
  ]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">States</h2>

      <StateGroup
        title="Open"
        icon={<LuCircleDashed className="text-lg" />}
        states={openStates}
        onChange={setOpenStates}
      />

      <StateGroup
        title="Assigned"
        icon={<FaUserCircle className="text-lg text-blue-500" />}
        states={assignedStates}
        onChange={setAssignedStates}
      />

      <StateGroup
        title="In Progress"
        icon={<TbProgressCheck className="text-lg text-yellow-500" />}
        states={inProgressStates}
        onChange={setInProgressStates}
      />

      <StateGroup
        title="On Hold"
        icon={<FaRegCircleDot className="text-lg" />}
        states={onHoldStates}
        onChange={setOnHoldStates}
      />

      <StateGroup
        title="Resolved"
        icon={<FaCheckCircle className="text-lg text-green-600" />}
        states={resolvedStates}
        onChange={setResolvedStates}
      />

      <StateGroup
        title="Closed"
        icon={<FaTimesCircle className="text-lg text-gray-500" />}
        states={closedStates}
        onChange={setClosedStates}
      />

      <StateGroup
        title="Reopened"
        icon={<LuCircleDashed className="text-lg text-gray-600" />}
        states={reopenedStates}
        onChange={setReopenedStates}
      />
    </div>
  );
}
