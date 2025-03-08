const express = require("express");
const { sendMessage, getChatHistory, editMessage, deleteMessage} = require("../services/chatServices");
const AuthServices = require("../services/authServices");

const router = express.Router();

router.post("/sendMessage",sendMessage);
router.get("/:id",AuthServices.protectForDoctor ,getChatHistory);
router.put("/editMessage/:id",editMessage);
router.delete("/deleteMessage/:id",deleteMessage);

module.exports = router;
