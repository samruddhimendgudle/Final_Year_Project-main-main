// FILE: frontend/src/pages/StudentRequests.jsx

import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { FaComment, FaTimes, FaCircle, FaPaperPlane, FaArrowLeft } from "react-icons/fa";

export default function StudentRequests() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState(null); // { user, ... }
  const [messages, setMessages] = useState([]);
  const [replyMessage, setReplyMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [messageType, setMessageType] = useState("text");
  const [meetingDate, setMeetingDate] = useState("");
  const messagesEndRef = useRef(null);
  const pollRef = useRef(null);

  const currentUser = JSON.parse(localStorage.getItem("user")) || {};

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Fetch all conversations for this alumni
  const fetchConversations = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/chat/conversations",
        { withCredentials: true }
      );
      setConversations(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching conversations:", err);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
    // Poll conversations list every 10s
    const interval = setInterval(fetchConversations, 10000);
    return () => clearInterval(interval);
  }, []);

  // Fetch messages for selected conversation and poll
  const fetchMessages = async (userId) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/chat/${userId}`,
        { withCredentials: true }
      );
      setMessages(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  useEffect(() => {
    if (!selectedConversation) return;

    fetchMessages(selectedConversation.user._id);

    // Poll every 3s
    pollRef.current = setInterval(() => {
      fetchMessages(selectedConversation.user._id);
    }, 3000);

    return () => clearInterval(pollRef.current);
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSelectConversation = (conv) => {
    setSelectedConversation(conv);
    setMessages([]);
    setReplyMessage("");
    setMessageType("text");
  };

  const handleSendReply = async () => {
    if (!replyMessage.trim() || !selectedConversation) return;

    setSending(true);
    try {
      const payload = {
        recipientId: selectedConversation.user._id,
        message: replyMessage,
        messageType
      };

      if (messageType === "meeting_request" && meetingDate) {
        payload.meetingProposedDate = new Date(meetingDate).toISOString();
      }

      const res = await axios.post(
        "http://localhost:5000/api/chat/send",
        payload,
        { withCredentials: true }
      );

      setMessages((prev) => [...prev, res.data]);
      setReplyMessage("");
      setMessageType("text");
      setMeetingDate("");
      // Refresh conversations to update last message
      fetchConversations();
    } catch (err) {
      console.error("Error sending reply:", err);
      alert("Failed to send reply: " + (err.response?.data?.msg || err.message));
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p className="text-gray-500 mt-4">Loading conversations...</p>
      </div>
    );
  }

  // ── CHAT VIEW ──────────────────────────────────────────────────────────────
  if (selectedConversation) {
    const other = selectedConversation.user;

    return (
      <div className="flex flex-col h-[calc(100vh-160px)] bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-4 flex items-center gap-4 shrink-0">
          <button
            onClick={() => {
              setSelectedConversation(null);
              setMessages([]);
              clearInterval(pollRef.current);
            }}
            className="hover:bg-white/20 p-2 rounded-full transition"
          >
            <FaArrowLeft />
          </button>

          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-lg shrink-0">
            👨‍🎓
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-lg truncate">{other.name}</h2>
            <p className="text-indigo-100 text-sm truncate">
              {other.branch ? `${other.branch} · ` : ""}
              {other.college || other.email}
            </p>
          </div>

          <div className="flex items-center gap-1 text-green-300 text-sm shrink-0">
            <FaCircle className="text-xs" />
            <span>Active</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-gray-50">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <FaComment className="text-5xl mb-3 text-indigo-200" />
              <p className="text-lg">No messages yet</p>
              <p className="text-sm mt-1">Start the conversation below</p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isMe = msg.senderId._id === currentUser.id ||
                           msg.senderId._id?.toString() === currentUser.id?.toString();

              return (
                <div key={msg._id || idx} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-sm lg:max-w-md px-4 py-3 rounded-2xl shadow-sm ${
                    isMe
                      ? "bg-indigo-600 text-white rounded-br-none"
                      : "bg-white text-gray-800 border border-gray-200 rounded-bl-none"
                  }`}>
                    {/* Message type badge */}
                    {msg.messageType === "doubt" && (
                      <div className={`text-xs mb-2 px-2 py-1 rounded-full inline-block ${
                        isMe ? "bg-indigo-500 text-indigo-100" : "bg-yellow-100 text-yellow-700"
                      }`}>
                        ❓ Doubt · {msg.doubtCategory}
                      </div>
                    )}
                    {msg.messageType === "meeting_request" && (
                      <div className={`text-xs mb-2 px-2 py-1 rounded-full inline-block ${
                        isMe ? "bg-indigo-500 text-indigo-100" : "bg-green-100 text-green-700"
                      }`}>
                        📅 Meeting Request
                        {msg.meetingProposedDate && ` · ${formatDate(msg.meetingProposedDate)}`}
                      </div>
                    )}

                    <p className="break-words leading-relaxed">{msg.message}</p>

                    <p className={`text-xs mt-1 text-right ${isMe ? "text-indigo-200" : "text-gray-400"}`}>
                      {formatTime(msg.createdAt)}
                      {!isMe && msg.isRead && <span className="ml-1">✓✓</span>}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 bg-white p-4 shrink-0">
          {/* Type selector */}
          <div className="flex gap-2 mb-3">
            {[
              { val: "text", label: "💬 Chat" },
              { val: "doubt", label: "❓ Doubt" },
              { val: "meeting_request", label: "📅 Meeting" }
            ].map(({ val, label }) => (
              <button
                key={val}
                onClick={() => setMessageType(val)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  messageType === val
                    ? "bg-indigo-600 text-white shadow"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {messageType === "meeting_request" && (
            <input
              type="datetime-local"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              className="w-full mb-3 p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
            />
          )}

          <div className="flex gap-3">
            <input
              type="text"
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendReply();
                }
              }}
              placeholder={
                messageType === "doubt"
                  ? "Type the doubt topic or advice..."
                  : messageType === "meeting_request"
                  ? "Add meeting notes..."
                  : "Type a reply..."
              }
              disabled={sending}
              className="flex-1 p-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-gray-50"
            />
            <button
              onClick={handleSendReply}
              disabled={!replyMessage.trim() || sending}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white px-5 py-3 rounded-xl transition flex items-center gap-2 font-semibold"
            >
              <FaPaperPlane />
              {sending ? "..." : "Send"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── CONVERSATIONS LIST ─────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-8 rounded-2xl shadow-lg">
        <h2 className="text-3xl font-bold mb-1">📬 Student Messages</h2>
        <p className="text-indigo-100">
          {conversations.length > 0
            ? `${conversations.length} active conversation${conversations.length > 1 ? "s" : ""}`
            : "No messages yet"}
        </p>
      </div>

      {conversations.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow">
          <FaComment className="text-6xl mx-auto mb-4 text-indigo-200" />
          <p className="text-gray-600 text-lg font-semibold">No student messages yet</p>
          <p className="text-gray-400 text-sm mt-2">
            When students send you messages, they will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow overflow-hidden divide-y divide-gray-100">
          {conversations.map((conv) => {
            const other = conv.user;
            return (
              <button
                key={other._id}
                onClick={() => handleSelectConversation(conv)}
                className="w-full flex items-center gap-4 px-6 py-4 hover:bg-indigo-50 transition text-left"
              >
                {/* Avatar */}
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center text-white text-xl shrink-0">
                  👨‍🎓
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-800">{other.name}</span>
                    {conv.unreadCount > 0 && (
                      <span className="bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 truncate mt-0.5">
                    {other.branch || other.email}
                    {other.college ? ` · ${other.college}` : ""}
                  </p>
                  <p className="text-sm text-gray-400 truncate mt-1">
                    {conv.lastMessageType === "doubt" && "❓ "}
                    {conv.lastMessageType === "meeting_request" && "📅 "}
                    {conv.lastMessage}
                  </p>
                </div>

                {/* Time */}
                <div className="text-xs text-gray-400 shrink-0 text-right">
                  <div>{formatDate(conv.lastMessageAt)}</div>
                  <div>{formatTime(conv.lastMessageAt)}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}