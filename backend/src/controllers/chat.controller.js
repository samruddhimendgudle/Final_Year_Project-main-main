// FILE: backend/src/controllers/chat.controller.js

const Chat = require("../models/chat.model");
const User = require("../models/user.model");

// Get all alumni for chat (for students)
exports.getAvailableAlumni = async (req, res) => {
  try {
    const alumni = await User.find({ role: "alumni" })
      .select("_id name email company jobRole verified");

    res.json(alumni);
  } catch (err) {
    res.status(500).json({
      message: "Error fetching alumni",
      error: err.message
    });
  }
};

// Get all unique conversations for the current user (alumni or student)
// Returns list of the other person in each conversation, with last message
exports.getMyConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find all messages where current user is sender or recipient
    const messages = await Chat.find({
      $or: [{ senderId: userId }, { recipientId: userId }]
    })
      .populate("senderId", "name email role company jobRole branch college")
      .populate("recipientId", "name email role company jobRole branch college")
      .sort({ createdAt: -1 });

    // Build a map of unique conversations keyed by the other person's ID
    const conversationMap = new Map();

    for (const msg of messages) {
      const otherUser =
        msg.senderId._id.toString() === userId
          ? msg.recipientId
          : msg.senderId;

      const otherId = otherUser._id.toString();

      if (!conversationMap.has(otherId)) {
        // Count unread messages FROM that user TO current user
        const unreadCount = await Chat.countDocuments({
          senderId: otherId,
          recipientId: userId,
          isRead: false
        });

        conversationMap.set(otherId, {
          user: otherUser,
          lastMessage: msg.message,
          lastMessageType: msg.messageType,
          lastMessageAt: msg.createdAt,
          unreadCount
        });
      }
    }

    const conversations = Array.from(conversationMap.values());

    res.json(conversations);
  } catch (err) {
    res.status(500).json({
      message: "Error fetching conversations",
      error: err.message
    });
  }
};

// Get conversation with a specific user
exports.getConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    if (!userId) {
      return res.status(400).json({ msg: "User ID is required" });
    }

    const messages = await Chat.find({
      $or: [
        { senderId: currentUserId, recipientId: userId },
        { senderId: userId, recipientId: currentUserId }
      ]
    })
      .populate("senderId", "name email role")
      .populate("recipientId", "name email role")
      .sort({ createdAt: 1 })
      .limit(100);

    // Mark messages as read
    await Chat.updateMany(
      {
        senderId: userId,
        recipientId: currentUserId,
        isRead: false
      },
      { isRead: true }
    );

    res.json(messages);
  } catch (err) {
    res.status(500).json({
      message: "Error fetching conversation",
      error: err.message
    });
  }
};

// Send a message
exports.sendMessage = async (req, res) => {
  try {
    const {
      recipientId,
      message,
      messageType = "text",
      doubtCategory = null,
      meetingProposedDate = null
    } = req.body;

    const senderId = req.user.id;

    if (!recipientId || !message) {
      return res.status(400).json({
        msg: "Recipient ID and message are required"
      });
    }

    if (message.trim().length === 0) {
      return res.status(400).json({ msg: "Message cannot be empty" });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ msg: "Recipient not found" });
    }

    const chat = new Chat({
      senderId,
      recipientId,
      message: message.trim(),
      messageType,
      doubtCategory: messageType === "doubt" ? doubtCategory : null,
      meetingProposedDate:
        messageType === "meeting_request" ? meetingProposedDate : null,
      isRead: false
    });

    await chat.save();

    const populatedChat = await Chat.findById(chat._id)
      .populate("senderId", "name email role")
      .populate("recipientId", "name email role");

    res.status(201).json(populatedChat);
  } catch (err) {
    res.status(500).json({
      message: "Error sending message",
      error: err.message
    });
  }
};

// Get unread message count
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const unreadCount = await Chat.countDocuments({
      recipientId: userId,
      isRead: false
    });

    res.json({ unreadCount });
  } catch (err) {
    res.status(500).json({
      message: "Error fetching unread count",
      error: err.message
    });
  }
};

// Mark all messages as read
exports.markAsRead = async (req, res) => {
  try {
    const { senderId } = req.body;
    const recipientId = req.user.id;

    if (!senderId) {
      return res.status(400).json({ msg: "Sender ID is required" });
    }

    await Chat.updateMany(
      { senderId, recipientId, isRead: false },
      { isRead: true }
    );

    res.json({ msg: "Messages marked as read" });
  } catch (err) {
    res.status(500).json({
      message: "Error marking messages as read",
      error: err.message
    });
  }
};

// Delete a message
exports.deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;

    const message = await Chat.findById(messageId);

    if (!message) {
      return res.status(404).json({ msg: "Message not found" });
    }

    if (message.senderId.toString() !== userId) {
      return res
        .status(403)
        .json({ msg: "Not authorized to delete this message" });
    }

    await Chat.findByIdAndDelete(messageId);
    res.json({ msg: "Message deleted successfully" });
  } catch (err) {
    res.status(500).json({
      message: "Error deleting message",
      error: err.message
    });
  }
};