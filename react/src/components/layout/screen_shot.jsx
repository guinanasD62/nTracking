import { useState } from "react";
import { useEffect } from "react";
import { useDashboardContext } from "@/context/DashboardContextProvider";
import { useStateContext } from "@/context/ContextProvider";
import SelectDialog from "../extra/employee-select-dialog";
import { DatePicker } from "../extra/date-picker";
import axiosClient from "@/lib/axios-client";
import moment from "moment";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import SpinnerLoader from "./spiiner";
import { EmployeeLists } from "../extra/screenshots/employees";
import { ChevronLeft } from "lucide-react";
import { LiveViewer } from "./liveviewer";
import { toast } from "sonner";
// import LiveViewer from "./liveviewer";

export function ScreenShotPage() {
  const [emmpid, setEmpId] = useState("");
  const [empiduser, setEmpIdUser] = useState(null);

  const [employees, setEmployees] = useState([]);
  const [images, setImages] = useState([]);
  const { date } = useDashboardContext();
  const { currentTeam } = useStateContext();
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingEmployee, setloadingEmployee] = useState(true);
  const [pageSC, setPageSC] = useState("1");

  const handleEmployeeChange = (id) => {
    setEmpId(id);
  };
  const handleEmployeeChangeS = (id, type, userempid) => {
    console.log(" type: ", type);

    console.log("currentTeam ID: ", currentTeam);
    console.log("userempid: ", userempid);
    setEmpIdUser(userempid);
    setEmpId(id);
    if (type === "SC") {
      console.log("2");
      setPageSC("2");
    } else {
      if (currentTeam === 1 || currentTeam === 11) {
        console.log("3");
        setPageSC("3");
      } else {
        toast("This feature is not yet available for this team.", {
          description: "Please wait until the next update. Thank you.",
        });
      }
    }
    console.log(type);
  };
  const loadImages = () => {
    console.log("ID: ", emmpid);
    console.log("date: ", date);

    if (!emmpid || !date) return;

    setLoading(true);
    console.log("Loading..");

    const formattedDate = moment(date).format("YYYY-MM-DD");
    axiosClient
      .get(`/images/user/${emmpid}/${formattedDate}`)
      .then(async ({ data }) => {
        console.log("data: ", data.data);

        const sortedImages = data.data.sort((a, b) => b.id - a.id); // 🔽 Sort by ID DESC

        if (sortedImages.length > 0) {
          setImages(sortedImages);
          setSelectedImage(sortedImages[0]);
        } else {
          setImages([]);
          setSelectedImage(null);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      });
  };
  useEffect(() => {
    console.log("currentTeam: ", currentTeam);

    setloadingEmployee(true);
    axiosClient
      .get(`/employees/team/status/${currentTeam}`)
      .then(({ data }) => {
        setEmployees(data.data);
        console.log(data.data);
        setloadingEmployee(false);
      })
      .catch((err) => {
        console.log(err);
        setloadingEmployee(false);
      });
  }, [currentTeam]);
  useEffect(() => {
    loadImages();
    console.log(emmpid);
    console.log(date);
  }, [emmpid, date]);

  const viewFullscreen = (base64Image) => {
    const newTab = window.open();
    if (newTab) {
      newTab.document.write(
        `<img src="data:image/png;base64,${base64Image}" style="width:100%;height:auto;" />`
      );
      newTab.document.title = "Full Screen Screenshot";
    }
  };

  return (
    <>
      {loadingEmployee ? (
        <>
          <div className="flex items-center justify-center mt-56">
            <SpinnerLoader />
          </div>
        </>
      ) : (
        <>
          <>
            {pageSC === "1" ? (
              <>
                <EmployeeLists
                  employeesdata={employees}
                  onselectempid={handleEmployeeChangeS}
                />
              </>
            ) : pageSC === "2" ? (
              <>
                <div className="grid grid-cols-1 space-y-4">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex flex-row items-center justify-center gap-2">
                      <ChevronLeft
                        className="cursor-pointer"
                        onClick={() => setPageSC("1")}
                      />
                      {!loading && (
                        <>
                          <SelectDialog
                            onEmployeeChanged={handleEmployeeChange}
                            data={employees}
                            selectedId={emmpid}
                            type="sc"
                          />
                        </>
                      )}
                    </div>
                    <DatePicker />
                  </div>
                  {loading ? (
                    <div className="flex items-center justify-center mt-56">
                      <SpinnerLoader />
                    </div>
                  ) : (
                    <>
                      {images.length !== 0 ? (
                        <>
                          {/* Main Viewer */}
                          {selectedImage ? (
                            <div className="flex flex-col space-y-2 border p-4 rounded-lg shadow-md">
                              <img
                                src={`https://10.0.0.198/storage/${selectedImage.images}`}
                                // src={`/storage/${selectedImage.images}`}
                                alt="Selected Screenshot"
                                className="w-full max-h-[500px] object-contain rounded"
                              />
                              <div className="text-sm text-gray-600">
                                Created at:{" "}
                                {moment(selectedImage.created_at).format(
                                  "MMMM D, YYYY h:mm A"
                                )}
                              </div>
                            </div>
                          ) : (
                            <>
                              <Skeleton className="w-full max-h-[500px] object-contain rounded" />
                            </>
                          )}

                          <div className="overflow-x-auto">
                            <div className="flex space-x-4 py-4">
                              {images.map((img, idx) => (
                                <img
                                  key={idx}
                                  src={`https://10.0.0.198/storage/${img.images}`}
                                  // src={`/storage/${img.images}`}
                                  alt={`Screenshot ${idx + 1}`}
                                  onClick={() => setSelectedImage(img)}
                                  className="h-28 w-48 object-cover rounded-md border-2 border-gray-300 cursor-pointer hover:border-blue-500 hover:scale-105 transition-all duration-200"
                                />
                              ))}
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex flex-col items-center space-y-2">
                            <p className="text-sm text-gray-600">No Results</p>
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <LiveViewer goBack={setPageSC} selectedEmpId={empiduser} />
              </>
            )}
          </>
        </>
      )}
    </>
  );
}
