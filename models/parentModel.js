const mongoose = require("mongoose");

const parentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      required: [true, "Parent must belong to UserId.."],
      ref: "User",
    },

    childName: {
      type: String,
      required: [true, "Child Name is required.."],
      maxlength: [20, "Too long Child Name.."],
    },

    birthday: {
      type: String,
      required: [true, "Child Birthday is required.."],
    },

    gender: {
      type: String,
      required: [true, "Child Gender is required"],
      enum: ["male", "female"],
    },

    address: {
      type: String,
      required: [true, "Child Address is required.."],
    },

    healthDetails: {
      type: String,
    },
    image: String,
  },
  { timestamps: true }
);

parentSchema.pre(/^find/, function (next) {
  this.populate({
    path: "user",
    select: "userName email role",
  });
  next();
});

module.exports = mongoose.model("Parent", parentSchema);
