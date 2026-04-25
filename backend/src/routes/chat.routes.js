// FILE: backend/src/routes/chat.routes.js

const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");

const {
  getAvailableAlumni,
  getConversation,
  sendMessage,
  getUnreadCount,
  markAsRead,
  deleteMessage,
  getMyConversations
} = require("../controllers/chat.controller");

// Get all alumni (for students)
router.get("/alumni", auth, getAvailableAlumni);

// Get all conversations (for alumni - shows students who messaged them)
router.get("/conversations", auth, getMyConversations);

// Get unread count — must be before /:userId to avoid conflict
router.get("/unread/count", auth, getUnreadCount);

// Send message
router.post("/send", auth, sendMessage);

// Mark messages as read
router.post("/mark-read", auth, markAsRead);

// Get conversation with specific user
router.get("/:userId", auth, getConversation);

// Delete message
router.delete("/:messageId", auth, deleteMessage);

module.exports = router;