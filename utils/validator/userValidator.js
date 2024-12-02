const { check } = require("express-validator");
const slugify = require("slugify");

const validatorMiddlware = require("../../middlware/validatorMiddlware");

exports.createUserValidator = [
  check("userName")
    .notEmpty()
    .withMessage("user name are required")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  validatorMiddlware,
];

exports.geteUserValidator = [
  check("id").isMongoId().withMessage("Invalid user id"),
  validatorMiddlware,
];
exports.updateUserValidator = [
  check("id").isMongoId().withMessage("Invalid user id"),
  check("userName").notEmpty().withMessage("user name are required"),
  validatorMiddlware,
];
exports.deleteUserValidator = [
  check("id").isMongoId().withMessage("Invalid user id"),
  validatorMiddlware,
];
