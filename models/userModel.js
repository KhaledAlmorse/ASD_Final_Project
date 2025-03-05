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

    age: {
      type: Number,
      requird: [true, "Age is required.."],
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
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  //* hash user password
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// const setImageURL = (doc) => {
//   if (doc.image) {
//     const imageUrl = `${process.env.BASE_URL}/users/${doc.image}`;
//     doc.image = imageUrl;
//   }
// };

// //* findOne, findAll,and update
// userSchema.post("init", (doc) => {
//   setImageURL(doc);
// });
// //*create
// userSchema.post("save", (doc) => {
//   setImageURL(doc);
// });

module.exports = mongoose.model("User", userSchema);
