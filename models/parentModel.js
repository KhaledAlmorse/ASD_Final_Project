const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const parentSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: [true, "parent name required.."],
      maxlength: [20, "Too long parent name"],
    },

    email: {
      type: String,
      required: [true, "Email is required.."],
      lowercase: true,
    },

    password: {
      type: String,
      requird: [true, "Password is required.."],
    },

    age: {
      type: Number,
      requird: [true, "Age is required.."],
    },
    phone: {
      type: String,
      requird: [true, "Phone is required.."],
    },
    address: {
      type: String,
      required: [true, "Address is required."],
    },

    active: {
      type: Boolean,
      default: true,
    },
    role: {
      type: String,
      enum: ["doctor", "parent", "admin"],
      default: "parent",
    },
    //*Forget Password
    passwordChangedAt: Date,
    passwordResetCode: String,
    passwordResetExpire: Date,
    passwordResetVerfied: Boolean,

    //*Verify Email
    emailChangedAt: Date,
    emailResetCode: String,
    emailResetExpire: Date,
    emailResetVerfied: Boolean,
    //*Change Password for parent
    passwordChangedAtForParent: Date,

    //*Change Password for Doctor
    passwordChangedAtForDoctor: Date,

    image: String,

    numOfChild: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

parentSchema.virtual("childs", {
  ref: "Child",
  foreignField: "parent",
  localField: "_id",
});

parentSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  //* hash user password
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

module.exports = mongoose.model("Parent", parentSchema);
