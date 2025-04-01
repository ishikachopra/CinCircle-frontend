import React from "react";
import { useLocation } from "react-router-dom";
import VideoApp from "./VideoStream";
import ChatApp from "./ChatApp";

const Room = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const room = queryParams.get("room") || "default-room";

    return (
        <div className="flex mt-16">
            <div className="flex-grow">
                <VideoApp room={room} />
            </div>
            <div className="flex-grow">
                <ChatApp room={room} />
            </div>
        </div>
    );
};

export default Room;
