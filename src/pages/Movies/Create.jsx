 /* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import AOS from "aos";
import "aos/dist/aos.css";
import { Film, Lock, Globe, X } from "lucide-react";
import { useRoomStore } from "../../store/roomStore";
import useAgoraStore from "../../store/agoraStore";
import { useAuthStore } from "../../store/authStore";
import AgoraRTC from "agora-rtc-sdk-ng";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useMovieStore } from "../../store/movieStore";

const APP_ID = import.meta.env.VITE_APP_ID;

function CreateRoom({ onClose }) {
  const [roomName, setRoomName] = useState("");
  // const [isPrivate, setIsPrivate] = useState(true);
  const [password, setPassword] = useState("");
  // const [copied, setCopied] = useState(false);

  const { createRoom , isPrivate, setIsPrivate} = useRoomStore();
  const { client, localTracks, setLocalTracks, setJoined } = useAgoraStore();
  const { user ,isAuthenticated} = useAuthStore();
  const {selectedMovie} = useMovieStore();
  const navigate = useNavigate();

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
  }, []);

  const handleCreateRoom = async () => {
    console.log("SelectedMovie : ",selectedMovie._id);
    if (!isAuthenticated) {
      navigate("/login");
      toast.error("You have to login first");
      onClose();
      return;
    }
    if (!roomName.trim()) return toast.error("Please enter a room name");
    if (isPrivate && !password.trim()) return toast.error("Please enter a Password");

    try {
      
      const res = await createRoom(roomName, isPrivate ? password : "0000", selectedMovie._id);
      const { channelName } = res.room;
      const { token, uid } = res;

      await client.join(APP_ID, channelName, token, uid || null);

      localTracks.forEach((track) => {
        track.stop();
        track.close();
      });

      const [micTrack, camTrack] =
        await AgoraRTC.createMicrophoneAndCameraTracks();
      setLocalTracks([micTrack, camTrack]);

      setTimeout(() => camTrack.play("local-stream"), 500);

      await client.publish([micTrack, camTrack]);
      setJoined(true);

      toast.success("Room created successfully");
      setTimeout(() => {
        navigate(`/join-chat-room?name=${user.name}&room=${channelName}`);
        onClose();
      }, 1000);
    } catch (error) {
      console.error("Failed to create room:", error);
      toast.error("Failed to create room. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative bg-surface border border-primary/20 rounded-xl shadow-2xl max-w-md w-full mx-4 overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/10 to-primary-dark/10 p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Film className="text-primary" />
              Create Watch Party
            </h2>
            <button
              onClick={onClose}
              className="text-text-secondary hover:text-text transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Room Name */}
          <div>
            <label className="block text-sm font-medium mb-2">Room Name</label>
            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="Create room name"
              className="w-full bg-surface-light border border-primary/30 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* Password */}
          {isPrivate && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label className="block text-sm font-medium mb-2">
                Room Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create room password"
                className="w-full bg-surface-light border border-primary/30 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </motion.div>
          )}

          {/* Privacy Settings */}
          <div>
            <label className="block text-sm font-medium mb-4">Privacy</label>
            <div className="flex gap-4">
              <button
                onClick={() => setIsPrivate(true)}
                className={`flex-1 p-3 rounded-lg border ${
                  isPrivate
                    ? "border-primary bg-primary/10"
                    : "border-surface-light"
                } transition-all duration-300`}
              >
                <Lock className="mx-auto mb-2 text-primary" />
                <span className="text-sm">Private</span>
              </button>
              <button
                onClick={() => setIsPrivate(false)}
                className={`flex-1 p-3 rounded-lg border ${
                  !isPrivate
                    ? "border-primary bg-primary/10"
                    : "border-surface-light"
                } transition-all duration-300`}
              >
                <Globe className="mx-auto mb-2 text-primary" />
                <span className="text-sm">Public</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-surface-light p-6">
          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-lg border border-surface-light hover:bg-surface-light transition-colors"
            >
              Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCreateRoom}
              disabled={!roomName.trim()}
              className="flex-1 bg-gradient-to-r from-primary to-primary-dark text-white px-4 py-3 rounded-lg font-semibold shadow-lg hover:shadow-primary/20 transition-all duration-300 disabled:opacity-50"
            >
              Start Room
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default CreateRoom;
