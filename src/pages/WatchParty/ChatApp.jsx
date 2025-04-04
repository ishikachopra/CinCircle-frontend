import React, { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import { useLocation } from "react-router-dom";
import { EllipsisVerticalIcon } from '@heroicons/react/24/solid';

const socket = io("ws://localhost:8000");

const ChatApp = ({ room ,onClose}) => {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [isUsersVisible, setIsUsersVisible] = useState(false);
  const [activity, setActivity] = useState("");
  const chatDisplayRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    socket.on("message", (message) => {
      console.log("Received message:", message);
    });

    return () => {
      socket.off("message");
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const userName = queryParams.get("name");

    if (userName && room) {
      setName(userName);
      socket.emit("enterRoom", { name: userName, room });
    }

    socket.on("message", (data) => {
      setActivity("");
      setMessages((prev) => [...prev, data]);
      scrollToBottom();
    });

    socket.on("activity", (name) => {
      setActivity(`${name} is typing...`);
      setTimeout(() => setActivity(""), 3000);
    });

    socket.on("userList", ({ users }) => {
      setUsers(users);
    });

    socket.on("roomList", ({ rooms }) => {
      setRooms(rooms);
    });

    return () => {
      socket.off("message");
      socket.off("activity");
      socket.off("userList");
      socket.off("roomList");
    };
  }, [location.search, room]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (name && message && room) {
      socket.emit("message", { name, text: message });
      setMessage("");
    }
  };

  const handleShowUsers = () => {
    setIsUsersVisible(!isUsersVisible);  // Toggle users list visibility
  };

  const toggleDropdown = () => {
    setIsDropdownVisible(!isDropdownVisible);
  };

  const scrollToBottom = () => {
    if (chatDisplayRef.current) {
      chatDisplayRef.current.scrollTop = chatDisplayRef.current.scrollHeight;
    }
  };

  return (
    <main>
      <div className="flex flex-col h-full w-full max-w-3xl mx-auto bg-gray-900 shadow-lg rounded-lg border border-gray-800">
        {/* Header */}
        <div className="bg-gray-800 text-white py-4 px-6 text-lg font-bold rounded-t-lg shadow-md flex justify-between items-center">
          <span>Chat Room: {room}</span>
          <div className="relative">
            <EllipsisVerticalIcon
              onClick={toggleDropdown}
              className="w-6 h-6 cursor-pointer"
            />

            {/* Dropdown Menu */}
            {isDropdownVisible && (
              <div className="absolute right-0 mt-2 bg-gray-800 border border-gray-700 rounded-md shadow-lg w-40 z-10 font-normal text-base">
                <button
                  onClick={() => {
                    onClose();
                    toggleDropdown(); 
                  }}
                  className="w-full text-left px-4 py-2 text-white hover:bg-gray-700"
                >
                  Close Chat
                </button>
                <button
                  onClick={() => {
                    handleShowUsers();
                    toggleDropdown(); 
                  }}
                  className="w-full text-left px-4 py-2 text-white hover:bg-gray-700"
                >
                 Show Users
                </button>
              </div>
            )}
          </div>
        </div>
        {isUsersVisible && 
        <div className="p-3 border-t border-gray-800 bg-gray-900 text-gray-300">
         <UserList users={users} /> 
          
        </div>}
        {/* Messages Container */}
        <div
          className="flex-1 overflow-y-auto p-4 space-y-4 text-white bg-gray-950"
          ref={chatDisplayRef}
        >
          {messages.map((msg, index) => {
            let alignmentClass =
              msg.name === "Admin"
                ? "items-center"
                : msg.name === name
                ? "items-end"
                : "items-start";

            let messageBg =
              msg.name === "Admin"
                ? " text-white"
                : msg.name === name
                ? "bg-green-600 text-white"
                : "bg-gray-800 text-white";

            let nameBg =
              msg.name === "Admin"
                ? "bg-gray-600 text-white"
                : msg.name === name
                ? "bg-green-800 text-white"
                : "bg-gray-700 text-white";

            return (
              <div key={index} className={`flex flex-col ${alignmentClass}`}>
                {/* Name Highlight */}
                

                {/* Message Box */}
                <div
                  className={`pb-3 rounded-lg max-w-s shadow-md mt-1 ${messageBg}`}
                >
                    {msg.name != "Admin" && (
                  <div
                    className={`px-3 py-2 text-sm min-w-l font-semibold rounded-t-md ${nameBg}`}
                  >
                    {msg.name}
                  </div>
                )}
                  <p className="text-sm px-3 pt-2">{msg.text}</p>
                </div>

                {/* Timestamp */}
                <span className="text-xs text-gray-400 mt-1">{msg.time}</span>
              </div>
            );
          })}
        </div>


        {activity && (
          <p className="text-sm text-gray-400 px-4 pb-2">{activity}</p>
        )}


        <form
          onSubmit={sendMessage}
          className="flex p-3 border-t border-gray-800 bg-gray-900"
        >
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={() => socket.emit("activity", name)}
            placeholder="Type your message..."
            className="flex-1 p-2 border border-gray-700 rounded-lg bg-gray-950 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            required
          />
          <button
            type="submit"
            className="ml-3 bg-purple-600 text-white px-5 py-2 rounded-lg hover:bg-purple-700 transition duration-200 shadow-md"
          >
            Send
          </button>
        </form>
      </div>
    </main>
  );
};

const UserList = ({ users }) => (
  <p className="user-list">
    <em>USERS:</em> {users.map((user) => user.name).join(", ")}
  </p>
);

const RoomList = ({ rooms }) => (
  <p className="room-list">
    <em>Active Rooms:</em> {rooms.join(", ")}
  </p>
);

export default ChatApp;






// import React, { useEffect, useState, useRef } from "react";
// import io from "socket.io-client";
// import { useLocation } from "react-router-dom";
// import { EllipsisVerticalIcon } from '@heroicons/react/24/solid';
// import useSocketStore from "../../store/socketStore";
// import { useAuthStore } from "../../store/authStore";

// const socket = io("ws://localhost:8000");

// const ChatApp = () => {
 
//   const [message, setMessage] = useState("");
//   const [isDropdownVisible, setIsDropdownVisible] = useState(false);
//   const [isUsersVisible, setIsUsersVisible] = useState(false);
//   const [activity, setActivity] = useState("");
//   const chatDisplayRef = useRef(null);
//   const location = useLocation();

//   const { roomId, messages=[],usersList=[] }=useSocketStore();
//   const {user} =useAuthStore();

//   useEffect(() => {
//     if (!socket.connected) {
//       socket.connect();
//     }
//     console.log(messages);

//     socket.on("message", (message) => {
//       console.log("Received message:", message);
//     });

//     return () => {
//       socket.off("message");
//       socket.disconnect();
//     };
//   }, []);

//   useEffect(() => {
//     const queryParams = new URLSearchParams(location.search);
//     const userName = queryParams.get("name");

//     if (userName && roomId) {
//       socket.emit("enterRoom", { name: userName, room:roomId });
//     }

//     // Initialize Zustand socket listeners
//     const { initSocketListeners } = useSocketStore.getState();
//     initSocketListeners();

//     return () => {
//       socket.off("new-message");
//       socket.off("user-joined");
//       socket.off("user-left");
//       socket.off("update-room-list");
//     };
//   }, [location.search, roomId]);



//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   const sendMessage = (e) => {
//     e.preventDefault();
//     if (user.name && message && roomId) {
//       socket.emit("message", { name: user.name, text: message });
//       setMessage("");
//     }
//   };

//   const handleShowUsers = () => {
//     setIsUsersVisible(!isUsersVisible);  // Toggle users list visibility
//   };

//   const toggleDropdown = () => {
//     setIsDropdownVisible(!isDropdownVisible);
//   };

//   const scrollToBottom = () => {
//     if (chatDisplayRef.current) {
//       chatDisplayRef.current.scrollTop = chatDisplayRef.current.scrollHeight;
//     }
//   };

//   return (
//     <main>
//       <div className="flex flex-col h-full w-full max-w-3xl mx-auto bg-gray-900 shadow-lg rounded-lg border border-gray-800">
//         {/* Header */}
//         <div className="bg-gray-800 text-white py-4 px-6 text-lg font-bold rounded-t-lg shadow-md flex justify-between items-center">
//           <span>Chat Room: {roomId}</span>
//           <div className="relative">
//             <EllipsisVerticalIcon
//               onClick={toggleDropdown}
//               className="w-6 h-6 cursor-pointer"
//             />

//             {/* Dropdown Menu */}
//             {isDropdownVisible && (
//               <div className="absolute right-0 mt-2 bg-gray-800 border border-gray-700 rounded-md shadow-lg w-40 z-10 font-normal text-base">
//                 <button
//                   onClick={() => {
//                     onClose();
//                     toggleDropdown();
//                   }}
//                   className="w-full text-left px-4 py-2 text-white hover:bg-gray-700"
//                 >
//                   Close Chat
//                 </button>
//                 <button
//                   onClick={() => {
//                     handleShowUsers();
//                     toggleDropdown();
//                   }}
//                   className="w-full text-left px-4 py-2 text-white hover:bg-gray-700"
//                 >
//                   Show Users
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//         {isUsersVisible &&
//           <div className="p-3 border-t border-gray-800 bg-gray-900 text-gray-300">
//             <UserList users={usersList} />

//           </div>}
//         {/* Messages Container */}
//         <div
//           className="flex-1 overflow-y-auto p-4 space-y-4 text-white bg-gray-950"
//           ref={chatDisplayRef}
//         >
//           {messages.map((msg, index) => {
//             let alignmentClass =
//               msg.name === "Admin"
//                 ? "items-center"
//                 : msg.name === name
//                   ? "items-end"
//                   : "items-start";

//             let messageBg =
//               msg.name === "Admin"
//                 ? " text-white"
//                 : msg.name === name
//                   ? "bg-green-600 text-white"
//                   : "bg-gray-800 text-white";

//             let nameBg =
//               msg.name === "Admin"
//                 ? "bg-gray-600 text-white"
//                 : msg.name === name
//                   ? "bg-green-800 text-white"
//                   : "bg-gray-700 text-white";

//             return (
//               <div key={index} className={`flex flex-col ${alignmentClass}`}>

//                 <div
//                   className={`pb-3 rounded-lg max-w-s shadow-md mt-1 ${messageBg}`}
//                 >
//                   {msg.name != "Admin" && (
//                     <div
//                       className={`px-3 py-2 text-sm min-w-l font-semibold rounded-t-md ${nameBg}`}
//                     >
//                       {msg.name}
//                     </div>
//                   )}
//                   <p className="text-sm px-3 pt-2">{msg.text}</p>
//                 </div>

//                 <span className="text-xs text-gray-400 mt-1">{msg.time}</span>
//               </div>
//             );
//           })}
//         </div>


//         {activity && (
//           <p className="text-sm text-gray-400 px-4 pb-2">{activity}</p>
//         )}


//         <form
//           onSubmit={sendMessage}
//           className="flex p-3 border-t border-gray-800 bg-gray-900"
//         >
//           <input
//             type="text"
//             value={message}
//             onChange={(e) => setMessage(e.target.value)}
//             onKeyPress={() => socket.emit("activity", user.name)}
//             placeholder="Type your message..."
//             className="flex-1 p-2 border border-gray-700 rounded-lg bg-gray-950 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
//             required
//           />
//           <button
//             type="submit"
//             className="ml-3 bg-purple-600 text-white px-5 py-2 rounded-lg hover:bg-purple-700 transition duration-200 shadow-md"
//           >
//             Send
//           </button>
//         </form>
//       </div>
//     </main>
//   );
// };

// const UserList = ({ users }) => (
//   <p className="user-list">
//     <em>USERS:</em> {users.map((user) => user.name).join(", ")}
//   </p>
// );

// // const RoomList = ({ rooms }) => (
// //   <p className="room-list">
// //     <em>Active Rooms:</em> {rooms.join(", ")}
// //   </p>
// // );

// export default ChatApp;
