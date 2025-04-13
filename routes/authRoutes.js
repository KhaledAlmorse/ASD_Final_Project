const express = require("express");

const {
  singupForParent,
  loginForparent,
  forgotPassword,
  verifyPasswordResetCode,
  resetPasseword,
  verifyEmailResetCode,
  protectForParent,
  singupForDoctor,
  loginForDoctor,
  pdfName,
  uploadDoctorMedicalLicense,
} = require("../services/authServices");

const {
  singupForParentValidator,
  loginForParentValidator,
  singupForDoctorValidator,
} = require("../utils/validator/authValidator");

const router = express();

router
  .route("/singupForParent")
  .post(singupForParentValidator, singupForParent);
router.route("/verifyemail").post(verifyEmailResetCode);
router.route("/loginForParent").post(loginForParentValidator, loginForparent);
router.route("/forgotPassword").post(forgotPassword);
router.route("/verifyPassword").post(verifyPasswordResetCode);
router.route("/resetPasseword").post(resetPasseword);

//*  Doctor *******
router
  .route("/singupForDoctor")
  .post(
    protectForParent,
    uploadDoctorMedicalLicense,
    pdfName,
    singupForDoctorValidator,
    singupForDoctor
  );
router.route("/loginForDoctor").post(loginForDoctor);

module.exports = router;
