const { check } = require("express-validator");

const validatorMiddlware = require("../../middlware/validatorMiddlware");

const User = require("../../models/userModel");

exports.createParentValidator = [
  check("user")
    .notEmpty()
    .withMessage("Parent must bleong to User Id")
    .isMongoId()
    .withMessage("Ivalid Id Format")
    .custom(async (val) => {
      const user = await User.findById(val);
      if (!user) {
        throw new Error(`There is no User for this id ${val}`);
      }
    }),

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
