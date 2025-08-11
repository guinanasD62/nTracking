import React, { useState } from "react";

const ToggleSwitch = ({ enabled, onToggle }) => (
  <button
    type="button"
    className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${
      enabled ? "bg-[#e11d48]" : "bg-gray-300"
    }`}
    onClick={onToggle}
  >
    <span
      className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${
        enabled ? "translate-x-6" : "translate-x-1"
      }`}
    />
  </button>
);

const ProjectFeature = () => {
  const [features, setFeatures] = useState([
    {
      icon: "🌀",
      title: "Cycles",
      description:
        "Timebox work as you see fit per project and change frequency from one period to the next.",
      enabled: true,
    },
    {
      icon: "📦",
      title: "Modules",
      description:
        "Group work into sub-project-like set-ups with their own leads and assignees.",
      enabled: true,
    },
    {
      icon: "👁️",
      title: "Views",
      description:
        "Save sorts, filters, and display options for later or share them.",
      enabled: true,
    },
    {
      icon: "📄",
      title: "Pages",
      description: "Write anything like you write anything.",
      enabled: true,
    },
    {
      icon: "📬",
      title: "Intake",
      description:
        "Stay in the loop on Work items you are subscribed to. Enable this to get notified.",
      enabled: false,
    },
  ]);

  const [timeTrackingEnabled, setTimeTrackingEnabled] = useState(false);

  const toggleFeature = (index) => {
    setFeatures((prev) =>
      prev.map((feature, i) =>
        i === index ? { ...feature, enabled: !feature.enabled } : feature
      )
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md w-full max-w-4xl mx-auto p-6">
      <h2 className="text-xl font-bold mb-6">Projects and Work Items</h2>
      <p className="text-sm text-gray-600 mb-6">
        Toggle these on or off for this project.
      </p>

      {/* Feature List */}
      <div className="space-y-4">
        {features.map((item, index) => (
          <div key={index} className="flex justify-between items-start">
            <div className="flex gap-4">
              <div className="text-3xl">{item.icon}</div>
              <div>
                <div className="font-semibold">{item.title}</div>
                <div className="text-sm text-gray-600">{item.description}</div>
              </div>
            </div>
            <ToggleSwitch
              enabled={item.enabled}
              onToggle={() => toggleFeature(index)}
            />
          </div>
        ))}
      </div>

      {/* Work Management Section */}
      <div className="mt-10">
        <h3 className="text-md font-semibold mb-4">Work Management</h3>
        <p className="text-sm text-gray-600 mb-6">
          Manage your work and projects with ease.
        </p>

        <div className="flex justify-between items-start">
          <div className="flex gap-4">
            <div className="text-3xl">⏱️</div>
            <div>
              <div className="flex items-center gap-2">
                <div className="font-semibold">Time Tracking</div>
                <span className="bg-blue-100 text-[#e11d48] text-xs px-2 py-1 rounded-full">
                  Pro
                </span>
              </div>
              <div className="text-sm text-gray-600">
                Track time spent on work items and projects.
              </div>
            </div>
          </div>
          <ToggleSwitch
            enabled={timeTrackingEnabled}
            onToggle={() => setTimeTrackingEnabled(!timeTrackingEnabled)}
          />
        </div>
      </div>
    </div>
  );
};

export default ProjectFeature;
