import React, { useState, useEffect, useMemo } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import axiosClient from "@/lib/axios-client";

/*
const allWidgets = [
  {
    id: 1,
    title: "Summary",
    description: "Get a customised summary of total hours spent from your team.",
    added: false,
    category: "General",
    image: "/widgets/summary.png"
  },
  {
    id: 2,
    title: "Performance Analysis",
    description: "This report compiles a ranked list of users based on their actual time spent.",
    added: false,
    category: "General",
    image: "/widgets/performance.png"
  },
  {
    id: 3,
    title: "Work-Time Efficiency",
    description: "View logged, actual, idle, neutral, productive, unproductive times for every user/team.",
    added: false,
    category: "General",
    image: "/widgets/efficiency.png"
  },
  {
    id: 4,
    title: "Category Analysis",
    description: "Visual representation of time spent across different work categories.",
    added: false,
    category: "Productivity",
    image: "/widgets/category.png"
  }
];
*/

export default function WidgetSidebar({ onClose, onAddWidget, onRemoveWidget, loadUserWidgets }) {  
  const [search, setSearch] = useState("");
  const [widgets, setWidgets] = useState([]);

  async function fetchAllWidgets() {
    try {
      const [allRes, userRes] = await Promise.all([
        axiosClient.get("/dashboard/all-widgets"),
        axiosClient.get("/dashboard/widgets"),
      ]);
  
      const userWidgetIds = userRes.data.data;
  
      const mergedWidgets = allRes.data.data.map(widget => ({
        ...widget,
        added: userWidgetIds.includes(widget.id)
      }));      
      setWidgets(mergedWidgets);      
    } catch (error) {
      console.error("Failed to load widgets:", error.response?.data || error.message);
    }
  }

  useEffect(() => {
    fetchAllWidgets();
  }, []);

  const filtered = useMemo(() => {
    return widgets.filter(w =>
      w.title.toLowerCase().includes(search.toLowerCase()) ||
      w.description.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, widgets]);

  const categories = useMemo(() => {
    return [...new Set(filtered.map(w => w.category))];
  }, [filtered]);

  async function saveWidgets(widgets) {
    try {
      const addedWidgets = widgets.filter(widget => widget.added);

      const response = await axiosClient.post("/dashboard/widgets", {
        widgets: addedWidgets.map(widget => ({
          id: widget.id
        }))
      });      
    } catch (error) {
      console.error("Failed to save widgets:", error.response?.data || error.message);
    }
  }

  const handleAdd = async (id) => {
    const widgetToAdd = widgets.find(w => w.id === id);
    if (!widgetToAdd || widgetToAdd.added) return;

    const updated = widgets.map(w =>
      w.id === id ? { ...w, added: true } : w
    );

    setWidgets(updated);
    if (onAddWidget) onAddWidget({ ...widgetToAdd, added: true });    
    await saveWidgets(updated);
  };

  const handleRemove = async (id) => {
    const widgetToRemove = widgets.find(w => w.id === id);
    if (!widgetToRemove || !widgetToRemove.added) return;

    const updated = widgets.map(w =>
      w.id === id ? { ...w, added: false } : w
    );

    setWidgets(updated);
    if (onRemoveWidget) onRemoveWidget(id);

    await saveWidgets(updated);
  };

  return (
    <div className="fixed right-0 top-0 h-full w-[400px] bg-white shadow-lg z-50 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">Add a Widget</h2>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>
      <div className="p-4 border-b">
        <Input
          placeholder="Search Widgets"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full"
        />
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {categories.map(category => (
          <div key={category}>
            <h4 className="text-sm font-semibold text-gray-500 mb-2 uppercase">{category}</h4>
            <div className="space-y-4">
              {filtered
                .filter(w => w.category === category)
                .map(widget => (
                  <div key={widget.id} className="flex items-start gap-4 bg-gray-50 p-3 rounded-md border">
                    <img
                      src={widget.image}
                      alt={widget.title}
                      className="w-20 h-20 rounded object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h5 className="font-medium text-sm">{widget.title}</h5>
                        {widget.added && (
                          <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
                            Added
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1 leading-snug">{widget.description}</p>
                      {widget.added ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-orange-600 px-0 mt-2"
                          onClick={() => handleRemove(widget.id)}
                        >
                          Remove Widget
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-orange-600 border-orange-600 mt-2"
                          onClick={() => handleAdd(widget.id)}
                        >
                          Add Widget
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}