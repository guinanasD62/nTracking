import { Separator } from "@/components/ui/separator";
import { useState, useEffect, useRef } from "react";
import { SketchPicker } from "react-color";
import axiosClient from "@/lib/axios-client";

export default function LabelComponent() {
  const [color, setColor] = useState("#ff69b4");
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);
  const [labels, setLabels] = useState([]);

  const pickerRef = useRef(null);
  const colorSwatchRef = useRef(null);

  const mockLabels = [
    { id: 1, name: "Label 1", color: "#ff69b4" },
    { id: 2, name: "Label 2", color: "#4caf50" },
  ];

  // MOCK fetch
  const fetchLabels = () => {
    // simulating async fetch
    setTimeout(() => {
      setLabels(mockLabels);
    }, 500);
  };

  const addLabel = () => {
    const newLabel = { id: Date.now(), name: "", color: "#ff69b4" };
    setLabels((prev) => [...prev, newLabel]);
    setEditingIndex(labels.length);
  };

  const updateLabelName = (index, name) => {
    const updated = [...labels];
    updated[index].name = name;
    setLabels(updated);
  };

  const handleColorChange = (newColor, index) => {
    const updated = [...labels];
    updated[index].color = newColor.hex;
    setLabels(updated);
    setIsColorPickerOpen(null);
  };

  const toggleColorPicker = (index) => {
    setIsColorPickerOpen((prev) => (prev === index ? null : index));
  };

  const removeLabel = (index) => {
    setLabels(labels.filter((_, i) => i !== index));
  };

  useEffect(() => {
    fetchLabels();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target) &&
        !colorSwatchRef.current.contains(event.target)
      ) {
        setIsColorPickerOpen(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <div className="flex justify-between items-center">
        <p className="text-lg font-semibold">Labels</p>
        <button
          className="ml-auto text-white bg-[#e11d48] p-2 rounded-md hover:underline"
          onClick={addLabel}
        >
          Add label
        </button>
      </div>
      <Separator />
      {labels.map((label, index) => (
        <div
          key={label.id}
          className="relative border rounded-md p-2 flex justify-between items-center"
        >
          <div className="flex items-center">
            <div
              ref={colorSwatchRef}
              className="w-6 h-6 rounded-full cursor-pointer"
              style={{ backgroundColor: label.color }}
              onClick={() => toggleColorPicker(index)}
            />
            {isColorPickerOpen === index && (
              <div ref={pickerRef} className="absolute z-10 top-8 left-20">
                <SketchPicker
                  color={label.color}
                  onChangeComplete={(newColor) =>
                    handleColorChange(newColor, index)
                  }
                />
              </div>
            )}
          </div>

          {editingIndex === index ? (
            <input
              className="w-full p-1 mr-4 ml-4 border px-2 text-gray-500"
              value={label.name}
              onChange={(e) => updateLabelName(index, e.target.value)}
              placeholder="Label title"
            />
          ) : (
            <p className="ml-4 text-gray-700">{label.name}</p>
          )}

          <div className="flex space-x-4 ml-auto">
            {editingIndex === index ? (
              <>
                <button
                  className="text-[#e11d48] hover:underline"
                  onClick={() => setEditingIndex(null)}
                >
                  Cancel
                </button>
                <button
                  className="text-blue-500 hover:underline"
                  onClick={() => setEditingIndex(null)}
                >
                  Save
                </button>
              </>
            ) : (
              <>
                <button
                  className="text-blue-500 hover:underline"
                  onClick={() => setEditingIndex(index)}
                >
                  Edit
                </button>
                <button
                  className="text-sm text-[#e11d48]  hover:underline"
                  onClick={() => removeLabel(index)}
                >
                  X
                </button>
              </>
            )}
          </div>
        </div>
      ))}
    </>
  );
}
