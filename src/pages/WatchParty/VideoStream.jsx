import { useState, useEffect, useRef } from "react";
import useAgoraStore from "../../store/agoraStore";
// import useSocketStore from "../../store/socketStore";
import { socket } from "../../store/socketStore";
import "./vid.css";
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

  // const client = useSocketStore((state) => state.client);
  // const localTracks = useSocketStore((state) => state.localTracks);
  // const setLocalTracks = useSocketStore((state) => state.setLocalTracks);

  const navigate = useNavigate();

  // useEffect(() => {
  //   if (localTracks.length > 1) {
  //     const camTrack = localTracks[1];
  //     setTimeout(() => {
  //       camTrack.play("local-stream");
  //     }, 500);
  //   }
  // }, [localTracks]);

  useEffect(() => {
    socket.on("room-expired", async (data) => {
      console.log("Room expired:", data);

      // Stop video player
      if (videoRef.current) {
        videoRef.current.pause();
      }

      // Clean up Agora video + audio tracks
      if (localTracks.length) {
        for (let track of localTracks) {
          track.stop();
          track.close();
        }
      }

      // Leave Agora channel
      if (client) {
        try {
          await client.leave();
        } catch (err) {
          console.error("Error leaving Agora:", err);
        }
      }

      // Reset AGORA store
      setLocalTracks([]);
      setRemoteUsers({});
      setJoined(false);

      setShowUpgradeModal(true);
    });

    return () => {
      socket.off("room-expired");
    };
  }, []);

  useEffect(() => {
    socket.on("video-play", (currentTime) => {
      if (videoRef.current) {
        videoRef.current.currentTime = currentTime;
        videoRef.current.play();
      }
    });

    socket.on("video-pause", (currentTime) => {
      if (videoRef.current) {
        videoRef.current.currentTime = currentTime;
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
    console.log("selected movie : ", selectedMovie);
    if (video) {
      const handlePlay = () => {
        socket.emit("video-play", video.currentTime);
      };

      const handlePause = () => {
        socket.emit("video-pause", video.currentTime);
      };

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

    client.remoteUsers.forEach((user) => {
      handleUserJoined(user, "video");
    });

    return () => {
      client.off("user-published", handleUserJoined);
      client.off("user-unpublished", handleUserUnpublished);
      client.off("user-left", handleUserLeft);
    };
  }, [client]);

  useEffect(() => {
    if (localTracks.length > 1) {
      console.log("Playing Local Video...");
      setTimeout(() => {
        localTracks[1].play("local-stream");
      }, 500);
    }
  }, [localTracks]);

  useEffect(() => {
    Object.values(remoteUsers).forEach((user) => {
      if (user.videoTrack) {
        setTimeout(() => {
          let videoContainer = document.getElementById(`user-${user.uid}`);
          if (!videoContainer) {
            videoContainer = document.createElement("div");
            videoContainer.className = "video-container";
            videoContainer.id = `user-${user.uid}`;
            document
              .getElementById("video-streams")
              ?.appendChild(videoContainer);
          }
          user.videoTrack.play(videoContainer);
        }, 500);
      }
    });
  }, [remoteUsers]);


  const handleUserJoined = async (user, mediaType) => {
    console.log(`User ${user.uid} joined`);
    await client.subscribe(user, mediaType);
    setRemoteUsers((prevUsers) => ({ ...prevUsers, [user.uid]: user }));

    if (mediaType === "video" && user.videoTrack) {
      setTimeout(() => {
        let videoContainer = document.getElementById(`user-${user.uid}`);
        if (!videoContainer) {
          videoContainer = document.createElement("div");
          videoContainer.className = "video-container";
          videoContainer.id = `user-${user.uid}`;
          document.getElementById("video-streams")?.appendChild(videoContainer);
        }
        user.videoTrack.play(videoContainer);
      }, 500);
    }
  };

  const handleUserUnpublished = (user) => {
    console.log(`User ${user.uid} unpublished`);
    document.getElementById(`user-${user.uid}`)?.remove();
    setRemoteUsers((prevUsers) => {
      const updatedUsers = { ...prevUsers };
      delete updatedUsers[user.uid];
      return updatedUsers;
    });
  };

  const handleUserLeft = (user) => {
    setRemoteUsers((prevUsers) => {
      const updatedUsers = { ...prevUsers };
      delete updatedUsers[user.uid];
      return updatedUsers;
    });
    document.getElementById(`user-${user.uid}`)?.remove();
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

      <div className="w-full rounded-lg p-2 shadow-lg ">
        <video
          ref={videoRef}
          className="w-full rounded-lg shadow-lg flex flex-col justify-start items-start"
          controls
        >
          <source src={selectedMovie} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>

      <div
        id="stream-wrapper"
        className="flex flex-col items-center w-full max-w-4xl "
      >
        <div
          id="video-streams"
          className="flex flex-wrap gap-4 justify-center p-4"
        >
          <div
            id="local-stream"
            className="video-container h-64 bg-black border-2 border-blue-500 rounded-lg flex items-center justify-center"
          >
            {/* <p className="text-lg text-gray-300">Local Stream</p> */}
          </div>
        </div>
      </div>

      <div
        id="stream-controls"
        className="flex flex-wrap justify-center gap-4 mt-6 p-4"
      >
        <button
          onClick={leaveStream}
          className="bg-red-600 text-white px-6 py-2 rounded-full hover:bg-purple-700 transition shadow-lg shadow-purple-500/20"
        >
          <FaSignOutAlt className="text-white" />
        </button>
        <button
          onClick={toggleMic}
          className="bg-purple-600 text-white px-6 py-2 rounded-full hover:bg-purple-700 transition shadow-lg shadow-purple-500/20"
        >
          {micEnabled ? (
            <FaMicrophone className="text-white" />
          ) : (
            <FaMicrophoneSlash className="text-white" />
          )}
        </button>
        <button
          onClick={toggleCamera}
          className="bg-purple-600 text-white px-6 py-2 rounded-full hover:bg-purple-700 transition shadow-lg shadow-purple-500/20"
        >
          {videoEnabled ? (
            <FaVideo className="text-white" />
          ) : (
            <FaVideoSlash className="text-white" />
          )}
        </button>
      </div>
    </div>
  );
};

export default VideoApp;
