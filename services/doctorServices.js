const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");

const ApiError = require("../utils/apiError");
const Doctor = require("../models/doctorModel");
const User = require("../models/userModel");
const createToken = require("../utils/createToken");

//*DiskStorage engine
const multerStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/Doctors");
  },
  filename: function (req, file, cb) {
    const ext = file.mimetype.split("/")[1];
    const filename = `Doctor-${uuidv4()}-${Date.now()}.${ext}`;
    cb(null, filename);
    //*save medicalLicense into DB
    req.body.medicalLicense = filename;
  },
});

const multerFilter = function (req, file, cb) {
  if (file.mimetype.split("/")[1] == "pdf") {
    cb(null, true);
  } else {
    cb(new ApiError(`Only Pdf Allowed`, 400), false);
  }
};

const upload = multer({ storage: multerStorage, fileFilter: multerFilter });
exports.uploadDoctorMedicalLicense = upload.single("medicalLicense");

/**
 * Create Doctor
 * @router Post /api/v1/doctors
 * @access private/doctor
 */

exports.createDoctor = asyncHandler(async (req, res, next) => {
  const doctor = await Doctor.create({
    user: req.user,
    speciailization: req.body.speciailization,
    qualifications: req.body.qualifications,
    medicalLicense: req.body.medicalLicense,
    address: req.body.address,
  });

  res.status(201).json({ status: "Success", data: doctor });
});

/**
 * Get All Doctor
 * @router Get /api/v1/doctors
 * @access private/doctor
 */

exports.getAllDoctors = asyncHandler(async (req, res, next) => {
  const doctor = await Doctor.find({});
  res
    .status(200)
    .json({ stauts: "Success", Results: doctor.length, data: doctor });
});

/**
 * Get Spesific Doctor
 * @router Get /api/v1/doctors/:id
 * @access private/doctor
 */
exports.getSpecificDoctor = asyncHandler(async (req, res, next) => {
  const doctor = await Doctor.findById(req.params.id).populate({
    path: "user",
    select: "userName email password",
  });
  if (!doctor) {
    return next(
      new ApiError(`There is no doctor for this id: ${req.params.id}`)
    );
  }

  res.status(200).json({ status: "Success", data: doctor });
});

/**
 * Update Doctor Data
 * @router Put /api/v1/doctors/:id
 * @access private/doctor
 */
exports.updateSpecificDoctor = asyncHandler(async (req, res, next) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });

  if (!doctor) {
    return next(
      new ApiError(`There is no doctor for this id: ${req.params.id}`)
    );
  }
  res.status(200).json({ status: "Success", data: doctor });
});
/**
 * Delete Doctor Data
 * @router Delete /api/v1/doctors/:id
 * @access private/doctor
 */

exports.deleteSpecificDoctor = asyncHandler(async (req, res, next) => {
  const doctor = await Doctor.findByIdAndDelete(req.params.id);
  if (!doctor) {
    return next(
      new ApiError(`There is no doctor for this id: ${req.params.id}`)
    );
  }
  res.status(200).json({ status: "Deleted..." });
});

/**
 * Get Logged Doctor
 * @router Get /api/v1/doctors/getMe
 * @access protect/doctor
 */
exports.getLoggedDoctorData = asyncHandler(async (req, res, next) => {
  const doctor = await Doctor.findById(req.doctor._id).populate({
    path: "user",
    select: "userName email password active",
  });
  if (!doctor) {
    return next(new ApiError(`There is no user for this id:${req.doctor.id}`));
  }

  res.status(200).json({ data: doctor });
});

/**
 * Update Logged Doctor Password
 * @router Put /api/v1/doctors/updateMyPassword
 * @access protect/doctor
 */
exports.updateLoggedDoctorPassword = asyncHandler(async (req, res, next) => {
  //1-get user based on req.parent.user
  //2-change the password

  const user = await User.findByIdAndUpdate(
    req.doctor.user,
    {
      password: await bcrypt.hash(req.body.password, 12),
      passwordChangedAtForDoctor: Date.now(),
    },
    { new: true }
  );

  //3-generate token and send the response
  const token = createToken(req.doctor._id);
  res.status(200).json({ data: req.doctor, token });
});

/**
 * Update Logged Parent Password
 * @router Put /api/v1/parents/updateMe
 * @access protect/user
 */

exports.updateLoggedDoctorData = asyncHandler(async (req, res, next) => {
  const doctor = await Doctor.findById(req.doctor._id).populate({
    path: "user",
    select: "userName email phone",
  });
  if (!doctor) {
    return next(new ApiError("Parent not found..", 404));
  }

  doctor.speciailization = req.body.speciailization;
  doctor.qualifications = req.body.qualifications;
  doctor.medicalLicense = req.body.medicalLicense;
  doctor.address = req.body.address;

  await doctor.save();

  const user = await User.findById(doctor.user);
  if (!user) {
    return next(new ApiError("User not found..", 404));
  }
  user.userName = req.body.userName;
  user.email = req.body.email;
  user.phone = req.body.phone;

  await user.save();

  res.status(200).json({ data: doctor });
});

/**
 * Delete Doctor Data
 * @router Delete /api/v1/doctors/deleteMe
 * @access private/doctor
 */
exports.deleteLoggedDoctorData = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.doctor.user, { active: false });
  if (!user) {
    return next(
      new ApiError(`There is no user for this id ${req.doctor.user}`, 404)
    );
  }
  res.status(200).json({ status: "deActivate Success" });
});

/**
 * Active Doctor Data
 * @router Delete /api/v1/doctors/activeMe
 * @access private/Doctor
 */
exports.activateLoggedDoctorData = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.doctor.user, { active: true });
  if (!user) {
    return next(
      new ApiError(`There is no user for this id ${req.doctor.user}`, 404)
    );
  }
  res.status(200).json({ status: "Activate Success" });
});
