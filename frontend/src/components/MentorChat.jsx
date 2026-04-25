// FILE: frontend/src/components/MentorChat.jsx

import { useEffect, useState } from "react";
import axios from "axios";
import { FaCircle, FaArrowRight, FaTimes } from "react-icons/fa";

export default function MentorChat() {
  const [alumni, setAlumni] = useState([]);
  const [selectedAlumnus, setSelectedAlumnus] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [messageType, setMessageType] = useState("text");
  const [doubtCategory, setDoubtCategory] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [showMeetingSchedule, setShowMeetingSchedule] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);

  const doubtCategories = [
    "DSA & Coding",
    "System Design",
    "Interview Preparation",
    "Career Advice",
    "Technical Skills",
    "Other"
  ];

  // Get current user
  const currentUser = JSON.parse(localStorage.getItem("user")) || {};

  // Fetch alumni list
  useEffect(() => {
    const fetchAlumni = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/chat/alumni",
          { withCredentials: true }
        );
        setAlumni(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching alumni:", err);
        setAlumni([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAlumni();
  }, []);

  // Fetch messages when alumni is selected
  useEffect(() => {
    if (!selectedAlumnus) return;

    const fetchMessages = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/chat/${selectedAlumnus._id}`,
          { withCredentials: true }
        );
        setMessages(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching messages:", err);
        setMessages([]);
      }
    };

    fetchMessages();
    
    // Refresh every 3 seconds
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [selectedAlumnus]);

  // Send message
  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !selectedAlumnus) return;

    setSendingMessage(true);
    try {
      const payload = {
        recipientId: selectedAlumnus._id,
        message: inputMessage,
        messageType: messageType
      };

      if (messageType === "doubt") {
        payload.doubtCategory = doubtCategory;
      }

      if (messageType === "meeting_request" && meetingDate) {
        payload.meetingProposedDate = new Date(meetingDate).toISOString();
      }

      const res = await axios.post(
        "http://localhost:5000/api/chat/send",
        payload,
        { withCredentials: true }
      );

      setMessages([...messages, res.data]);
      setInputMessage("");
      setMessageType("text");
      setDoubtCategory("");
      setMeetingDate("");
      setShowMeetingSchedule(false);
    } catch (err) {
      console.error("Error sending message:", err);
      alert("Failed to send message: " + (err.response?.data?.msg || err.message));
    } finally {
      setSendingMessage(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p className="text-gray-600 mt-4">Loading mentors...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-[calc(100vh-200px)] gap-6">
        {/* Alumni List Sidebar */}
        <div className="w-80 bg-white rounded-2xl shadow-lg p-6 overflow-y-auto">
          <h2 className="text-2xl font-bold text-indigo-700 mb-6">
            🗣️ Available Mentors
          </h2>

          {alumni.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No mentors available</p>
          ) : (
            <div className="space-y-3">
              {alumni.map((alum) => (
                <div
                  key={alum._id}
                  onClick={() => setSelectedAlumnus(alum)}
                  className={`p-4 rounded-xl cursor-pointer transition duration-300 ${
                    selectedAlumnus?._id === alum._id
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg"
                      : "bg-gray-50 hover:bg-indigo-50 border-2 border-gray-200 hover:border-indigo-300"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <FaCircle className={`text-xs ${selectedAlumnus?._id === alum._id ? 'text-green-300' : 'text-green-500'}`} />
                    <h3 className="font-semibold text-lg">{alum.name}</h3>
                  </div>
                  <p className={`text-sm ${selectedAlumnus?._id === alum._id ? 'text-indigo-100' : 'text-gray-600'}`}>
                    {alum.jobRole}
                  </p>
                  <p className={`text-xs ${selectedAlumnus?._id === alum._id ? 'text-indigo-200' : 'text-gray-500'}`}>
                    @ {alum.company}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chat Area */}
        {selectedAlumnus ? (
          <div className="flex-1 bg-white rounded-2xl shadow-lg flex flex-col">
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-2xl flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold">{selectedAlumnus.name}</h2>
                <p className="text-indigo-100">
                  {selectedAlumnus.jobRole} at {selectedAlumnus.company}
                </p>
              </div>
              <button
                onClick={() => setSelectedAlumnus(null)}
                className="text-2xl hover:scale-110 transition"
              >
                <FaTimes />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p className="text-center">
                    No messages yet. Start the conversation! 💬
                  </p>
                </div>
              ) : (
                messages.map((msg, index) => (
                  <div
                    key={msg._id || index}
                    className={`flex ${
                      msg.senderId._id === currentUser.id
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-xs p-4 rounded-2xl ${
                        msg.senderId._id === currentUser.id
                          ? "bg-indigo-600 text-white rounded-br-none"
                          : "bg-white text-gray-800 border-2 border-gray-200 rounded-bl-none"
                      }`}
                    >
                      <p className="text-sm font-medium mb-1">
                        {msg.senderId.name}
                      </p>
                      <p className="break-words">{msg.message}</p>

                      {msg.messageType === "doubt" && (
                        <p className={`text-xs mt-2 opacity-75 ${msg.senderId._id === currentUser.id ? 'text-indigo-100' : 'text-gray-600'}`}>
                          📚 Category: {msg.doubtCategory}
                        </p>
                      )}

                      {msg.messageType === "meeting_request" && (
                        <p className={`text-xs mt-2 opacity-75 ${msg.senderId._id === currentUser.id ? 'text-indigo-100' : 'text-gray-600'}`}>
                          📅 Meeting: {new Date(msg.meetingProposedDate).toLocaleDateString()}
                        </p>
                      )}

                      <p className={`text-xs mt-2 ${msg.senderId._id === currentUser.id ? 'text-indigo-200' : 'text-gray-500'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Message Input Area */}
            <div className="border-t-2 border-gray-200 p-6 bg-white rounded-b-2xl">
              {/* Message Type Selector */}
              <div className="flex gap-2 mb-4 flex-wrap">
                <button
                  onClick={() => {
                    setMessageType("text");
                    setShowMeetingSchedule(false);
                  }}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    messageType === "text"
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  💬 Chat
                </button>
                <button
                  onClick={() => {
                    setMessageType("doubt");
                    setShowMeetingSchedule(false);
                  }}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    messageType === "doubt"
                      ? "bg-yellow-500 text-white shadow-lg"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  ❓ Ask Doubt
                </button>
                <button
                  onClick={() => {
                    setMessageType("meeting_request");
                    setShowMeetingSchedule(true);
                  }}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    messageType === "meeting_request"
                      ? "bg-green-600 text-white shadow-lg"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  📅 Schedule Meeting
                </button>
              </div>

              {/* Doubt Category Selector */}
              {messageType === "doubt" && (
                <div className="mb-4">
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Doubt Category:
                  </label>
                  <select
                    value={doubtCategory}
                    onChange={(e) => setDoubtCategory(e.target.value)}
                    className="w-full p-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none"
                  >
                    <option value="">Select a category</option>
                    {doubtCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Meeting Date Selector */}
              {messageType === "meeting_request" && (
                <div className="mb-4">
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Proposed Meeting Time:
                  </label>
                  <input
                    type="datetime-local"
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                    className="w-full p-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-transparent outline-none"
                  />
                </div>
              )}

              {/* Input Box */}
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder={
                    messageType === "doubt"
                      ? "Ask your doubt here..."
                      : messageType === "meeting_request"
                      ? "Add notes for the meeting..."
                      : "Type your message..."
                  }
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      handleSendMessage();
                    }
                  }}
                  disabled={sendingMessage}
                  className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || sendingMessage}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition font-semibold flex items-center gap-2"
                >
                  {sendingMessage ? "..." : <FaArrowRight />}
                </button>
              </div>

              <p className="text-xs text-gray-500 mt-2">
                💡 Tip: Press Enter to send, Shift+Enter for new line
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-white rounded-2xl shadow-lg flex items-center justify-center">
            <p className="text-gray-500 text-lg text-center">
              Select a mentor from the list to start chatting 👈
            </p>
          </div>
        )}
      </div>
    </div>
  );
}