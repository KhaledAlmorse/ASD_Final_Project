const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    doctorId: {
      type: String,
      required: [true, "Child Tracking must belong to doctor id .."],
      ref: "Doctor",
    },
    parentId: {
      type: String,
      required: [true, "Child Tracking must belong to parent id .."],
      ref: "Parent",
    },
    session_number: {
      type: Number,
      required: [true, "Session Number Required.."],
    },
    session_date: {
      type: String,
      required: [true, "Session Date Required.."],
    },
    statusOfSession: {
      type: String,
      required: [true, "Session Status Required"],
      enum: ["coming", "done", "progress"],
      default: "done",
    },
    comments: [
      {
        type: String,
        required: [true, "Session Comments are required.."],
      },
    ],

    //* Review
    ratingsAverage: {
      type: Number,
      min: [true, "Min Rating Value is 1.0"],
      max: [true, "Max Rating Value is 5.0"],
    },

    ratingQuantity: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

sessionSchema.pre(/^find/, function (next) {
  this.populate({
    path: "parentId",
    select: "userName email role childs",
  });
  next();
});

// sessionSchema.pre(/^find/, function (next) {
//   this.populate({
//     path: "doctorId",
//     select: "parent",
//   });
//   next();
// });

module.exports = mongoose.model("Session", sessionSchema);
