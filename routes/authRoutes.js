const express = require("express");

const {
  singupForUser,
  loginForUser,
  forgotPassword,
  verifyPasswordResetCode,
  resetPasseword,
  verifyEmailResetCode,
  singupForParent,
  protectForUser,
  allowedTo,
  loginForParent,
} = require("../services/authServices");

const {
  singupForUserValidator,
  loginForUserValidator,
  singupForParentValidator,
} = require("../utils/validator/authValidator");

const router = express();

router.route("/singupForUser").post(singupForUserValidator, singupForUser);

router.route("/verifyemail").post(verifyEmailResetCode);
router.route("/login").post(loginForUserValidator, loginForUser);
router.route("/loginForParent").post(loginForParent);
router.route("/forgotPassword").post(forgotPassword);
router.route("/verifyPassword").post(verifyPasswordResetCode);
router.route("/resetPasseword").post(resetPasseword);
//*----------------------
router
  .route("/singupForParent")
  .post(protectForUser, singupForParentValidator, singupForParent);

module.exports = router;
