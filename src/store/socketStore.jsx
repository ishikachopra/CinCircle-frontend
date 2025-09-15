// src/socket.js
import { io } from "socket.io-client";

// Create ONE socket instance that is reused everywhere
export const socket = io("ws://localhost:8000", {
  autoConnect: false, // prevent auto-connecting multiple times
  transports: ["websocket"], // force websockets (optional, reduces duplicate polling connections)
});

// Optional helper to safely connect
export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
  }
};




// import { create } from 'zustand';
// import { persist } from 'zustand/middleware';
// import AgoraRTC from 'agora-rtc-sdk-ng';
// import io from 'socket.io-client';

// const APP_ID = "e8dcd3eea8a34a20830c4c0975e18fd5";
// const TOKEN = "007eJxTYPA413hTTiVsDX+t+/rX6tWtRWLfTpjsTdCW/H+0JjHTQV2BIdUiJTnFODU10SLR2CTRyMDC2CDZJNnA0tw01dAiLcX08Kp36Q2BjAyCJX+ZGRkgEMRnYSjKz89lYAAALGcfpQ==";

// const socket = io('ws://localhost:8000');
// const agoraClient = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

// const useSocketStore = create(
//     persist(
//         (set, get) => ({
//             socket: socket,
//             joined: false,
//             roomId: null,
//             messages: [],
//             usersList: [],
//             roomList: [],
//             client: agoraClient,
//             localTracks: [],
//             remoteUsers: {},

//             setRoomId: (id) => set({ roomId: id }),

//             handleJoin: async (room, name,password,isAuthenticated, onClose, navigate, toast) => {
//                 const { client, joined, localTracks, setLocalTracks } = get();

//                 if (!isAuthenticated) {
//                     navigate("/login");
//                     toast.error("You have to login first");
//                     onClose();
//                     return;
//                 }
//                 if (joined) return toast.error("Already in a room!");

//                 try {
//                     await client.join(APP_ID, room, TOKEN, null);

//                     localTracks.forEach((track) => {
//                         track.stop();
//                         track.close();
//                     });

//                     const [micTrack, camTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
//                     setLocalTracks([micTrack, camTrack]);

//                     set({ roomId: room, joined: true });

//                     // setTimeout(() => {
//                     //     camTrack.play("local-stream");
//                     // }, 500);
//                     if (room && password) {
//                             setTimeout(() => {
//                               navigate(`/join-chat-room?name=${name}&room=${room}`);
//                               onClose();
//                             }
//                         )}
//                 } catch (error) {
//                     console.error("Error joining room:", error);
//                     toast.error("Failed to join room");
//                 }
//             },

//             setJoined: (status) => set({ joined: status }),

//             addMessage: (message) => set((state) => ({
//                 messages: [...state.messages, message],
//             })),

//             clearMessages: () => set({ messages: [] }),

//             removeUserFromList: (uid) => set((state) => ({
//                 usersList: state.usersList.filter(user => user.uid !== uid),
//             })),

//             setRoomList: (rooms) => set({ roomList: rooms }),

//             setLocalTracks: (tracks) => set({ localTracks: [...tracks] }),

//             setRemoteUsers: (user, action) => {
//                 set((state) => {
//                     const updatedUsers = { ...state.remoteUsers };
//                     if (action === 'add') {
//                         updatedUsers[user.uid] = user;
//                     } else if (action === 'remove') {
//                         delete updatedUsers[user.uid];
//                     }
//                     return { remoteUsers: updatedUsers };
//                 });
//             },

//             leaveCall: async () => {
//                 const { setJoined, socket, roomId, localTracks, client } = get();

//                 if (roomId) {
//                     socket.emit('leave-room', { roomId });
//                 }

//                 localTracks.forEach((track) => {
//                     track.stop();
//                     track.close();
//                 });

//                 set({ localTracks: [], remoteUsers: {}, joined: false, messages: [] });

//                 await client.leave();
//             },

//             initSocketListeners: () => {
//                 const { socket, addMessage, removeUserFromList } = get();

//                 socket.on('message', (message) => {
//                     addMessage(message);
//                 });

//                 socket.on('userList', ({users}) => {
//                     set({UsersList:users});
//                 });

//                 socket.on('disconnect', (uid) => {
//                     removeUserFromList(uid);
//                 });

//                 socket.on('roomList', ({rooms}) => {
//                     set({ roomList: rooms });
//                 });
//             },

//             sendMessage: (message) => {
//                 const { socket, roomId } = get();
//                 socket.emit('message', { roomId, message });
//             },
//         }),
//         {
//             name: "socket-store", // Local storage key
//             partialize: (state) => ({
//                 joined: state.joined,
//                 roomId: state.roomId,
//                 messages: state.messages,
//                 usersList: state.usersList,
//                 roomList: state.roomList,
//             }), // Persist only essential state
//         }
//     )
// );

// export default useSocketStore;
