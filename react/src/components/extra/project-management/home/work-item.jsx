import React, { useState } from "react";

const ToggleSwitch = ({ enabled, onToggle }) => (
  <button
    type="button"
    className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${
      enabled ? "bg-[#E11D48]" : "bg-gray-300"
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

const ProjectFeatureModal = ({ onClose, onOpenProject }) => {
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl overflow-y-auto max-h-[90vh] p-6 relative">
        <h2 className="text-xl font-bold mb-6">Projects and work items</h2>
        <p className="text-sm text-gray-600 mb-6">
          Toggle these on or off this project.
        </p>

        {/* Feature List */}
        <div className="space-y-4">
          {features.map((item, index) => (
            <div key={index} className="flex justify-between items-start">
              <div className="flex gap-4">
                <div className="text-3xl">{item.icon}</div>
                <div>
                  <div className="font-semibold">{item.title}</div>
                  <div className="text-sm text-gray-600">
                    {item.description}
                  </div>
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
        <div className="mt-8">
          <h3 className="text-md font-semibold mb-4">Work management</h3>
          <p className="text-sm text-gray-600 mb-6">
            Manage your work and projects with ease.
          </p>

          <div className="flex justify-between items-start">
            <div className="flex gap-4">
              <div className="text-3xl">⏱️</div>
              <div>
                <div className="flex items-center gap-2">
                  <div className="font-semibold">Time Tracking</div>
                  <span className="bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full">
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

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="border border-gray-300 rounded-md px-4 py-2 text-gray-700 hover:bg-gray-100"
          >
            Done
          </button>
          <button
            onClick={onOpenProject}
            className="bg-[#E11D48] text-white rounded-md px-4 py-2 hover:bg-[#E11D80]"
          >
            Open project
          </button>
        </div>

        {/* Top-right close X */}
        <button
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 text-2xl"
          onClick={onClose}
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default ProjectFeatureModal;
