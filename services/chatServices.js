const Chat = require("../models/chatModel");
const Doctor = require("../models/doctorModel");
const User =require("../models/userModel")
const asyncHandler = require("express-async-handler");
const ApiError = require("../utils/apiError");

exports.sendMessage = asyncHandler(async (req, res, next) => {
  const { sender, receiver, message, messageType } = req.body;

  if (!sender || !receiver || !message) {
    return next(
      new ApiError("Missing required fields (sender, receiver, message)", 400)
    );
  }

  // Check if sender exists
  const senderExists = await Doctor.findById(sender);
  if (!senderExists) return next(new ApiError("Sender not found", 404));

  // Check if receiver exists
  const receiverExists = await User.findById(receiver);
  if (!receiverExists) return next(new ApiError("Receiver not found", 404));

  const chatMessage = await Chat.create({
    sender,
    receiver,
    message,
    messageType,
  });

  res.status(201).json({ success: true, data: chatMessage });
});

exports.getChatHistory = asyncHandler(async (req, res, next) => {
  if (!req.doctor) return next(new ApiError("User authentication failed", 401));

  const { id } = req.params;
  if (!id) return next(new ApiError("User ID is required", 400));

  // Check if receiver exists
  const userExists = await User.findById(id);
  if (!userExists) return next(new ApiError("User not found", 404));

  // Retrieve chat history
  const chatHistory = await Chat.find({
    $or: [
      { sender: req.doctor._id, receiver: id },
      { sender: id, receiver: req.doctor._id },
    ],
  })
    .sort({ createdAt: 1 })
    .populate("sender receiver", "userName email");

  if (!chatHistory.length) return next(new ApiError("No messages found", 404));

  res.status(200).json({ success: true, data: chatHistory });
});

// Edit Message with Validation
exports.editMessage = asyncHandler(async (req, res, next) => {
  const { message } = req.body;
  if (!message) return next(new ApiError("Message content is required", 400));

  const updatedMessage = await Chat.findById(req.params.id);
  if (!updatedMessage) return next(new ApiError("Message not found", 404));

  updatedMessage.message = message;
  updatedMessage.edited = true;
  await updatedMessage.save();

  res.status(200).json({ success: true, data: updatedMessage });
});

exports.deleteMessage = asyncHandler(async (req, res, next) => {
  const message = await Chat.findById(req.params.id);
  if (!message) return next(new ApiError("Message not found", 404));

  await message.deleteOne();
  res
    .status(200)
    .json({ success: true, message: "Message deleted successfully." });
});
