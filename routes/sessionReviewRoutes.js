const express = require("express");

const {
  addReviewToSession,
  getAllReviewOnSpecificSession,
  removeReviewFromSession,
} = require("../services/sessionReviewServices");

// const {
//   createReviewValidator,
//   getReviewValidator,
//   updateReviewValidator,
//   deleteReviewValidator,
// } = require("../utils/validator/reviewValidator");

const AuthServices = require("../services/authServices");

const router = express.Router();

router.use(
  AuthServices.protectForParent,
  AuthServices.allowedToParent("parent")
);

router
  .route("/:sessionId")
  .post(addReviewToSession)
  .get(getAllReviewOnSpecificSession)
  .delete(removeReviewFromSession);

module.exports = router;
