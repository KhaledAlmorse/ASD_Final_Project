const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.ObjectId,
      ref: "Doctor",
      required: [true, "appointment must belong to doctor"],
    },

    parentId: {
      type: mongoose.Schema.ObjectId,
      ref: "Parent",
      //   required: [true, "appointment must belong to User"],
    },
    date: { type: String, required: true }, // "YYYY-MM-DD"

    time: { type: String, required: true }, // "HH:MM AM/PM"

    status: {
      type: String,
      enum: ["available", "booked", "cancelled", "confirmed"],
      default: "available",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
