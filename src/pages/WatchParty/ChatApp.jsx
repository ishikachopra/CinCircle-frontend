
import React, { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import { useLocation } from "react-router-dom";
import { EllipsisVerticalIcon } from "@heroicons/react/24/solid";
import EmojiPicker from "emoji-picker-react";
import { Smile, Users, Send, PlusCircle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";

const socket = io("ws://localhost:8000");

const ChatApp = ({ room, onClose }) => {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [isUsersVisible, setIsUsersVisible] = useState(false);
  const [activity, setActivity] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [polls, setPolls] = useState([]);
  const [newQuestion, setNewQuestion] = useState("");
  const [newOptions, setNewOptions] = useState([""]);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [hasVoted, setHasVoted] = useState({});
  const { user } = useAuthStore();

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
      socket.disconnect();
      socket.off("message");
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
    socket.on("newPoll", (activePolls) => {
      setPolls(activePolls);
    });

    socket.on("pollUpdate", (activePolls) => {
      setPolls(activePolls);
    });

    return () => {
      socket.off("newPoll");
      socket.off("pollUpdate");
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (name && message && room) {
      socket.emit("message", { name, text: message });
      setMessage("");
      setShowEmojiPicker(false);
    }
  };

  const handleShowUsers = () => {
    setIsUsersVisible(!isUsersVisible);
  };

  const toggleDropdown = () => {
    setIsDropdownVisible(!isDropdownVisible);
  };

  const scrollToBottom = () => {
    if (chatDisplayRef.current) {
      chatDisplayRef.current.scrollTop = chatDisplayRef.current.scrollHeight;
    }
  };

  const handleAddPoll = () => {
    if (newQuestion.trim() && newOptions.every((opt) => opt.trim())) {
      const newPoll = {
        question: newQuestion,
        options: [...newOptions],
        votes: newOptions.map(() => 0),
      };
      socket.emit("createPoll", newPoll);

      setShowPollCreator(false);
      setNewQuestion("");
      setNewOptions([""]);
    }
  };

  const handleVote = (pollIdx, optionIdx) => {
    if (hasVoted[pollIdx]) return;

    setSelectedOptions({
      ...selectedOptions,
      [pollIdx]: optionIdx,
    });

    setHasVoted({
      ...hasVoted,
      [pollIdx]: true,
    });
    socket.emit("votePoll", { pollIdx, optionIdx });
  };

  return (
    <main className="bg-gradient-to-b from-gray-900 to-black min-h-screen p-4 flex items-center justify-center">
      <div className="flex flex-col h-[90vh] w-full max-w-3xl mx-auto bg-gray-900 shadow-2xl rounded-2xl border border-purple-900/50 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white py-4 px-6 text-lg font-bold rounded-t-lg shadow-md flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="h-3 w-3 rounded-full bg-green-400 animate-pulse"></div>
            <span>Chat Room: {room}</span>
          </div>
          <div className="relative">
            <button
              onClick={toggleDropdown}
              className="p-2 hover:bg-black/20 rounded-full transition-colors"
            >
              <EllipsisVerticalIcon className="w-6 h-6 cursor-pointer" />
            </button>

            {/* Dropdown Menu */}
            {isDropdownVisible && (
              <div className="absolute right-0 mt-2 bg-gray-800 border border-purple-800/50 rounded-md shadow-lg w-48 z-10 font-normal text-base overflow-hidden">
                <button
                  onClick={() => {
                    onClose();
                    toggleDropdown();
                  }}
                  className="w-full text-left px-4 py-3 text-white hover:bg-purple-900/50 transition-colors flex items-center space-x-2"
                >
                  <span>Close Chat</span>
                </button>
                <button
                  onClick={() => {
                    handleShowUsers();
                    toggleDropdown();
                  }}
                  className="w-full text-left px-4 py-3 text-white hover:bg-purple-900/50 transition-colors flex items-center space-x-2"
                >
                  <Users size={16} />
                  <span>Show Users</span>
                </button>
                <button
                  onClick={() => {
                    setShowPollCreator(true);
                    toggleDropdown();
                  }}
                  className="w-full text-left px-4 py-3 text-white hover:bg-purple-900/50 transition-colors flex items-center space-x-2"
                >
                  <PlusCircle size={16} />
                  <span>Create Poll</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {isUsersVisible && (
          <div className="p-4 border-t border-purple-900/30 bg-gray-900/80 text-gray-300 backdrop-blur-sm">
            <UserList users={users} />
          </div>
        )}

        {showPollCreator && (
          <div className="bg-gray-800/90 p-6 rounded-lg mx-4 my-4 text-white shadow-lg border border-purple-700/30 backdrop-blur-sm">
            <h3 className="text-xl mb-4 font-medium text-purple-200">
              Create a Poll
            </h3>
            <input
              type="text"
              placeholder="Poll question"
              className="w-full p-3 mb-4 rounded-lg text-white bg-gray-900/80 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
            />

            <div className="space-y-3 mb-4">
              {newOptions.map((opt, idx) => (
                <input
                  key={idx}
                  type="text"
                  placeholder={`Option ${idx + 1}`}
                  className="w-full p-3 rounded-lg text-white bg-gray-900/80 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                  value={opt}
                  onChange={(e) => {
                    const updated = [...newOptions];
                    updated[idx] = e.target.value;
                    setNewOptions(updated);
                  }}
                />
              ))}
            </div>

            <div className="flex justify-between">
              <button
                className="bg-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-md flex items-center space-x-1"
                onClick={() => setNewOptions([...newOptions, ""])}
              >
                <PlusCircle size={16} />
                <span>Add Option</span>
              </button>
              <button
                className="bg-purple-600 px-5 py-2 rounded-lg hover:bg-purple-700 transition-colors shadow-md"
                onClick={handleAddPoll}
              >
                Create Poll
              </button>
            </div>
          </div>
        )}

        <div
          className="flex-1 overflow-y-auto p-5 space-y-5 text-white bg-gray-950 bg-opacity-95"
          ref={chatDisplayRef}
          style={{ scrollBehavior: "smooth" }}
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
                ? "bg-gray-800/70 text-gray-200 border-l-4 border-yellow-500"
                : msg.name === name
                ? "bg-gradient-to-r from-purple-700 to-indigo-600 text-white"
                : "bg-gray-800/80 text-white border border-gray-700/50";

            let nameBg =
              msg.name === "Admin"
                ? "bg-yellow-600/80 text-white"
                : msg.name === name
                ? "bg-indigo-800/90 text-white"
                : "bg-gray-700/90 text-white";

            return (
              <div
                key={index}
                className={`flex flex-col ${alignmentClass} max-w-[80%] ${
                  msg.name === name
                    ? "ml-auto"
                    : msg.name === "Admin"
                    ? "mx-auto"
                    : "mr-auto"
                }`}
              >
                <div className={`rounded-2xl shadow-lg ${messageBg}`}>
                  {msg.name !== "Admin" && (
                    <div
                      className={`px-4 py-2 text-sm font-semibold rounded-t-2xl ${nameBg} flex items-center`}
                    >
                      <div className="w-2 h-2 rounded-full bg-green-400 mr-2"></div>
                      {msg.name}
                    </div>
                  )}
                  <p className="text-sm px-4 py-3 leading-relaxed">
                    {msg.text}
                  </p>
                </div>
                <span className="text-xs text-gray-400 mt-1 px-2">
                  {msg.time}
                </span>
              </div>
            );
          })}

          {polls &&
            polls.map((poll, pollIdx) => (
              <div
                key={pollIdx}
                className="bg-gray-900/90 p-6 rounded-xl my-6 text-white shadow-lg border border-purple-800/30"
              >
                <h3 className="font-bold text-xl mb-4 text-purple-200">
                  {poll.question}
                </h3>
                <ul className="space-y-3">
                  {poll.options.map((opt, idx) => {
                    const isSelected = selectedOptions[pollIdx] === idx;
                    const totalVotes = poll.votes.reduce(
                      (acc, votes) => acc + votes,
                      0
                    );
                    const optionVotes = poll.votes[idx];
                    const percentage =
                      totalVotes > 0 ? (optionVotes / totalVotes) * 100 : 0;

                    return (
                      <li
                        key={idx}
                        className={`py-3 px-4 ${
                          isSelected ? "bg-purple-900/70" : "bg-gray-800/70"
                        } rounded-lg border ${
                          isSelected ? "border-purple-500" : "border-gray-700"
                        } hover:border-purple-400 transition-colors`}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">{opt}</span>
                          {!hasVoted[pollIdx] && (
                            <button
                              className={`px-4 py-1.5 text-sm rounded-full ${
                                !isSelected && !hasVoted[pollIdx]
                                  ? "bg-purple-600 hover:bg-purple-700 transition-colors"
                                  : "bg-gray-700"
                              }`}
                              onClick={() => handleVote(pollIdx, idx)}
                              disabled={hasVoted[pollIdx]}
                            >
                              {!isSelected && !hasVoted[pollIdx] && "Vote"}
                            </button>
                          )}
                        </div>

                        <div className="w-full mt-2 bg-gray-700 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`${
                              isSelected ? "bg-purple-500" : "bg-indigo-500"
                            } h-2.5 rounded-full transition-all duration-700 ease-in-out`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-sm text-gray-400">
                            {optionVotes} vote{optionVotes !== 1 ? "s" : ""}
                          </span>
                          <span className="text-sm font-medium">
                            {percentage.toFixed(1)}%
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="text-sm text-gray-400 mt-4 text-right">
                  Total votes: {poll.votes.reduce((acc, v) => acc + v, 0)}
                </div>
              </div>
            ))}
        </div>

        {activity && (
          <div className="text-sm text-purple-300 px-4 py-2 bg-gray-900/50 italic flex items-center">
            <div className="w-2 h-2 rounded-full bg-purple-500 mr-2 animate-pulse"></div>
            {activity}
          </div>
        )}

        <form
          onSubmit={sendMessage}
          className="flex p-4 border-t border-purple-900/30 bg-gray-900"
        >
          {showEmojiPicker && (
            <div className="absolute bottom-36 z-10 shadow-2xl">
              <EmojiPicker
                theme="dark"
                onEmojiClick={(emojiData) =>
                  setMessage((prev) => prev + emojiData.emoji)
                }
              />
            </div>
          )}

          <div className="flex w-full items-center">
            <button
              type="button"
              onClick={() => setShowEmojiPicker((prev) => !prev)}
              className="mr-3 p-2.5 rounded-full hover:bg-purple-900/30 text-purple-300 transition-colors"
            >
              <Smile size={20} />
            </button>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={() => socket.emit("activity", name)}
              placeholder="Type your message..."
              className="flex-1 p-3 border border-gray-700/50 rounded-full bg-gray-800/70 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all shadow-inner"
              required
            />
            <button
              type="submit"
              className="ml-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-full hover:from-purple-700 hover:to-indigo-700 transition-all shadow-md flex items-center"
            >
              <Send size={18} className="mr-1" />
              Send
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

const UserList = ({ users }) => (
  <div className="flex items-center">
    <Users size={18} className="mr-2 text-purple-400" />
    <span className="text-purple-200 font-medium mr-2">Online Users:</span>
    <div className="flex flex-wrap">
      {users.map((user, index) => (
        <span
          key={index}
          className="px-2 py-1 bg-purple-900/30 rounded-full text-sm mr-2 mb-2 flex items-center"
        >
          <div className="w-2 h-2 bg-green-400 rounded-full mr-1.5"></div>
          {user.name}
        </span>
      ))}
    </div>
  </div>
);

export default ChatApp;






// import React, { useEffect, useState, useRef } from "react";
// import io from "socket.io-client";
// import { useLocation } from "react-router-dom";
// import { EllipsisVerticalIcon } from '@heroicons/react/24/solid';
// import EmojiPicker from 'emoji-picker-react';
// import {Smile} from 'lucide-react';
// // import Poll from "./poll";
// import { useAuthStore } from "../../store/authStore";

// const socket = io("ws://localhost:8000");

// const ChatApp = ({ room, onClose }) => {
//   const [name,setName]=useState("");
//   const [message, setMessage] = useState("");
//   const [messages, setMessages] = useState([]);
//   const [users, setUsers] = useState([]);
//   const [rooms, setRooms] = useState([]);
//   const [isDropdownVisible, setIsDropdownVisible] = useState(false);
//   const [isUsersVisible, setIsUsersVisible] = useState(false);
//   const [activity, setActivity] = useState("");
//   const [showEmojiPicker, setShowEmojiPicker] = useState(false);

//   const [showPollCreator,setShowPollCreator]=useState(false);

//   const [polls, setPolls] = useState([]);
//   const [newQuestion, setNewQuestion] = useState("");
//   const [newOptions, setNewOptions] = useState([""]);
//   const [selectedOptions, setSelectedOptions] = useState({}); // key: pollIndex, value: selectedIdx
//   const [hasVoted, setHasVoted] = useState({});
//   const {user}=useAuthStore();


//   const chatDisplayRef = useRef(null);
//   const location = useLocation();

//   useEffect(() => {
//     if (!socket.connected) {
//       socket.connect();
//     }

//     socket.on("message", (message) => {
//       console.log("Received message:", message);
//     });

//     return () => {
//       socket.disconnect();
//       socket.off("message");
//     };
//   }, []);

//   useEffect(() => {
//     const queryParams = new URLSearchParams(location.search);
//     const userName = queryParams.get("name");

//     if (userName && room) {
//       setName(userName);
//       socket.emit("enterRoom", { name: userName, room });
//     }

//     socket.on("message", (data) => {
//       setActivity("");
//       setMessages((prev) => [...prev, data]);
//       scrollToBottom();
//     });

//     socket.on("activity", (name) => {
//       setActivity(`${name} is typing...`);
//       setTimeout(() => setActivity(""), 3000);
//     });

//     socket.on("userList", ({ users }) => {
//       setUsers(users);
//     });

//     socket.on("roomList", ({ rooms }) => {
//       setRooms(rooms);
//     });

//     return () => {
//       socket.off("message");
//       socket.off("activity");
//       socket.off("userList");
//       socket.off("roomList");
//     };
//   }, [location.search, room]);

//   useEffect(() => {
//     socket.on("newPoll", (activePolls) => {
//       setPolls(activePolls);
//     });

//     socket.on("pollUpdate", (activePolls) => {
//       setPolls(activePolls);
//     });

//     return () => {
//       socket.off("newPoll");
//       socket.off("pollUpdate");
//     };
//   }, []);


//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   const sendMessage = (e) => {
//     e.preventDefault();
//     if (name && message && room) {
//       socket.emit("message", { name, text: message });
//       setMessage("");
//       setShowEmojiPicker(false);
//     }
//   };

//   const handleShowUsers = () => {
//     setIsUsersVisible(!isUsersVisible);  
//   };

//   const toggleDropdown = () => {
//     setIsDropdownVisible(!isDropdownVisible);
//   };

//   const scrollToBottom = () => {
//     if (chatDisplayRef.current) {
//       chatDisplayRef.current.scrollTop = chatDisplayRef.current.scrollHeight;
//     }
//   };

//   const handleAddPoll = () => {
//     console.log("Hello");
//     if (newQuestion.trim() && newOptions.every(opt => opt.trim())) {
//       const newPoll = {
//         question: newQuestion,
//         options: [...newOptions],
//         votes: newOptions.map(() => 0),
//       };
//       socket.emit("createPoll",newPoll);
     
//       setShowPollCreator(false);
//       setNewQuestion("");
//       setNewOptions([""]);
//     }
//   };


//   const handleVote = (pollIdx, optionIdx) => {
//     // Check if the user has already voted for this poll
//     if (hasVoted[pollIdx]) return;

//     setSelectedOptions({
//       ...selectedOptions,
//       [pollIdx]: optionIdx,
//     });

//     // Mark the poll as voted by this user
//     setHasVoted({
//       ...hasVoted,
//       [pollIdx]: true,
//     });
//     socket.emit("votePoll", { pollIdx, optionIdx } );
//   };





//   return (
//     <main>
//       <div className="flex flex-col h-full w-full max-w-3xl mx-auto bg-gray-900 shadow-lg rounded-lg border border-gray-800">
        
//         {/* Header */}
//         <div className="bg-gray-800 text-white py-4 px-6 text-lg font-bold rounded-t-lg shadow-md flex justify-between items-center">
//           <span>Chat Room: {room}</span>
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
//                 <button
//                   onClick={() => {
//                     setShowPollCreator(true);
//                     toggleDropdown();
//                   }}
//                   className="w-full text-left px-4 py-2 text-white hover:bg-gray-700"
//                 >
//                   Create Poll
//                 </button>

//               </div>
//             )}
//           </div>
//         </div>
//         {isUsersVisible &&
//           <div className="p-3 border-t border-gray-800 bg-gray-900 text-gray-300">
//             <UserList users={users} />

//           </div>}


//         {showPollCreator && (
//           <div className="bg-gray-800 p-4 rounded-lg my-4 text-white">
//             <input
//               type="text"
//               placeholder="Poll question"
//               className="w-full p-2 mb-2 rounded text-black"
//               value={newQuestion}
//               onChange={(e) => setNewQuestion(e.target.value)}
//             />
//             {newOptions.map((opt, idx) => (
//               <input
//                 key={idx}
//                 type="text"
//                 placeholder={`Option ${idx + 1}`}
//                 className="w-full p-2 mb-2 rounded text-black"
//                 value={opt}
//                 onChange={(e) => {
//                   const updated = [...newOptions];
//                   updated[idx] = e.target.value;
//                   setNewOptions(updated);
//                 }}
//               />
//             ))}
//             <button
//               className="bg-blue-600 px-3 py-1 rounded mr-2"
//               onClick={() => setNewOptions([...newOptions, ""])}
//             >
//               + Add Option
//             </button>
//             <button
//               className="bg-green-600 px-3 py-1 rounded"
//               onClick={handleAddPoll}
//             >
//               Create Poll
//             </button>
//           </div>

//         )}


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


//           {polls && (
//             polls.map((poll, pollIdx) => (
//               <div
//                 key={pollIdx}
//                 className="bg-gray-900 p-4 rounded-lg my-6 text-white shadow-md"
//               >
//                 <h3 className="font-bold text-lg mb-3">{poll.question}</h3>
//                 <ul>
//                   {poll.options.map((opt, idx) => {
//                     const isSelected = selectedOptions[pollIdx] === idx;
//                     const totalVotes = poll.votes.reduce((acc, votes) => acc + votes, 0); // Total votes
//                     const optionVotes = poll.votes[idx];
//                     const percentage = totalVotes > 0 ? (optionVotes / totalVotes) * 100 : 0; // Percentage of total votes

//                     return (
//                       <li
//                         key={idx}
//                         className={`flex justify-between items-center py-2 ${isSelected ? "bg-purple-800" : "bg-gray-800"
//                           } px-3 rounded`}
//                       >
                        
//                         <span>{opt}</span>
//                         <div>
//                           <button
//                             className={`px-3 py-1 text-sm rounded ${!isSelected && !hasVoted[pollIdx]
//                               ? "bg-purple-600 hover:bg-purple-700"
//                                 : ""
//                               }`}
//                             onClick={() => handleVote(pollIdx, idx)}
//                             disabled={hasVoted[pollIdx]} // Disable if the user has voted
//                           >
//                             {!isSelected && !hasVoted[pollIdx] && ("Vote") }
//                           </button>
//                         </div>

                        
//                         <div className="w-full mt-2 bg-gray-600 rounded-full h-2">
                          
//                           <div
//                             className="bg-green-500 h-2 rounded-full"
//                             style={{ width: `${percentage}%` }}
//                           ></div>
//                         </div>
//                         <span className="text-sm m-2">{percentage}%</span>
//                       </li>
//                     );
//                   })}
//                 </ul>
//               </div>
//             ))
//           )}



//         </div>


//         {activity && (
//           <p className="text-sm text-gray-400 px-4 pb-2">{activity}</p>
//         )}


//         <form
//           onSubmit={sendMessage}
//           className="flex p-3 border-t border-gray-800 bg-gray-900"
//         >
//           {showEmojiPicker && (
//             <div className="absolute bottom-36">
//               <EmojiPicker
//                 theme="dark"
//                 onEmojiClick={(emojiData) => setMessage((prev) => prev + emojiData.emoji)}
//               />
//             </div>
//           )}

//           <div className="flex w-full">
//             <button
//               type="button"
//               onClick={() => setShowEmojiPicker((prev) => !prev)}
//               className="mr-2 text-xl px-3 py-1 rounded-lg hover:bg-gray-800"
//             >
//               <Smile/>
//             </button>
//             <input
//               type="text"
//               value={message}
//               onChange={(e) => setMessage(e.target.value)}
//               onKeyPress={() => socket.emit("activity", name)}
//               placeholder="Type your message..."
//               className="flex-1 p-2 border border-gray-700 rounded-lg bg-gray-950 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 w-full"
//               required
//             />
//             <button
//               type="submit"
//               className="ml-3 bg-purple-600 text-white px-5 py-2 rounded-lg hover:bg-purple-700 transition duration-200 shadow-md"
//             >
//               Send
//             </button>
//           </div>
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













