import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import AgoraRTC from "agora-rtc-sdk-ng";
import { Video, Users, X, Lock, CheckCircle, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AOS from "aos";

import useAgoraStore from "../store/agoraStore";
import { useAuthStore } from "../store/authStore";
import { useRoomStore } from "../store/roomStore";

const APP_ID = import.meta.env.VITE_APP_ID;

// eslint-disable-next-line react/prop-types
function JoinRoom({ onClose }) {
  const [room, setRoom] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isPrivateRoom, setIsPrivateRoom] = useState(null);
  const [isCheckingRoom, setIsCheckingRoom] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [joinButtonDisabled, setJoinButtonDisabled] = useState(true);

  const navigate = useNavigate();

  const { client, setLocalTracks, setJoined, joined } = useAgoraStore();
  const { joinRoom, checkRoom } = useRoomStore();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    AOS.init({ duration: 800, once: true });
  }, []);

  useEffect(() => {
    // Whenever room changes, disable join until rechecked
    setJoinButtonDisabled(true);
    setIsPrivateRoom(null);
    setPassword("");
  }, [room]);

  // ✅ Handle Check Room
  const handleCheckRoom = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error("Please login first");
      navigate("/login");
      onClose();
      return;
    }

    if (!room.trim()) {
      toast.error("Room ID is required");
      return;
    }

    if (joined) {
      toast.error("You are already in a room!");
      return;
    }

    setIsCheckingRoom(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    try {
      const isPrivate = await checkRoom(room);
      setIsPrivateRoom(isPrivate);
      setJoinButtonDisabled(false);
    } catch (err) {
      setIsPrivateRoom(null);
      toast.error("Room not found!");
      console.error(err);
    } finally {
      setIsCheckingRoom(false);
    }
  };

  // ✅ Handle Join Room
  const handleJoin = async () => {
    if (isPrivateRoom && !password.trim()) {
      toast.error("Password is required");
      return;
    }

    setIsLoading(true);
    try {
      const data = await joinRoom(room, isPrivateRoom ? password : null);
      const { token, channelName, uid } = data.room;

      await client.join(APP_ID, channelName, token, uid || null);

      const [micTrack, camTrack] =
        await AgoraRTC.createMicrophoneAndCameraTracks();
      setLocalTracks([micTrack, camTrack]);

      camTrack.play("local-stream");
      await client.publish([micTrack, camTrack]);
      setJoined(true);

      toast.success("Joined successfully!");
      navigate(`/join-chat-room?name=${user.name}&room=${channelName}`);
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to join the room");
    } finally {
      setIsLoading(false);
    }
  };

  const resetRoomState = () => {
    setIsPrivateRoom(null);
    setPassword("");
  };

  return (
    <div className="min-h-screen bg-background text-text">
      <div className="fixed inset-0 flex items-center justify-center z-50">
        {/* Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/70 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-surface border border-primary/20 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-primary/20 to-primary-dark/20 p-6 flex justify-between items-center">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <div className="bg-primary/20 p-2 rounded-lg">
                <Video className="text-primary" />
              </div>
              <span>Join a Room</span>
            </h2>
            <button
              onClick={onClose}
              className="text-text-secondary hover:text-text transition-colors bg-surface-light/30 rounded-full p-1 hover:bg-surface-light/50"
            >
              <X size={24} />
            </button>
          </div>

          {/* Content */}
          <div className="p-8 space-y-6">
            {/* Room ID Input */}
            <form onSubmit={handleCheckRoom} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 flex items-center gap-2">
                  <Users size={16} className="text-primary" />
                  <span>Room ID</span>
                </label>
                <div className="w-full flex gap-2">
                  <input
                    type="text"
                    value={room}
                    onChange={(e) => {
                      setRoom(e.target.value);
                      resetRoomState();
                      setJoinButtonDisabled(true);
                    }}
                    placeholder="Enter room ID"
                    className=" bg-surface-light/30 border border-primary/20 rounded-lg p-3 pl-4 focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all duration-300"
                  />
                  <motion.button
                    type="submit"
                    disabled={isCheckingRoom}
                    className="bg-gradient-to-r from-primary to-primary-dark text-white px-4 py-3 rounded-lg font-semibold shadow-lg hover:shadow-primary/30 transition-all duration-300 flex justify-center items-center gap-2"
                  >
                    {isCheckingRoom ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Checking...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle size={18} />
                        <span>Check Room</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </form>

            {/* Password Input for Private Room */}
            {isPrivateRoom && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <label className="block text-sm font-medium mb-1 flex items-center gap-2">
                  <Lock size={16} className="text-primary" />
                  <span>Password</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-surface-light/30 border border-primary/20 rounded-lg p-3 pl-4 pr-10 focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all duration-300"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-primary transition"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Join Button */}

            <motion.button
              onClick={handleJoin}
              disabled={joinButtonDisabled || isLoading}
              className={`w-full px-4 py-3 rounded-lg font-semibold shadow-lg flex justify-center items-center gap-2 transition-all duration-300
    ${
      joinButtonDisabled || isLoading
        ? "bg-purple-400 text-gray-100 cursor-not-allowed opacity-70"
        : "bg-gradient-to-r from-primary to-primary-dark text-white hover:shadow-primary/30 hover:scale-[1.02]"
    }`}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Joining...</span>
                </>
              ) : (
                "Join Room"
              )}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default JoinRoom;

// --- IGNORE ---
// import { useState, useEffect } from "react";
// import { motion } from "framer-motion";
// import AgoraRTC from "agora-rtc-sdk-ng";
// import { Video, Users, X, Lock } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import toast from "react-hot-toast";
// import AOS from "aos";

// import useAgoraStore from "../store/agoraStore";
// import { useAuthStore } from "../store/authStore";
// import { useRoomStore } from "../store/roomStore";

// const APP_ID = import.meta.env.VITE_APP_ID;

// // eslint-disable-next-line react/prop-types
// function JoinRoom({ onClose }) {
//   const [room, setRoom] = useState("");
//   const [password, setPassword] = useState("");
//   const [step, setStep] = useState(1);
//   const [isPrivateRoom, setIsPrivateRoom] = useState(false);
//   const [isCheckingRoom, setIsCheckingRoom] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);

//   const navigate = useNavigate();

//   const { client, setLocalTracks, setJoined, joined } = useAgoraStore();
//   const { joinRoom, checkRoom } = useRoomStore();
//   const { isAuthenticated, user } = useAuthStore();

//   useEffect(() => {
//     AOS.init({ duration: 800, once: true });
//   }, []);

//   // ✅ Step 1: check room type
//   const handleNext = async (e) => {
//     e.preventDefault();

//     if (!isAuthenticated) {
//       toast.error("Please login first");
//       navigate("/login");
//       onClose();
//       return;
//     }

//     if (!room.trim()) {
//       toast.error("Room ID is required");
//       return;
//     }

//     if (joined) {
//       toast.error("You are already in a room!");
//       return;
//     }

//     setIsCheckingRoom(true);
//     try {
//       const isPrivate = await checkRoom(room);
//       setIsPrivateRoom(isPrivate);
//       setStep(2);
//       toast.success(isPrivate ? "Private room detected" : "Public room found");
//     } catch (err) {
//       toast.error("Room not found!");
//       console.log(err);
//     } finally {
//       setIsCheckingRoom(false);
//     }
//   };

//   // ✅ Step 2: join the room
//   const handleJoin = async () => {
//     if (isPrivateRoom && !password.trim()) {
//       toast.error("Password is required");
//       return;
//     }

//     setIsLoading(true);
//     try {
//       const data = await joinRoom(room, isPrivateRoom ? password : null);
//       const { token, channelName, uid } = data.room;

//       await client.join(APP_ID, channelName, token, uid || null);

//       const [micTrack, camTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
//       setLocalTracks([micTrack, camTrack]);

//       camTrack.play("local-stream");
//       await client.publish([micTrack, camTrack]);
//       setJoined(true);

//       toast.success("Joined successfully!");
//       navigate(`/join-chat-room?name=${user.name}&room=${channelName}`);
//       onClose();
//     } catch (err) {
//       console.error(err);
//       toast.error(err.response?.data?.message || "Failed to join the room");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleBack = () => {
//     setStep(1);
//     setPassword("");
//     setIsPrivateRoom(false);
//   };

//   return (
//     <div className="min-h-screen bg-background text-text">
//       <div className="fixed inset-0 flex items-center justify-center z-50">
//         {/* Overlay */}
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           className="absolute inset-0 bg-black/70 backdrop-blur-md"
//           onClick={onClose}
//         />

//         {/* Modal */}
//         <motion.div
//           initial={{ opacity: 0, scale: 0.9, y: 20 }}
//           animate={{ opacity: 1, scale: 1, y: 0 }}
//           exit={{ opacity: 0, scale: 0.9, y: 20 }}
//           className="relative bg-surface border border-primary/20 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden"
//         >
//           {/* Header */}
//           <div className="bg-gradient-to-r from-primary/20 to-primary-dark/20 p-6 flex justify-between items-center">
//             <h2 className="text-2xl font-bold flex items-center gap-3">
//               <div className="bg-primary/20 p-2 rounded-lg">
//                 <Video className="text-primary" />
//               </div>
//               <span>{step === 1 ? "Enter Room ID" : "Confirm & Join"}</span>
//             </h2>
//             <button
//               onClick={onClose}
//               className="text-text-secondary hover:text-text transition-colors bg-surface-light/30 rounded-full p-1 hover:bg-surface-light/50"
//             >
//               <X size={24} />
//             </button>
//           </div>

//           {/* Content */}
//           <div className="p-8 space-y-6">
//             {step === 1 ? (
//               <form onSubmit={handleNext} className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium mb-1 flex items-center gap-2">
//                     <Users size={16} className="text-primary" />
//                     <span>Room ID</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={room}
//                     onChange={(e) => setRoom(e.target.value)}
//                     placeholder="Enter room ID"
//                     className="w-full bg-surface-light/30 border border-primary/20 rounded-lg p-3 pl-4 focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all duration-300"
//                   />
//                 </div>

//                 <motion.button
//                   type="submit"
//                   disabled={isCheckingRoom}
//                   className="w-full bg-gradient-to-r from-primary to-primary-dark text-white px-4 py-3 rounded-lg font-semibold shadow-lg hover:shadow-primary/30 transition-all duration-300 flex justify-center items-center gap-2"
//                 >
//                   {isCheckingRoom ? (
//                     <>
//                       <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//                       <span>Checking Room...</span>
//                     </>
//                   ) : (
//                     "Next"
//                   )}
//                 </motion.button>
//               </form>
//             ) : (
//               <>
//                 <div className="text-sm text-text-secondary bg-primary/5 p-4 rounded-lg border border-primary/10">
//                   {isPrivateRoom ? (
//                     <p>This is a private room. Please enter the password below to join.</p>
//                   ) : (
//                     <p>This room is public. Click below to join directly.</p>
//                   )}
//                 </div>

//                 {isPrivateRoom && (
//                   <div>
//                     <label className="block text-sm font-medium mb-1 flex items-center gap-2">
//                       <Lock size={16} className="text-primary" />
//                       <span>Password</span>
//                     </label>
//                     <input
//                       type="password"
//                       value={password}
//                       onChange={(e) => setPassword(e.target.value)}
//                       placeholder="Enter password"
//                       className="w-full bg-surface-light/30 border border-primary/20 rounded-lg p-3 pl-4 focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all duration-300"
//                     />
//                   </div>
//                 )}

//                 <div className="flex items-center gap-3">
//                   <motion.button
//                     onClick={handleBack}
//                     className="flex-1 border border-primary text-primary px-4 py-3 rounded-lg font-semibold hover:bg-primary/10 transition-all duration-300"
//                   >
//                     Back
//                   </motion.button>

//                   <motion.button
//                     disabled={isLoading}
//                     onClick={handleJoin}
//                     className="flex-1 bg-gradient-to-r from-primary to-primary-dark text-white px-4 py-3 rounded-lg font-semibold shadow-lg hover:shadow-primary/30 transition-all duration-300 flex items-center justify-center gap-2"
//                   >
//                     {isLoading ? (
//                       <>
//                         <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//                         <span>Joining...</span>
//                       </>
//                     ) : (
//                       "Join Room"
//                     )}
//                   </motion.button>
//                 </div>
//               </>
//             )}
//           </div>
//         </motion.div>
//       </div>
//     </div>
//   );
// }

// export default JoinRoom;

// Older version:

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
