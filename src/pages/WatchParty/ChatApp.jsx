import React, { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import { useLocation } from "react-router-dom";
import { EllipsisVerticalIcon } from '@heroicons/react/24/solid';
import EmojiPicker from 'emoji-picker-react';
import {Smile} from 'lucide-react';
// import Poll from "./poll";
import { useAuthStore } from "../../store/authStore";

const socket = io("ws://localhost:8000");

const ChatApp = ({ room, onClose }) => {
  const [name,setName]=useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [isUsersVisible, setIsUsersVisible] = useState(false);
  const [activity, setActivity] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const [showPollCreator,setShowPollCreator]=useState(false);

  const [polls, setPolls] = useState([]);
  const [newQuestion, setNewQuestion] = useState("");
  const [newOptions, setNewOptions] = useState([""]);
  const [selectedOptions, setSelectedOptions] = useState({}); // key: pollIndex, value: selectedIdx
  const [hasVoted, setHasVoted] = useState({});
  const {user}=useAuthStore();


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
    console.log("Hello");
    if (newQuestion.trim() && newOptions.every(opt => opt.trim())) {
      const newPoll = {
        question: newQuestion,
        options: [...newOptions],
        votes: newOptions.map(() => 0),
      };
      socket.emit("createPoll",newPoll);
     
      setShowPollCreator(false);
      setNewQuestion("");
      setNewOptions([""]);
    }
  };


  const handleVote = (pollIdx, optionIdx) => {
    // Check if the user has already voted for this poll
    if (hasVoted[pollIdx]) return;

    setSelectedOptions({
      ...selectedOptions,
      [pollIdx]: optionIdx,
    });

    // Mark the poll as voted by this user
    setHasVoted({
      ...hasVoted,
      [pollIdx]: true,
    });
    socket.emit("votePoll", { pollIdx, optionIdx } );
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
                <button
                  onClick={() => {
                    setShowPollCreator(true);
                    toggleDropdown();
                  }}
                  className="w-full text-left px-4 py-2 text-white hover:bg-gray-700"
                >
                  Create Poll
                </button>

              </div>
            )}
          </div>
        </div>
        {isUsersVisible &&
          <div className="p-3 border-t border-gray-800 bg-gray-900 text-gray-300">
            <UserList users={users} />

          </div>}


        {showPollCreator && (
          <div className="bg-gray-800 p-4 rounded-lg my-4 text-white">
            <input
              type="text"
              placeholder="Poll question"
              className="w-full p-2 mb-2 rounded text-black"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
            />
            {newOptions.map((opt, idx) => (
              <input
                key={idx}
                type="text"
                placeholder={`Option ${idx + 1}`}
                className="w-full p-2 mb-2 rounded text-black"
                value={opt}
                onChange={(e) => {
                  const updated = [...newOptions];
                  updated[idx] = e.target.value;
                  setNewOptions(updated);
                }}
              />
            ))}
            <button
              className="bg-blue-600 px-3 py-1 rounded mr-2"
              onClick={() => setNewOptions([...newOptions, ""])}
            >
              + Add Option
            </button>
            <button
              className="bg-green-600 px-3 py-1 rounded"
              onClick={handleAddPoll}
            >
              Create Poll
            </button>
          </div>

        )}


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

               
                <span className="text-xs text-gray-400 mt-1">{msg.time}</span>
              </div>
            );
          })}


          {polls && (
            polls.map((poll, pollIdx) => (
              <div
                key={pollIdx}
                className="bg-gray-900 p-4 rounded-lg my-6 text-white shadow-md"
              >
                <h3 className="font-bold text-lg mb-3">{poll.question}</h3>
                <ul>
                  {poll.options.map((opt, idx) => {
                    const isSelected = selectedOptions[pollIdx] === idx;
                    const totalVotes = poll.votes.reduce((acc, votes) => acc + votes, 0); // Total votes
                    const optionVotes = poll.votes[idx];
                    const percentage = totalVotes > 0 ? (optionVotes / totalVotes) * 100 : 0; // Percentage of total votes

                    return (
                      <li
                        key={idx}
                        className={`flex justify-between items-center py-2 ${isSelected ? "bg-purple-800" : "bg-gray-800"
                          } px-3 rounded`}
                      >
                        
                        <span>{opt}</span>
                        <div>
                          <button
                            className={`px-3 py-1 text-sm rounded ${!isSelected && !hasVoted[pollIdx]
                              ? "bg-purple-600 hover:bg-purple-700"
                                : ""
                              }`}
                            onClick={() => handleVote(pollIdx, idx)}
                            disabled={hasVoted[pollIdx]} // Disable if the user has voted
                          >
                            {!isSelected && !hasVoted[pollIdx] && ("Vote") }
                          </button>
                        </div>

                        
                        <div className="w-full mt-2 bg-gray-600 rounded-full h-2">
                          
                          <div
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm m-2">{percentage}%</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}



        </div>


        {activity && (
          <p className="text-sm text-gray-400 px-4 pb-2">{activity}</p>
        )}


        <form
          onSubmit={sendMessage}
          className="flex p-3 border-t border-gray-800 bg-gray-900"
        >
          {showEmojiPicker && (
            <div className="absolute bottom-36">
              <EmojiPicker
                theme="dark"
                onEmojiClick={(emojiData) => setMessage((prev) => prev + emojiData.emoji)}
              />
            </div>
          )}

          <div className="flex w-full">
            <button
              type="button"
              onClick={() => setShowEmojiPicker((prev) => !prev)}
              className="mr-2 text-xl px-3 py-1 rounded-lg hover:bg-gray-800"
            >
              <Smile/>
            </button>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={() => socket.emit("activity", name)}
              placeholder="Type your message..."
              className="flex-1 p-2 border border-gray-700 rounded-lg bg-gray-950 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 w-full"
              required
            />
            <button
              type="submit"
              className="ml-3 bg-purple-600 text-white px-5 py-2 rounded-lg hover:bg-purple-700 transition duration-200 shadow-md"
            >
              Send
            </button>
          </div>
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

// const RoomList = ({ rooms }) => (
//   <p className="room-list">
//     <em>Active Rooms:</em> {rooms.join(", ")}
//   </p>
// );

export default ChatApp;
