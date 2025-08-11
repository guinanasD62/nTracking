import { Separator } from "@/components/ui/separator";
import React, { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

// Sample data — replace with your real data
const dailyData = [
  { date: "2025-06-01", created: 5, resolved: 3 },
  { date: "2025-06-02", created: 8, resolved: 6 },
  { date: "2025-06-03", created: 4, resolved: 5 },
  // ... more days
];

const monthlyData = [
  { date: "Jan", created: 120, resolved: 100 },
  { date: "Feb", created: 110, resolved: 95 },
  { date: "Mar", created: 130, resolved: 115 },
  { date: "Apr", created: 125, resolved: 120 },
  { date: "May", created: 140, resolved: 135 },
  { date: "Jun", created: 150, resolved: 145 },
  { date: "Jul", created: 160, resolved: 155 },
  { date: "Aug", created: 170, resolved: 165 },
  { date: "Sep", created: 180, resolved: 175 },
  { date: "Oct", created: 190, resolved: 185 },
  { date: "Nov", created: 180, resolved: 195 },
  { date: "Dec", created: 200, resolved: 205 },
];

export default function TicketCS() {
  const [view, setView] = useState("daily");
  const data = view === "daily" ? dailyData : monthlyData;

  return (
    <div style={{ width: "100%", maxWidth: 800, margin: "0 auto" }}>
      <p className="text-lg font-semibold">Created and Resolve Ticket Status</p>
      <Separator className="my-4" />

      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <button
          className={`mr-2 px-3 py-1 rounded ${
            view === "daily" ? "bg-red-600 text-white" : "bg-gray-200"
          }`}
          onClick={() => setView("daily")}
          style={{ marginRight: 8 }}
        >
          Daily
        </button>
        <button
          className={`px-3 py-1 rounded ${
            view === "monthly" ? "bg-red-600 text-white" : "bg-gray-200"
          }`}
          onClick={() => setView("monthly")}
        >
          Monthly
        </button>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="created"
            name="Created Tickets"
            stroke="#e11d48"
          />
          <Line type="monotone" dataKey="resolved" name="Resolved Tickets" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

//
// import React, { useState, useEffect } from "react";
// import {
//   ResponsiveContainer,
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
// } from "recharts";

// export default function TicketCS() {
//   const [view, setView] = useState("daily");
//   const [data, setData] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   // Fetch data from API whenever `view` changes
//   useEffect(() => {
//     setLoading(true);
//     setError(null);

//     fetch(`/api/tickets?view=${view}`)
//       .then((res) => {
//         if (!res.ok) throw new Error(`Error ${res.status}`);
//         return res.json();
//       })
//       .then((json) => {
//         // Expect API to return an array of { date, created, resolved }
//         setData(json);
//       })
//       .catch((err) => {
//         setError(err.message);
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   }, [view]);

//   return (
//     <div style={{ width: "100%", maxWidth: 800, margin: "0 auto" }}>
//       <div style={{ textAlign: "center", marginBottom: 16 }}>
//         <button
//           className="border rounded-md px-4"
//           onClick={() => setView("daily")}
//           style={{ marginRight: 8 }}
//         >
//           Daily
//         </button>
//         <button
//           className="border rounded-md px-4"
//           onClick={() => setView("monthly")}
//         >
//           Monthly
//         </button>
//       </div>

//       {error && (
//         <div style={{ color: "red", textAlign: "center" }}>{error}</div>
//       )}
//       {loading ? (
//         <div style={{ textAlign: "center" }}>Loading...</div>
//       ) : (
//         <ResponsiveContainer width="100%" height={300}>
//           <LineChart
//             data={data}
//             margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
//           >
//             <CartesianGrid strokeDasharray="3 3" />
//             <XAxis dataKey="date" />
//             <YAxis />
//             <Tooltip />
//             <Legend />
//             <Line
//               type="monotone"
//               dataKey="created"
//               name="Created Tickets"
//               stroke="#e11d48"
//             />
//             <Line
//               type="monotone"
//               dataKey="resolved"
//               name="Resolved Tickets"
//               stroke="#4ade80"
//             />
//           </LineChart>
//         </ResponsiveContainer>
//       )}
//     </div>
//   );
// }
// import React from "react";

// const PmAnalytics = () => {
//   return <div>Analytics 3 graps 2 table</div>;
// };

// export default PmAnalytics;
