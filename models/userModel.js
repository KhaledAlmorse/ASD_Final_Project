const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: [true, "user name required.."],
    },

    email: {
      type: String,
      required: [true, "Email is required.."],
      lowercase: true,
    },

    phone: String,

    password: {
      type: String,
      requird: [true, "Password is required.."],
    },

    role: {
      type: String,
      enum: ["user", "doctor", "parent"],
      default: "user",
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  //* hash user password
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

const User = mongoose.model("User", userSchema);

module.exports = User;
