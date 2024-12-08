const { check } = require("express-validator");

const validatorMiddlware = require("../../middlware/validatorMiddlware");
const bcrypt = require("bcryptjs");
const User = require("../../models/userModel");

exports.createDoctortValidator = [
  check("user")
    .notEmpty()
    .withMessage("Doctor Must belong to UserId.")
    .custom(async (val) => {
      const user = await User.findById(val);
      if (!user) {
        throw new Error(`The Doctor must belong to userId:,${val}`);
      }
    }),

  check("speciailization")
    .notEmpty()
    .withMessage("Doctor Speciailization Required.."),
  check("qualifications")
    .notEmpty()
    .withMessage("Doctor Qualifications Required.."),

  check("medicalLicense")
    .notEmpty()
    .withMessage("Doctor Medical License Required.."),

  check("address").notEmpty().withMessage("Doctor Address Required.."),

  validatorMiddlware,
];

exports.getDoctorValidaotr = [
  check("id").isMongoId().withMessage("Invalid Id Format.."),
  validatorMiddlware,
];

exports.updateDoctorValidaotr = [
  check("id").isMongoId().withMessage("Invalid Id Format.."),
  validatorMiddlware,
];

exports.deleteDoctorValidaotr = [
  check("id").isMongoId().withMessage("Invalid Id Format.."),
  validatorMiddlware,
];

exports.changeLoggedDoctorPasswordValidator = [
  check("currentPassword")
    .notEmpty()
    .withMessage("Current Password is required.."),
  check("confirmPassword")
    .notEmpty()
    .withMessage("Password Confirm is required.."),
  check("password")
    .notEmpty()
    .withMessage("Password is required..")
    .custom(async (val, { req }) => {
      //*1-Verify current password
      const user = await User.findOne(req.doctor.user);
      if (!user) {
        throw new Error(`There is no user for this id:${req.doctor.user}`);
      }
      const isCorrectPassword = await bcrypt.compare(
        req.body.currentPassword,
        user.password
      );
      if (!isCorrectPassword) {
        throw new Error(`Current Password Incorrect`);
      }
      //*2-verify Password confirm
      if (val != req.body.confirmPassword) {
        throw new Error("Confirm Password Incorrect");
      }
    }),
  validatorMiddlware,
];
