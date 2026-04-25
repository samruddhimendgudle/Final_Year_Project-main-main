// FILE: frontend/src/pages/StudentRequests_Enhanced.jsx

import { useEffect, useState } from "react";
import axios from "axios";
import { FaComment, FaCheckCircle, FaTimes, FaCircle } from "react-icons/fa";

export default function StudentRequests() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyMessage, setReplyMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [messageType, setMessageType] = useState("text");

  const currentUser = JSON.parse(localStorage.getItem("user")) || {};

  const doubtCategories = [
    "DSA & Coding",
    "System Design",
    "Interview Preparation",
    "Career Advice",
    "Technical Skills",
    "Other"
  ];

  // Fetch all students who have messaged this alumni
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        // This would require a new API endpoint
        // For now, we'll fetch from chat collection
        const res = await axios.get(
          "http://localhost:5000/api/chat/alumni", 
          { withCredentials: true }
        );
        // This is a placeholder - you'd need a real endpoint
        setStudents([]);
      } catch (err) {
        console.error("Error fetching students:", err);
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  // Fetch conversation with a student
  const handleSelectStudent = async (studentId) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/chat/${studentId}`,
        { withCredentials: true }
      );
      setMessages(Array.isArray(res.data) ? res.data : []);
      setSelectedStudent(studentId);
    } catch (err) {
      console.error("Error fetching messages:", err);
      setMessages([]);
    }
  };

  // Send reply message
  const handleSendReply = async () => {
    if (!replyMessage.trim() || !selectedStudent) return;

    setSending(true);
    try {
      const payload = {
        recipientId: selectedStudent,
        message: replyMessage,
        messageType: messageType
      };

      const res = await axios.post(
        "http://localhost:5000/api/chat/send",
        payload,
        { withCredentials: true }
      );

      setMessages([...messages, res.data]);
      setReplyMessage("");
      setMessageType("text");
    } catch (err) {
      console.error("Error sending reply:", err);
      alert("Failed to send reply");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p className="text-gray-600 mt-4">Loading student requests...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-8 rounded-2xl shadow-lg">
        <h2 className="text-3xl font-bold mb-2">📬 Student Requests & Messages</h2>
        <p className="text-indigo-100">
          View messages, doubts, and meeting requests from students
        </p>
      </div>

      {!selectedStudent ? (
        // Student List View
        <div>
          {students.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl shadow">
              <FaComment className="text-5xl mx-auto mb-4 text-indigo-300" />
              <p className="text-gray-600 text-lg font-medium">No student messages yet</p>
              <p className="text-gray-500 text-sm mt-2">
                Students will be able to send you messages when they start a chat
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {students.map((student) => (
                <div
                  key={student._id}
                  className="bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden border-l-4 border-indigo-600"
                >
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 border-b-2 border-indigo-100">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-indigo-200 rounded-full flex items-center justify-center">
                          <span className="text-xl">👨‍🎓</span>
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-gray-800">
                            {student.name}
                          </h3>
                          <p className="text-sm text-gray-600">{student.email}</p>
                        </div>
                      </div>
                      <FaCircle className="text-xs text-green-500" />
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    {student.branch && (
                      <div>
                        <p className="text-gray-600 text-sm font-semibold">Branch</p>
                        <p className="text-gray-800">{student.branch}</p>
                      </div>
                    )}

                    {student.college && (
                      <div>
                        <p className="text-gray-600 text-sm font-semibold">College</p>
                        <p className="text-gray-800">{student.college}</p>
                      </div>
                    )}

                    <button
                      onClick={() => handleSelectStudent(student._id)}
                      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg hover:shadow-lg transition font-semibold flex items-center justify-center gap-2 mt-4"
                    >
                      <FaComment />
                      View Messages
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        // Chat View with Student
        <div className="bg-white rounded-2xl shadow-lg flex flex-col h-[calc(100vh-400px)]">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-2xl flex justify-between items-center sticky top-0 z-10">
            <div>
              <h2 className="text-2xl font-bold">
                Student Message Thread
              </h2>
              <p className="text-indigo-100 text-sm">Chat ID: {selectedStudent.slice(0, 8)}</p>
            </div>
            <button
              onClick={() => {
                setSelectedStudent(null);
                setMessages([]);
                setReplyMessage("");
              }}
              className="text-2xl hover:scale-110 transition"
            >
              <FaTimes />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                <p>No messages yet</p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={msg._id || idx}
                  className={`flex ${
                    msg.senderId._id === currentUser.id ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-md p-4 rounded-2xl ${
                      msg.senderId._id === currentUser.id
                        ? "bg-indigo-600 text-white rounded-br-none"
                        : "bg-white text-gray-800 border-2 border-gray-200 rounded-bl-none"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {msg.messageType === "doubt" && <span className="text-lg">❓</span>}
                      {msg.messageType === "meeting_request" && <span className="text-lg">📅</span>}
                      {msg.messageType === "text" && <span className="text-lg">💬</span>}
                      <p className="text-sm font-medium">{msg.senderId.name}</p>
                    </div>

                    <p className="break-words mb-2">{msg.message}</p>

                    {msg.messageType === "doubt" && (
                      <div className={`text-xs mt-2 p-2 rounded ${msg.senderId._id === currentUser.id ? 'bg-indigo-500' : 'bg-yellow-50'}`}>
                        <p className={msg.senderId._id === currentUser.id ? 'text-indigo-100' : 'text-yellow-700'}>
                          📚 Category: {msg.doubtCategory}
                        </p>
                      </div>
                    )}

                    {msg.messageType === "meeting_request" && (
                      <div className={`text-xs mt-2 p-2 rounded ${msg.senderId._id === currentUser.id ? 'bg-indigo-500' : 'bg-green-50'}`}>
                        <p className={msg.senderId._id === currentUser.id ? 'text-indigo-100' : 'text-green-700'}>
                          📅 Proposed: {new Date(msg.meetingProposedDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}

                    <p className={`text-xs mt-2 ${msg.senderId._id === currentUser.id ? 'text-indigo-200' : 'text-gray-500'}`}>
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Reply Section */}
          <div className="border-t-2 border-gray-200 p-6 bg-white rounded-b-2xl">
            <div className="mb-4">
              <select
                value={messageType}
                onChange={(e) => setMessageType(e.target.value)}
                className="w-full p-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none mb-3"
              >
                <option value="text">💬 Regular Reply</option>
                <option value="doubt">❓ Suggest Topic</option>
                <option value="meeting_request">📅 Propose Meeting</option>
              </select>
            </div>

            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Type your reply..."
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    handleSendReply();
                  }
                }}
                disabled={sending}
                className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
              />
              <button
                onClick={handleSendReply}
                disabled={!replyMessage.trim() || sending}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg disabled:opacity-50 transition font-semibold"
              >
                {sending ? "..." : "Reply"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}