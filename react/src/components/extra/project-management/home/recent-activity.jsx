// Importing React
import React from 'react';

// RecentTable component that displays recent activity
const RecentTable = () => {
  // Example data for recent activities
  const activities = [
    { id: 1, activity: "Created a new project", date: "2025-06-10" },
    { id: 2, activity: "Assigned a ticket", date: "2025-06-09" },
    { id: 3, activity: "Resolved an issue", date: "2025-06-08" },
    { id: 4, activity: "Closed a project", date: "2025-06-07" },
  ];

  return (
    <div className="p-4 bg-white shadow-md rounded-md">
      <h2 className="text-xl font-bold text-red-700 mb-4">Recent Activity</h2>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr>
            <th className="py-2 px-4 border-b">Activity</th>
            <th className="py-2 px-4 border-b">Date</th>
          </tr>
        </thead>
        <tbody>
          {activities.map((activity) => (
            <tr key={activity.id} className="border-b hover:bg-red-50">
              <td className="py-2 px-4">{activity.activity}</td>
              <td className="py-2 px-4">{activity.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Exporting RecentTable as default
export default RecentTable;
