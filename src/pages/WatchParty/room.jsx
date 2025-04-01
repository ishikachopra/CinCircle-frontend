import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import VideoApp from "./VideoStream";
import ChatApp from "./ChatApp";
import { FiMessageSquare } from "react-icons/fi";

const Room = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const room = queryParams.get("room") || "default-room";

  const [isChatVisible, setIsChatVisible] = useState(true);

  const toggleChat = () => {
    setIsChatVisible((prev) => !prev);
  };

  return (
    <div className="flex mt-2 relative h-screen">
      <div className={`flex-grow ${isChatVisible ? "w-2/3" : "w-full"}`}>
        <VideoApp room={room} />
      </div>
          {/* Chat Section (Always in DOM but hidden when not visible) */}
          <div className={`w-1/3 flex-grow ${isChatVisible ? "" : "hidden"}`}>
              <ChatApp room={room} onClose={toggleChat} />
          </div>
      {!isChatVisible && (
        <button
          className="fixed bottom-4 right-4 bg-blue-500 text-white p-4 rounded-full shadow-lg hover:bg-blue-600 transition"
          onClick={toggleChat}
        >
          <FiMessageSquare size={24} />
        </button>
      )}
    </div>
  );
};

export default Room;
