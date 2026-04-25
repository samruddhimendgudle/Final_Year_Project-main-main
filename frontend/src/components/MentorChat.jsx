// FILE: frontend/src/components/MentorChat_Enhanced.jsx

import { useEffect, useState } from "react";
import axios from "axios";
import { FaCircle, FaArrowRight, FaTimes, FaComment } from "react-icons/fa";

export default function MentorChat() {
  const [alumni, setAlumni] = useState([]);
  const [selectedAlumnus, setSelectedAlumnus] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [messageType, setMessageType] = useState("text");
  const [doubtCategory, setDoubtCategory] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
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

      // STEP 4: Print API response
      console.log("API ALUMNI:", res.data);

      if (Array.isArray(res.data) && res.data.length > 0) {
        setAlumni(res.data);
      } else {
        setAlumni([]);
      }

    } catch (err) {
      console.error("API failed:", err);

      // fallback ONLY if API fails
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
    const interval = setInterval(fetchMessages, 5000);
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
      {!selectedAlumnus ? (
        // Alumni List View
        <div className="max-w-6xl mx-auto p-6">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-indigo-700 mb-2">
              🗣️ Connect with Your Mentors
            </h2>
            <p className="text-gray-600">
              Select an alumni to chat, ask doubts, or schedule a meeting
            </p>
          </div>

          {alumni.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl shadow">
              <p className="text-gray-500 text-lg">No mentors available</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {alumni.map((alum) => (
                <div
                  key={alum._id}
                  className="bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden border-t-4 border-indigo-600"
                >
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                        <span className="text-xl">👤</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{alum.name}</h3>
                        <div className="flex items-center gap-1 text-indigo-100 text-sm">
                          <FaCircle className="text-xs text-green-300" />
                          Online
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 space-y-4">
                    <div>
                      <p className="text-gray-600 text-sm font-semibold">Current Role</p>
                      <p className="text-lg font-bold text-gray-800">{alum.jobRole}</p>
                    </div>

                    <div>
                      <p className="text-gray-600 text-sm font-semibold">Company</p>
                      <p className="text-lg font-bold text-gray-800">{alum.company}</p>
                    </div>

                    {alum.verified && (
                      <div className="bg-green-50 p-2 rounded-lg text-center">
                        <p className="text-green-700 text-sm font-semibold">✓ Verified Alumni</p>
                      </div>
                    )}

                    {/* Chat Button */}
                    <button
                      onClick={() => setSelectedAlumnus(alum)}
                      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg hover:shadow-lg transition font-semibold flex items-center justify-center gap-2 mt-4"
                    >
                      <FaComment className="text-lg" />
                      Start Chat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        // Chat View
        <div className="flex h-[calc(100vh-100px)] gap-6 p-6">
          {/* Messages Area - Full Width */}
          <div className="flex-1 bg-white rounded-2xl shadow-lg flex flex-col">
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-2xl flex justify-between items-start sticky top-0 z-10">
              <div>
                <h2 className="text-2xl font-bold">{selectedAlumnus.name}</h2>
                <p className="text-indigo-100">
                  {selectedAlumnus.jobRole} at {selectedAlumnus.company}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <FaCircle className="text-xs text-green-300" />
                  <span className="text-sm">Active now</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedAlumnus(null);
                  setMessages([]);
                  setInputMessage("");
                  setMessageType("text");
                }}
                className="text-2xl hover:scale-110 transition"
              >
                <FaTimes />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <FaComment className="text-5xl mx-auto mb-3 text-indigo-300" />
                    <p className="text-lg">No messages yet. Start the conversation! 💬</p>
                  </div>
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
        </div>
      )}
    </div>
  );
}