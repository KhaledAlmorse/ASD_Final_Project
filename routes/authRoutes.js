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
  loginForParent,
  singupForDoctor,
  loginForDoctor,
  saveDoctorLicense,
  uploadDoctorMedicalLicense,
} = require("../services/authServices");

const {
  singupForUserValidator,
  loginForUserValidator,
  singupForParentValidator,
  singupForDoctorValidator,
} = require("../utils/validator/authValidator");

const router = express();

router.route("/singupForUser").post(singupForUserValidator, singupForUser);
router.route("/verifyemail").post(verifyEmailResetCode);
router.route("/login").post(loginForUserValidator, loginForUser);
router.route("/forgotPassword").post(forgotPassword);
router.route("/verifyPassword").post(verifyPasswordResetCode);
router.route("/resetPasseword").post(resetPasseword);

//*  Parent *******
router
  .route("/singupForParent")
  .post(protectForUser, singupForParentValidator, singupForParent);
router.route("/loginForParent").post(loginForParent);

//*  Doctor *******
router
  .route("/singupForDoctor")
  .post(
    protectForUser,
    uploadDoctorMedicalLicense,
    saveDoctorLicense,
    singupForDoctorValidator,
    singupForDoctor
  );
router.route("/loginForDoctor").post(loginForDoctor);

module.exports = router;
