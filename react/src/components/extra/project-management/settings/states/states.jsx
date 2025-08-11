// import React, { useState, useRef, useEffect } from "react";
// import { LuCircleDashed, LuPencil } from "react-icons/lu";
// import { FaRegRectangleXmark } from "react-icons/fa6";
// import { SketchPicker } from "react-color";

// export default function Backlog() {
//   const [states, setStates] = useState([
//     {
//       name: "Backlog",
//       description: "Tasks yet to be picked",
//       color: "#999999",
//       isDefault: true,
//     },
//     {
//       name: "Redo",
//       description: "Needs rework",
//       color: "#ff8800",
//       isDefault: false,
//     },
//   ]);
//   const [adding, setAdding] = useState(false);
//   const [editingIndex, setEditingIndex] = useState(null);
//   const [newState, setNewState] = useState({
//     name: "",
//     description: "",
//     color: "#999999",
//   });
//   const [isPickerOpen, setIsPickerOpen] = useState(false);
//   const pickerRef = useRef(null);
//   const swatchRef = useRef(null);

//   // Close color picker on outside click
//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (
//         pickerRef.current &&
//         !pickerRef.current.contains(e.target) &&
//         swatchRef.current &&
//         !swatchRef.current.contains(e.target)
//       ) {
//         setIsPickerOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const toggleColorPicker = () => setIsPickerOpen((open) => !open);

//   const handleColorChange = (color) => {
//     setNewState((prev) => ({ ...prev, color: color.hex }));
//   };

//   const handleCreateOrUpdate = () => {
//     if (editingIndex !== null) {
//       const updated = [...states];
//       updated[editingIndex] = {
//         ...newState,
//         isDefault: states[editingIndex].isDefault,
//       };
//       setStates(updated);
//       setEditingIndex(null);
//     } else {
//       setStates((prev) => [...prev, { ...newState, isDefault: false }]);
//     }
//     setNewState({ name: "", description: "", color: "#999999" });
//     setAdding(false);
//     setIsPickerOpen(false);
//   };

//   const handleEdit = (index) => {
//     setNewState(states[index]);
//     setEditingIndex(index);
//     setAdding(true);
//   };

//   const handleCancel = () => {
//     setAdding(false);
//     setEditingIndex(null);
//     setNewState({ name: "", description: "", color: "#999999" });
//     setIsPickerOpen(false);
//   };

//   const markAsDefault = (index) => {
//     setStates((prev) => prev.map((s, i) => ({ ...s, isDefault: i === index })));
//   };

//   const removeState = (index) => {
//     setStates((prev) => prev.filter((_, i) => i !== index));
//   };

//   return (
//     <div className="space-y-2">
//       <div className="p-2 border rounded bg-gray-50">
//         <div className="flex justify-between items-center">
//           <div className="flex items-center gap-2 text-gray-500 text-lg">
//             <LuCircleDashed className="text-2xl" />
//             Backlog
//           </div>
//           <button
//             onClick={() => setAdding(true)}
//             className="text-xl font-bold text-gray-600 hover:text-black"
//           >
//             +
//           </button>
//         </div>

//         {states.map((state, index) => (
//           <div
//             key={index}
//             className="group flex flex-col mt-2 p-2 bg-white border rounded relative"
//           >
//             <div className="flex items-center gap-2">
//               <LuCircleDashed style={{ color: state.color }} />
//               <span className="font-medium text-sm">{state.name}</span>
//               <div className="ml-auto flex gap-2 items-center opacity-0 group-hover:opacity-100 transition-opacity">
//                 {state.isDefault ? (
//                   <span className="text-xs text-gray-400">Default</span>
//                 ) : (
//                   <button
//                     onClick={() => markAsDefault(index)}
//                     className="text-xs text-blue-500 hover:underline"
//                   >
//                     Mark as default
//                   </button>
//                 )}
//                 <button onClick={() => handleEdit(index)}>
//                   <LuPencil className="text-gray-500 hover:text-black" />
//                 </button>
//                 <button onClick={() => removeState(index)}>
//                   <FaRegRectangleXmark className="text-gray-500 hover:text-black" />
//                 </button>
//               </div>
//             </div>
//             <p className="text-xs text-gray-500 pl-4 pt-1 ml-4">
//               {state.description}
//             </p>
//           </div>
//         ))}

//         {adding && (
//           <div className="mt-3 p-3 bg-white rounded border relative">
//             <div className="flex items-center gap-2">
//               <div
//                 ref={swatchRef}
//                 className="w-6 h-6 rounded-full cursor-pointer border"
//                 style={{ backgroundColor: newState.color }}
//                 onClick={toggleColorPicker}
//               />
//               {isPickerOpen && (
//                 <div ref={pickerRef} className="absolute z-10 top-12 left-12">
//                   <SketchPicker
//                     color={newState.color}
//                     onChangeComplete={handleColorChange}
//                     disableAlpha
//                     presetColors={[
//                       "#999999",
//                       "#ff8800",
//                       "#4caf50",
//                       "#2196f3",
//                       "#f44336",
//                     ]}
//                   />
//                 </div>
//               )}
//               <input
//                 className="w-full border rounded px-2 py-1 text-sm"
//                 placeholder="Name"
//                 value={newState.name}
//                 onChange={(e) =>
//                   setNewState((prev) => ({ ...prev, name: e.target.value }))
//                 }
//               />
//             </div>
//             <textarea
//               className="w-full border rounded px-2 py-1 text-sm mt-2"
//               placeholder="Describe this state for your members."
//               value={newState.description}
//               onChange={(e) =>
//                 setNewState((prev) => ({
//                   ...prev,
//                   description: e.target.value,
//                 }))
//               }
//             />
//             <div className="flex gap-2 mt-3">
//               <button
//                 className="px-4 py-1 bg-blue-600 text-white text-sm rounded"
//                 onClick={handleCreateOrUpdate}
//               >
//                 {editingIndex !== null ? "Update" : "Create"}
//               </button>
//               <button
//                 className="px-4 py-1 bg-gray-200 text-sm rounded hover:bg-gray-300"
//                 onClick={handleCancel}
//               >
//                 Cancel
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

import React from "react";

const States = () => {
  return <div>States</div>;
};

export default States;
