// FILE: backend/src/routes/chat.routes.js

const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const { isStudent } = require("../middlewares/role.middleware");

const {
  getAvailableAlumni,
  getConversation,
  sendMessage,
  getUnreadCount,
  markAsRead,
  deleteMessage
} = require("../controllers/chat.controller");

// Get all alumni (students only)
router.get("/alumni", auth, isStudent, getAvailableAlumni);

// Get conversation with specific user
router.get("/:userId", auth, getConversation);

// Send message
router.post("/send", auth, sendMessage);

// Get unread count
router.get("/unread/count", auth, getUnreadCount);

// Mark messages as read
router.post("/mark-read", auth, markAsRead);

// Delete message
router.delete("/:messageId", auth, deleteMessage);

module.exports = router;