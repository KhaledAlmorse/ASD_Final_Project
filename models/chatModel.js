const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.ObjectId, ref: "User", required: true },
    receiver: { type: mongoose.Schema.ObjectId, ref: "User" }, 
    group: { type: mongoose.Schema.ObjectId, ref: "Group" }, 
    message: { type: String },
    messageType: { type: String, enum: ["text", "image", "video", "voice", "file", "gif"], default: "text" },
    mediaUrl: { type: String }, 
    status: { type: String, enum: ["sent", "delivered", "read"], default: "sent" },
    reactions: [{ user: mongoose.Schema.ObjectId, emoji: String }], // Reactions to messages
    replyTo: { type: mongoose.Schema.ObjectId, ref: "Chat" }, // Reply to specific message
    isPinned: { type: Boolean, default: false },
    edited: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Chat", chatSchema);
