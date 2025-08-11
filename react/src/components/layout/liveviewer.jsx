import { ChevronLeft, Camera } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import SpinnerLoader from "./spiiner";
import { Label } from "../ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { CiCircleQuestion } from "react-icons/ci";
import { FaCircleQuestion } from "react-icons/fa6";
import { FaCamera } from "react-icons/fa";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";

const getStatusStyle = (status) => {
  switch (status) {
    case "Active":
      return "border-green-600";
    case "Away":
    case "Idle":
    case "Waiting":
      return "border-yellow-400";
    default:
      return "border-none";
  }
};

export function LiveViewer({ goBack, selectedEmpId }) {
  const [imageUrl, setImageUrl] = useState(null);
  const socketRef = useRef(null);
  const [connectionState, setConnectionState] = useState("connecting");
  const [wasConnected, setWasConnected] = useState(false);

  const [showHelpDialog, setShowHelpDialog] = useState(false);

  useEffect(() => {
    connectWebSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [selectedEmpId]);

  const connectWebSocket = () => {
    if (!selectedEmpId) return;

    setConnectionState("connecting");
    const viewer = localStorage.getItem("SESSION_EMAIL");
    if (!viewer) return;

    const socket = new WebSocket("wss://10.0.0.198:6001");
    socket.binaryType = "arraybuffer";

    socket.onopen = () => {
      console.log("✅ Connected to WebSocket");
      const message = JSON.stringify({
        type: "register",
        user: viewer,
        watching: selectedEmpId.employee_id,
      });
      socket.send(message);
      setWasConnected(true);
      setConnectionState("connected");
    };

    socket.onmessage = (event) => {
      // console.log("📩 Text messasge:", event.data);

      if (typeof event.data === "string") return;

      const blob = new Blob([event.data], { type: "image/jpeg" });
      const url = URL.createObjectURL(blob);
      if (imageUrl) URL.revokeObjectURL(imageUrl);
      setImageUrl(url);
      setConnectionState("streaming");
    };

    socket.onerror = (event) => {
      console.log("❌ WebSocket error", event);
      if (wasConnected) {
        cleanupSocketAndTimers();
        setConnectionState("error");
      }
    };

    socket.onclose = (event) => {
      console.log("🔌 WebSocket disconnected", event);
      if (wasConnected) {
        cleanupSocketAndTimers();
        setConnectionState("disconnected");
        // if (socketRef.current) {
        //   socketRef.current.close();
        //   socketRef.current = null;
        // }
      }
    };

    socketRef.current = socket;
  };

  const handleReconnect = () => {
    console.log("🔄 Reconnecting...");

    // if (socketRef.current) {
    //   socketRef.current.close();
    //   socketRef.current = null;
    // }

    setImageUrl(null);
    setConnectionState("connecting");
    setWasConnected(false); // this will be reset again in `onopen`
    connectWebSocket();
  };
  const cleanupSocketAndTimers = () => {
    console.log("🧹 Cleaning up WebSocket and timers...");

    // Close socket
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }

    // Clear image-related timeouts
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    // Reset states
    setWasConnected(false);
    setImageUrl(null);
    setConnectionState("disconnected");
  };

  const prevImageUrlRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current); // clear previous timeout
    }

    const currentImage = imageUrl;
    const prevImage = prevImageUrlRef.current;

    timeoutRef.current = setTimeout(() => {
      if (imageUrl === prevImageUrlRef.current) {
        console.log("🕒 Image hasn't changed in 5 seconds:", imageUrl);

        setConnectionState("idle");
      }
    }, 5000);

    timeoutRef.current = setTimeout(() => {
      if (imageUrl === prevImageUrlRef.current) {
        console.log("🕒 Image hasn't changed in 10 seconds:", imageUrl);
        clearTimeout(timeoutRef.current);
        prevImageUrlRef.current = null;
        setConnectionState("disconnected");
      }
    }, 10000);

    prevImageUrlRef.current = currentImage;
  }, [imageUrl]);

  useEffect(() => {
    if (connectionState === "lostconnection") {
      if (socketRef.current) {
        console.log("🔌 Closing socket due to lost connection");
        socketRef.current.close();
        socketRef.current = null;
      }
    }
  }, [connectionState]);

  const statusLabel = {
    connecting: "Connecting to live stream...",
    connected: "Connected, waiting for images...",
    streaming: "Receiving live live stream",
    disconnected: "🔌 Disconnected from live stream",
    idle: "🔌 Lost Connection, please wait...",
    error: "❌ Failed to connect to live stream",
    lostconnection: "❌ Disconnected from the user",
  };

  return (
    <>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-row items-center justify-center gap-2">
            <ChevronLeft
              className="cursor-pointer"
              onClick={() => {
                cleanupSocketAndTimers();
                goBack("1");
              }}
            />
            <div className="flex space-x-2 ml-4 items-center">
              <div
                className={`avatar ${selectedEmpId.active_status.toLowerCase()}`}
              >
                <Avatar
                  className={`h-10 w-10 border-2 ${getStatusStyle(
                    selectedEmpId.active_status
                  )}`}
                >
                  <AvatarImage
                    src={`data:image/png;base64,${selectedEmpId.user_image}`}
                    alt="User"
                  />
                  <AvatarFallback>
                    {`${selectedEmpId.first_name[0]}${selectedEmpId.last_name[0]}`}
                  </AvatarFallback>
                </Avatar>
              </div>
              <span className="max-w-[500px] truncate font-medium">
                {selectedEmpId.name}
              </span>
            </div>
          </div>
          <div className="flex flex-row gap-2">
            <div className=" text-red-500">
              <FaCircleQuestion
                className="w-6 h-6 cursor-pointer"
                onClick={() => setShowHelpDialog(true)}
              />
            </div>

            <div className="animate-pulse text-red-500 transition-all duration-700">
              <FaCamera className="w-6 h-6" />
            </div>
          </div>
        </div>
        {connectionState === "connecting" || connectionState === "error" ? (
          <div className="flex flex-col items-center justify-center mt-56 gap-3">
            <SpinnerLoader />
            <Label className="font-bold">{statusLabel[connectionState]}</Label>
          </div>
        ) : connectionState === "disconnected" ? (
          <>
            {" "}
            <div className="flex flex-col items-center justify-center mt-56 gap-3">
              {/* <SpinnerLoader /> */}

              <Label className="font-bold">
                {statusLabel[connectionState]}
              </Label>

              <Button onClick={handleReconnect}>Reconnect</Button>
            </div>
          </>
        ) : connectionState === "idle" ? (
          <>
            <div className="flex flex-col items-center justify-center mt-56 gap-3">
              <SpinnerLoader />
              <Label className="font-bold">
                {statusLabel[connectionState]}
              </Label>
            </div>
          </>
        ) : connectionState === "lostconnection" ? (
          <>
            <div className="flex flex-col items-center justify-center mt-56 gap-3">
              {/* <SpinnerLoader /> */}

              <Label className="font-bold">
                {statusLabel[connectionState]}
              </Label>
              {/* <Button>Reconnect</Button> */}
              <Button onClick={handleReconnect}>Reconnect</Button>
            </div>
          </>
        ) : (
          <div>
            <h2 className="text-xl font-bold mb-4">🎥 Live Stream Viewer</h2>

            <div className="border rounded-md w-fit">
              {imageUrl && (
                <img
                  src={imageUrl}
                  onLoad={() => {
                    if (
                      prevImageUrlRef.current &&
                      prevImageUrlRef.current !== imageUrl
                    ) {
                      URL.revokeObjectURL(prevImageUrlRef.current);
                    }
                    prevImageUrlRef.current = imageUrl;
                  }}
                  alt="Live stream"
                  className="max-w-full h-auto rounded"
                />
              )}
            </div>
            {!imageUrl && (
              <div className="flex items-center justify-center ">
                <div className="flex items-center justify-center p-10 border rounded-lg text-gray-500 italic  w-fit min-h-[250px]">
                  Waiting for image stream...
                </div>{" "}
              </div>
            )}
          </div>
        )}
      </div>
      <Dialog open={showHelpDialog} onOpenChange={setShowHelpDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Live Stream Help</DialogTitle>
            <DialogDescription>
              <p>
                This panel shows a live feed from the selected employee. If the
                stream stops, you can click "Reconnect" or go back to reselect a
                user.
              </p>
              <p className="mt-2">
                The live stream will automatically disconnect after 3 minutes
                due to limited server resources. You can reconnect manually
                using the Reconnect button. This feature is currently in
                beta—expect occasional disconnections or slow streaming.
              </p>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}
