import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import AOS from "aos";
import "aos/dist/aos.css";
import { X, MapIcon as LogIn, Users, Lock, Video } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AgoraRTC from "agora-rtc-sdk-ng";
import useAgoraStore from "../store/agoraStore";
import { useAuthStore } from "../store/authStore";
import { useRoomStore } from "../store/roomStore";
import toast from "react-hot-toast";

const APP_ID = import.meta.env.VITE_APP_ID;

function JoinRoom({ onClose }) {
  const [password, setPassword] = useState("");
  const [room, setRoom] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const {
    client,
    localTracks,
    setLocalTracks,
    setRemoteUsers,
    setJoined,
    joined,
  } = useAgoraStore();
  const { channelName, token, uid, joinRoom } = useRoomStore();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    client.on("user-published", async (user, mediaType) => {
      await client.subscribe(user, mediaType);
      if (mediaType === "video") {
        const remoteStreamId = `remote-stream-${user.uid}`;
        setTimeout(() => {
          const remoteStreamElement = document.getElementById(remoteStreamId);
          if (remoteStreamElement) {
            user.videoTrack.play(remoteStreamElement);
          }
        }, 500);
      }
      setRemoteUsers(user, "add");
    });

    client.on("user-unpublished", (user) => {
      setRemoteUsers(user, "remove");
    });

    return () => {
      client.off("user-published");
      client.off("user-unpublished");
    };
  }, [client, setRemoteUsers]);

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate("/login");
      toast.error("You have to login first");
      onClose();
      return;
    }
    if (joined) return toast.error("Already in a room!");
    if (!room.trim()) return toast.error("Room ID is required");

    setIsLoading(true);

    try {
      // 🔹 1. Get token and channel from store
      const data = await joinRoom(room, password);
      const { token, channelName, uid } = data.room;

      // 🔹 2. Join Agora with the new token + channel
      await client.join(APP_ID, channelName, token, uid || null);

      // 🔹 3. Setup local tracks
      localTracks.forEach((track) => {
        track.stop();
        track.close();
      });

      const [micTrack, camTrack] =
        await AgoraRTC.createMicrophoneAndCameraTracks();
      setLocalTracks([micTrack, camTrack]);

      setTimeout(() => {
        camTrack.play("local-stream");
      }, 500);

      await client.publish([micTrack, camTrack]);
      setJoined(true);

      // 🔹 4. Navigate after short delay
      setTimeout(() => {
        navigate(`/join-chat-room?name=${user.name}&room=${channelName}`);
        onClose();
      }, 1000);
    } catch (error) {
      console.error("Join Room Error:", error);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to join the room. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };


  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
  }, []);

  return (
    <div className="min-h-screen bg-background text-text">
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-md"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-surface border border-primary/20 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden"
        >
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary-dark/10 rounded-full -ml-12 -mb-12 blur-xl"></div>
          
          {/* Modal Header */}
          <div className="bg-gradient-to-r from-primary/20 to-primary-dark/20 p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-surface-light/10 backdrop-blur-sm"></div>
            <div className="relative flex justify-between items-center">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <div className="bg-primary/20 p-2 rounded-lg">
                  <Video className="text-primary" />
                </div>
                <span>Join Watch Party</span>
              </h2>
              <button
                onClick={onClose}
                className="text-text-secondary hover:text-text transition-colors bg-surface-light/30 rounded-full p-1 hover:bg-surface-light/50"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          <div className="p-8 space-y-6 relative">
            {/* Room ID */}
            <div className="space-y-2">
              <label className="block text-sm font-medium mb-1 flex items-center gap-2">
                <Users size={16} className="text-primary" />
                <span>Room ID</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="Enter room ID or paste invite link"
                  className="w-full bg-surface-light/30 border border-primary/20 rounded-lg p-3 pl-4 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all duration-300"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none opacity-0">
                  <Users size={16} className="text-primary/70" />
                </div>
              </div>
            </div>

            {/* Password (Optional) */}
            <div className="space-y-2">
              <label className="block text-sm font-medium mb-1 flex items-center gap-2">
                <Lock size={16} className="text-primary" />
                <span>Password</span>
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter room password (if required)"
                  className="w-full bg-surface-light/30 border border-primary/20 rounded-lg p-3 pl-4 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all duration-300"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none opacity-0">
                  <Lock size={16} className="text-primary/70" />
                </div>
              </div>
            </div>

            <div className="text-sm text-text-secondary bg-primary/5 p-4 rounded-lg border border-primary/10 flex items-start gap-3">
              <div className="text-primary mt-1">
                <LogIn size={16} />
              </div>
              <p>Need an invite link? Ask your friend to share their room details with you!</p>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="border-t border-surface-light/30 p-6 bg-surface-light/20">
            <div className="flex gap-4">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 rounded-lg border border-surface-light hover:bg-surface-light/50 transition-colors font-medium"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={isLoading}
                onClick={handleJoin}
                className="flex-1 bg-gradient-to-r from-primary to-primary-dark text-white px-4 py-3 rounded-lg font-semibold shadow-lg hover:shadow-primary/30 transition-all duration-300 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Joining...</span>
                  </>
                ) : (
                  'Join Room'
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default JoinRoom;







// import React, { useEffect, useState } from "react";
// import { motion } from "framer-motion";
// import AOS from "aos";
// import "aos/dist/aos.css";
// import { X, MapIcon as LogIn } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import AgoraRTC from "agora-rtc-sdk-ng";
// import useAgoraStore from "../store/agoraStore";
// import { useAuthStore } from "../store/authStore";
// import { useRoomStore } from "../store/roomStore";
// import toast from "react-hot-toast";

// const APP_ID = import.meta.env.VITE_APP_ID;

// function JoinRoom({ onClose }) {
//   const [password, setPassword] = useState("");
//   const [room, setRoom] = useState("");

//   const navigate = useNavigate();

//   const {
//     client,
//     localTracks,
//     setLocalTracks,
//     setRemoteUsers,
//     setJoined,
//     joined,
//   } = useAgoraStore();
//   const { channelName, token, uid, joinRoom } = useRoomStore();
//   const { isAuthenticated, user } = useAuthStore();

//   useEffect(() => {
//     client.on("user-published", async (user, mediaType) => {
//       await client.subscribe(user, mediaType);
//       if (mediaType === "video") {
//         const remoteStreamId = `remote-stream-${user.uid}`;
//         setTimeout(() => {
//           const remoteStreamElement = document.getElementById(remoteStreamId);
//           if (remoteStreamElement) {
//             user.videoTrack.play(remoteStreamElement);
//           }
//         }, 500);
//       }
//       setRemoteUsers(user, "add");
//     });

//     client.on("user-unpublished", (user) => {
//       setRemoteUsers(user, "remove");
//     });

//     return () => {
//       client.off("user-published");
//       client.off("user-unpublished");
//     };
//   }, [client, setRemoteUsers]);

//   const handleJoin = async (e) => {
//     e.preventDefault();
//     if (!isAuthenticated) {
//       navigate("/login");
//       toast.error("You have to login first");
//       onClose();
//       return;
//     }
//     if (joined) return toast.error("Already in a room!");

//     try {
//       // 🔹 1. Get token and channel from store
//       const data = await joinRoom(room, password);
//       const { token, channelName, uid } = data.room;

//       // 🔹 2. Join Agora with the new token + channel
//       await client.join(APP_ID, channelName, token, uid || null);

//       // 🔹 3. Setup local tracks
//       localTracks.forEach((track) => {
//         track.stop();
//         track.close();
//       });

//       const [micTrack, camTrack] =
//         await AgoraRTC.createMicrophoneAndCameraTracks();
//       setLocalTracks([micTrack, camTrack]);

//       setTimeout(() => {
//         camTrack.play("local-stream");
//       }, 500);

//       await client.publish([micTrack, camTrack]);
//       setJoined(true);

//       // 🔹 4. Navigate after short delay
//       setTimeout(() => {
//         navigate(`/join-chat-room?name=${user.name}&room=${channelName}`);
//         onClose();
//       }, 1000);
//     } catch (error) {
//       console.error("Join Room Error:", error);
//       toast.error(
//         error.response?.data?.message ||
//           error.message ||
//           "Failed to join the room. Please try again."
//       );
//     }
//   };


//   useEffect(() => {
//     AOS.init({ duration: 1000, once: true });
//   }, []);

//   return (
//     <div className="min-h-screen bg-background text-text">
//       <div className="fixed inset-0 flex items-center justify-center z-50">
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           exit={{ opacity: 0 }}
//           onClick={onClose}
//           className="absolute inset-0 bg-black/60 backdrop-blur-sm"
//         />
//         <motion.div
//           initial={{ opacity: 0, scale: 0.9, y: 20 }}
//           animate={{ opacity: 1, scale: 1, y: 0 }}
//           exit={{ opacity: 0, scale: 0.9, y: 20 }}
//           className="relative bg-surface border border-primary/20 rounded-xl shadow-2xl max-w-md w-full mx-4 overflow-hidden"
//         >
//           {/* Modal Header */}
//           <div className="bg-gradient-to-r from-primary/10 to-primary-dark/10 p-6">
//             <div className="flex justify-between items-center">
//               <h2 className="text-2xl font-bold flex items-center gap-2">
//                 <LogIn className="text-primary" />
//                 Join Watch Party
//               </h2>
//               <button
//                 onClick={onClose}
//                 className="text-text-secondary hover:text-text transition-colors"
//               >
//                 <X size={24} />
//               </button>
//             </div>
//           </div>

//           <div className="p-6 space-y-6">
//             {/* Room ID */}
//             <div>
//               <label className="block text-sm font-medium mb-2">Room ID</label>
//               <input
//                 type="text"
//                 value={room}
//                 onChange={(e) => setRoom(e.target.value)}
//                 placeholder="Enter room ID or paste invite link"
//                 className="w-full bg-surface-light border border-primary/30 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
//               />
//             </div>

//             {/* Password (Optional) */}
//             <div>
//               <label className="block text-sm font-medium mb-2">Password</label>
//               <input
//                 type="password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 placeholder="enter your password"
//                 className="w-full bg-surface-light border border-primary/30 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
//               />
//             </div>

//             <div className="text-sm text-text-secondary">
//               <p>Need an invite link? Ask your friend to share it with you!</p>
//             </div>
//           </div>

//           {/* Modal Footer */}
//           <div className="border-t border-surface-light p-6">
//             <div className="flex gap-4">
//               <button
//                 onClick={onClose}
//                 className="flex-1 px-4 py-3 rounded-lg border border-surface-light hover:bg-surface-light transition-colors"
//               >
//                 Cancel
//               </button>
//               <motion.button
//                 whileHover={{ scale: 1.02 }}
//                 whileTap={{ scale: 0.98 }}
//                 onClick={handleJoin} // Calls the joinStream function
//                 className="flex-1 bg-gradient-to-r from-primary to-primary-dark text-white px-4 py-3 rounded-lg font-semibold shadow-lg hover:shadow-primary/20 transition-all duration-300"
//               >
//                 Join Room
//               </motion.button>
//             </div>
//           </div>
//         </motion.div>
//       </div>
//     </div>
//   );
// }

// export default JoinRoom;
