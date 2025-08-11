import React from "react";
import { Plus, X } from "lucide-react";

// Handles new ticket creation only
const TicketModal = ({ open, onClose, onSubmit }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-gray-300 hover:bg-red-600 text-gray-800 hover:text-white rounded-md transition"
          title="Close"
        >
          <X size={20} />
        </button>
        <h2 className="text-xl font-bold text-red-700 mb-6">New Ticket</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Project Name
            </label>
            <select
              name="projectName"
              required
              className="w-full border border-gray-300 p-2 rounded-md focus:ring-2 focus:ring-red-400 focus:outline-none"
            >
              <option value="nTrac">nTrac</option>
              <option value="sessame">sessame</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Subject
            </label>
            <input
              type="text"
              name="subject"
              required
              className="w-full border border-gray-300 p-2 rounded-md focus:ring-2 focus:ring-red-400 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Priority
              </label>
              <select
                name="priority"
                required
                className="w-full border border-gray-300 p-2 rounded-md focus:ring-2 focus:ring-red-400 focus:outline-none"
              >
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
                <option value="None">None</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Assignee
              </label>
              <select
                name="assignee"
                required
                className="w-full border border-gray-300 p-2 rounded-md focus:ring-2 focus:ring-red-400 focus:outline-none"
              >
                <option value="Jerol">Jerol</option>
                <option value="Recknie">Recknie</option>
                <option value="Jed">Jed</option>
                <option value="Daisy Ann">Daisy Ann</option>
                <option value="Diana">Diana</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                name="date"
                required
                className="w-full border border-gray-300 p-2 rounded-md focus:ring-2 focus:ring-red-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Due Date
              </label>
              <input
                type="date"
                name="dueDate"
                required
                className="w-full border border-gray-300 p-2 rounded-md focus:ring-2 focus:ring-red-400 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              rows="3"
              className="w-full border border-gray-300 p-2 rounded-md focus:ring-2 focus:ring-red-400 focus:outline-none"
            ></textarea>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Attach File
            </label>
            <input
              type="file"
              name="attachment"
              className="w-full border border-gray-300 p-2 rounded-md focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="p-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-md flex items-center justify-center"
              title="Cancel"
            >
              <X size={18} />
            </button>
            <button
              type="submit"
              className="p-2 bg-red-500  hover:bg-red-300 text-white rounded-md flex items-center justify-center"
              title="Submit"
            >
              <Plus size={18} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TicketModal;
