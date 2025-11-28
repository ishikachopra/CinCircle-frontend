import { useState, useEffect, useRef } from "react";
import useAgoraStore from "../../store/agoraStore";
import { socket } from "../../store/socketStore";
import {
  FaMicrophone,
  FaMicrophoneSlash,
  FaVideo,
  FaVideoSlash,
  FaSignOutAlt,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useRoomStore } from "../../store/roomStore";
import { UpgradeModal } from "./upgrade";

const VideoApp = () => {
  const [remoteUsers, setRemoteUsers] = useState({});
  const [micEnabled, setMicEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const videoRef = useRef(null);
  const { selectedMovie } = useRoomStore();
  const { client, localTracks, setLocalTracks, setJoined } = useAgoraStore();
  const navigate = useNavigate();

  useEffect(() => {
    socket.on("room-expired", async (data) => {
      console.log("Room expired:", data);

      if (videoRef.current) videoRef.current.pause();

      if (localTracks.length) {
        for (let track of localTracks) {
          track.stop();
          track.close();
        }
      }

      if (client) {
        try {
          await client.leave();
        } catch (err) {
          console.error("Error leaving Agora:", err);
        }
      }

      setLocalTracks([]);
      setRemoteUsers({});
      setJoined(false);
      setShowUpgradeModal(true);
    });

    return () => socket.off("room-expired");
  }, []);

  useEffect(() => {
    socket.on("video-play", (t) => {
      if (videoRef.current) {
        videoRef.current.currentTime = t;
        videoRef.current.play();
      }
    });

    socket.on("video-pause", (t) => {
      if (videoRef.current) {
        videoRef.current.currentTime = t;
        videoRef.current.pause();
      }
    });

    return () => {
      socket.off("video-play");
      socket.off("video-pause");
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      const handlePlay = () => socket.emit("video-play", video.currentTime);
      const handlePause = () => socket.emit("video-pause", video.currentTime);

      video.addEventListener("play", handlePlay);
      video.addEventListener("pause", handlePause);

      return () => {
        video.removeEventListener("play", handlePlay);
        video.removeEventListener("pause", handlePause);
      };
    }
  }, []);

  useEffect(() => {
    client.on("user-published", handleUserJoined);
    client.on("user-unpublished", handleUserUnpublished);
    client.on("user-left", handleUserLeft);

    client.remoteUsers.forEach((user) => handleUserJoined(user, "video"));

    return () => {
      client.off("user-published", handleUserJoined);
      client.off("user-unpublished", handleUserUnpublished);
      client.off("user-left", handleUserLeft);
    };
  }, [client]);

  useEffect(() => {
    if (localTracks.length > 1) {
      setTimeout(() => localTracks[1].play("local-stream"), 500);
    }
  }, [localTracks]);

  useEffect(() => {
    Object.values(remoteUsers).forEach((user) => {
      if (user.videoTrack) {
        setTimeout(() => {
          let container = document.getElementById(`user-${user.uid}`);

          if (!container) {
            container = document.createElement("div");
            container.id = `user-${user.uid}`;

            // Tailwind replacement for .video-container
            container.className =
              "w-[300px] h-[230px] bg-black flex justify-center items-center " +
              "border-[3px] border-[#646cff] rounded-[10px] overflow-hidden " +
              "shadow-[0_4px_10px_rgba(0,0,0,0.3)] " +
              "transition-transform transition-shadow duration-300 " +
              "hover:scale-105 hover:shadow-[0_6px_15px_rgba(0,0,0,0.5)] " +
              "md:w-[300px] md:h-[230px] w-full h-auto";

            document.getElementById("video-streams")?.appendChild(container);
          }

          user.videoTrack.play(container);
        }, 500);
      }
    });
  }, [remoteUsers]);

  const handleUserJoined = async (user, mediaType) => {
    await client.subscribe(user, mediaType);
    setRemoteUsers((prev) => ({ ...prev, [user.uid]: user }));
  };

  const handleUserUnpublished = (user) => {
    document.getElementById(`user-${user.uid}`)?.remove();
    setRemoteUsers((prev) => {
      const updated = { ...prev };
      delete updated[user.uid];
      return updated;
    });
  };

  const handleUserLeft = (user) => {
    document.getElementById(`user-${user.uid}`)?.remove();
    setRemoteUsers((prev) => {
      const updated = { ...prev };
      delete updated[user.uid];
      return updated;
    });
  };

  const leaveStream = async () => {
    for (let track of localTracks) {
      track.stop();
      track.close();
    }

    setLocalTracks([]);
    setRemoteUsers({});
    await client.leave();
    setJoined(false);
    navigate("/");
  };

  const toggleMic = async () => {
    if (localTracks.length > 0) {
      await localTracks[0].setEnabled(!micEnabled);
      setMicEnabled(!micEnabled);
    }
  };

  const toggleCamera = async () => {
    if (localTracks.length > 1) {
      await localTracks[1].setEnabled(!videoEnabled);
      setVideoEnabled(!videoEnabled);
    }
  };

  return (
    <div className="bg-black text-white min-h-screen flex flex-col items-center">
      {showUpgradeModal && (
        <UpgradeModal
          onUpgrade={() => navigate("/#subscription")}
          onClose={() => navigate("/")}
        />
      )}

      <div className="w-full rounded-lg p-2 shadow-lg">
        <video ref={videoRef} className="w-full rounded-lg shadow-lg" controls>
          <source src={selectedMovie} type="video/mp4" />
        </video>
      </div>

      <div
        id="stream-wrapper"
        className="flex flex-col items-center w-full max-w-4xl gap-[20px]"
      >
        <div
          id="video-streams"
          className="flex flex-wrap gap-[15px] justify-center p-[20px] lg:p-[2px]"
        >
          <div
            id="local-stream"
            className="w-[300px] h-[230px] bg-black flex justify-center items-center 
              border-[2px] border-[#646cff] rounded-[10px] overflow-hidden 
              shadow-[0_4px_10px_rgba(0,0,0,0.3)]
              transition-transform transition-shadow duration-300
              hover:scale-105 hover:shadow-[0_6px_15px_rgba(0,0,0,0.5)]
              md:w-[300px] md:h-[230px] w-full h-auto"
          ></div>
        </div>
      </div>

      <div
        id="stream-controls"
        className="mt-[15px] flex gap-[10px] flex-wrap justify-center p-4"
      >
        <button
          onClick={leaveStream}
          className="bg-red-600 text-white px-6 py-2 rounded-full hover:bg-purple-700 transition shadow-lg shadow-purple-500/20"
        >
          <FaSignOutAlt />
        </button>

        <button
          onClick={toggleMic}
          className="bg-purple-600 text-white px-6 py-2 rounded-full hover:bg-purple-700 transition shadow-lg shadow-purple-500/20"
        >
          {micEnabled ? <FaMicrophone /> : <FaMicrophoneSlash />}
        </button>

        <button
          onClick={toggleCamera}
          className="bg-purple-600 text-white px-6 py-2 rounded-full hover:bg-purple-700 transition shadow-lg shadow-purple-500/20"
        >
          {videoEnabled ? <FaVideo /> : <FaVideoSlash />}
        </button>
      </div>
    </div>
  );
};

export default VideoApp;
