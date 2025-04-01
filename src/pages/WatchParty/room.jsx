import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import VideoApp from "./VideoStream";
import ChatApp from "./ChatApp";

const Room = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const room = queryParams.get("room") || "default-room";

    const [isChatVisible, setIsChatVisible] = useState(true);

    // Function to close the chat
    const handleCloseChat = () => {
        setIsChatVisible(false);
    };

    return (
        <div className="flex mt-2">
            <div className="w-2/3 flex-grow">
                <VideoApp room={room} />
            </div>
            {isChatVisible && (
                <div className="w-1/3 flex-grow">
                    <ChatApp room={room} onClose={handleCloseChat} />
                </div>
            )}
        </div>
    );
};

export default Room;
