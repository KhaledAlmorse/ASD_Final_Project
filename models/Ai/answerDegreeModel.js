const mongoose = require("mongoose");

const answerDegreeSchema = new mongoose.Schema(
  {
    parentId: {
      type: mongoose.Types.ObjectId,
      ref: "Parent",
      required: true,
    },
    questionIndex: {
      type: Number,
      required: true,
      unique: true,
    },
    answerText: {
      type: String,
      required: true,
    },
    relevance: {
      type: Boolean,
      required: true,
    },
    mappedResponse: {
      type: String,
    },
    type: {
      type: String,
      enum: ["screening", "degree"],
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AnswerDegree", answerDegreeSchema);
