// FILE: backend/src/models/chat.model.js

const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  
  recipientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  
  message: {
    type: String,
    required: true
  },
  
  messageType: {
    type: String,
    enum: ["text", "doubt", "meeting_request"],
    default: "text"
  },
  
  doubtCategory: {
    type: String,
    enum: ["DSA & Coding", "System Design", "Interview Preparation", "Career Advice", "Technical Skills", "Other"],
    default: null
  },
  
  meetingProposedDate: {
    type: Date,
    default: null
  },
  
  isRead: {
    type: Boolean,
    default: false
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
chatSchema.index({ senderId: 1, recipientId: 1 });
chatSchema.index({ recipientId: 1, isRead: 1 });

module.exports = mongoose.model("Chat", chatSchema);