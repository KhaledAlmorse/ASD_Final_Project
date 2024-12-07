const { check } = require("express-validator");

const validatorMiddlware = require("../../middlware/validatorMiddlware");
const bcrypt = require("bcryptjs");

const User = require("../../models/userModel");

exports.createParentValidator = [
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

exports.getParentValidaotr = [
  check("id").isMongoId().withMessage("Invalid Id Format.."),
  validatorMiddlware,
];
exports.updateParentValidator = [
  check("id").isMongoId().withMessage("Invalid Id Format.."),
  check("user")
    .notEmpty()
    .withMessage("Parent must belong to User")
    .isMongoId()
    .withMessage("Ivalid Id Format")
    .custom(async (val, { req }) => {
      const user = await User.findById(req.body.user);
      if (!user) {
        throw new Error(`The parent must belong to User..`);
      }
    }),

  check("childName")
    .optional()
    .isLength({ max: 20 })
    .withMessage("Too long Child name.."),

  check("birthday").optional(),

  check("gender").optional(),

  check("address").optional(),

  check("healthDetails").optional(),

  validatorMiddlware,
];
exports.deleteParentValidaotr = [
  check("id").isMongoId().withMessage("Invalid Id Format.."),
  validatorMiddlware,
];

exports.changeLoggedParentPasswordValidator = [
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
      const user = await User.findOne(req.parent.user);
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
