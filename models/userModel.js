const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: [true, "user name required.."],
      maxlength: [20, "Too long user name"],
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

    active: {
      type: Boolean,
      default: true,
    },
    role: {
      type: String,
      enum: ["user", "doctor", "parent", "admin"],
      default: "user",
    },
    passwordChangedAt: Date,
    passwordResetCode: String,
    passwordResetExpire: Date,
    passwordResetVerfied: Boolean,

    emailChangedAt: Date,
    emailResetCode: String,
    emailResetExpire: Date,
    emailResetVerfied: Boolean,

    passwordChangedAtForParent: Date,
    passwordChangedAtForDoctor: Date,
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
