const { check } = require("express-validator");
const bcrypt = require("bcryptjs");

const validatorMiddlware = require("../../middlware/validatorMiddlware");
const User = require("../../models/userModel");

exports.createUserValidator = [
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

  check("age").notEmpty().withMessage("Age is Required..").isNumeric(),

  validatorMiddlware,
];

exports.geteUserValidator = [
  check("id").isMongoId().withMessage("Invalid user id"),
  validatorMiddlware,
];
exports.updateUserValidator = [
  check("id").isMongoId().withMessage("Invalid user id"),
  check("userName").optional(),

  check("email")
    .optional()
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

  check("role").optional(),
];

exports.changePasswordValidator = [
  check("id").isMongoId().withMessage("Invalid user id"),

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
      const user = await User.findById(req.params.id);
      if (!user) {
        throw new Error(`There is no user for this id:${req.params.id}`);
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

exports.deleteUserValidator = [
  check("id").isMongoId().withMessage("Invalid user id"),
  validatorMiddlware,
];

exports.changeLoggedUserPasswordValidator = [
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
      const user = await User.findById(req.user._id);
      if (!user) {
        throw new Error(`There is no user for this id:${req.user._id}`);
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

exports.updateLoggedUserDataValidator = [
  check("userName").optional(),

  check("email")
    .optional()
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

  check("role").optional(),
];
