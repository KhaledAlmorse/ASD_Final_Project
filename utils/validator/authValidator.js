const { check } = require("express-validator");

const validatorMiddlware = require("../../middlware/validatorMiddlware");
const User = require("../../models/userModel");

exports.singupForUserValidator = [
  check("userName")
    .notEmpty()
    .withMessage("user name required..")
    .isLength({ max: 20 })
    .withMessage("Too long user name"),

  check("email")
    .notEmpty()
    .withMessage("Email is required..")
    .isEmail()
    .withMessage("Invalid Email Format")
    .custom(async (val) => {
      const user = await User.findOne({ email: val });
      if (user) {
        throw new Error(" Email exist please write another email..");
      }
    }),

  check("phone")
    .optional()
    .isMobilePhone(["ar-EG", "ar-SA"])
    .withMessage("Invaild Phone Number Only Egy _ SA Phone Numbers"),

  check("password").notEmpty().withMessage("Password is required.."),
  check("confirmPassword")
    .notEmpty()
    .withMessage("Password Confirm is required..")
    .custom((val, { req }) => {
      if (val != req.body.password) {
        return Promise.reject(new Error("incorrect password confirmation.."));
      }
      return true;
    }),

  validatorMiddlware,
];

exports.loginForUserValidator = [
  check("email")
    .notEmpty()
    .withMessage("Email is required..")
    .isEmail()
    .withMessage("Invalid Email Format"),
  check("password").notEmpty().withMessage("Password is required.."),
  validatorMiddlware,
];

exports.singupForParentValidator = [
  check("childName")
    .notEmpty()
    .withMessage("Child Name is Required..")
    .isLength({ max: 20 })
    .withMessage("Too long Child name.."),

  check("birthday").notEmpty().withMessage("Child Birthday is Required.."),

  check("gender").notEmpty().withMessage("Child Gender is Required.."),

  check("address").notEmpty().withMessage("Child Address is Required.."),

  check("healthDetails").optional(),

  validatorMiddlware,
];

exports.singupForDoctorValidator = [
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

  check("Session_price")
    .notEmpty()
    .withMessage("Doctor Session Price Required.."),

  validatorMiddlware,
];
