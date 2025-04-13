const { check } = require("express-validator");
const User = require("../../models/parentModel");

const validatorMiddlware = require("../../middlware/validatorMiddlware");

exports.createEducationValidator = [
  check("title").notEmpty().withMessage("Education title Required.."),
  check("info").notEmpty().withMessage("Education Info Required.."),
  check("image").notEmpty().withMessage("Education Image Required.."),
  check("creator")
    .notEmpty()
    .withMessage("Creator id Required..")
    .custom(async (val, { req }) => {
      const user = await User.findById(val);
      if (!user) {
        throw Error(`The Articles must belong to valid User id ${val}`);
      }
    }),
  check("ratings").optional(),
  validatorMiddlware,
];

exports.getEducationValidator = [
  check("id").isMongoId().withMessage("Invalid ID Format"),
  validatorMiddlware,
];

exports.updateEducationValidator = [
  check("id").isMongoId().withMessage("Invalid ID Format"),
  validatorMiddlware,
];
exports.deleteEducationValidator = [
  check("id").isMongoId().withMessage("Invalid ID Format"),
  validatorMiddlware,
];
