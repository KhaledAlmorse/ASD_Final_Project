const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      required: [true, "Docotr Must belong to UserId..."],
      ref: "User",
    },

    speciailization: {
      type: String,
      required: [true, "Doctor Speciailization Required.."],
    },

    qualifications: {
      type: String,
      required: [true, "Doctor Qualifications Required.."],
    },

    //*medicalLicense we need to upload medicalLicense as pdf
    medicalLicense: {
      type: String,
      required: [true, "Doctor Medical License Required.."],
    },
    address: {
      type: String,
      required: [true, "Doctor Address Required.."],
    },
    Session_price: {
      type: Number,
      required: [true, "Doctor Session Price Required.."],
    },

    //**
    availableDays: [{ type: String }], // e.g., ["Monday", "Wednesday", "Friday"]
  },
  { timestamps: true }
);

doctorSchema.pre(/^find/, function (next) {
  this.populate({
    path: "user",
    select: "userName email",
  });
  next();
});

const setMedicalURL = (doc) => {
  if (doc.medicalLicense) {
    const medicalURL = `${process.env.BASE_URL}/doctors/${doc.medicalLicense}`;
    doc.medicalLicense = medicalURL;
  }
};

//* findOne, findAll,and update
doctorSchema.post("init", (doc) => {
  setMedicalURL(doc);
});
//*create
doctorSchema.post("save", (doc) => {
  setMedicalURL(doc);
});

module.exports = mongoose.model("Doctor", doctorSchema);
