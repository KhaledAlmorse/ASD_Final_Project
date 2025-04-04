const express = require("express");
const {
  createArticle,
  getAllArticles,
  getSpecificArticle,
  updateSpecificArticle,
  deleteSpecificArticle,
  uploadToCaloud,
  uploadUserImage,
} = require("../services/educationServices");

const router = express.Router();

router
  .route("/")
  .get(getAllArticles)
  .post(uploadUserImage, uploadToCaloud, createArticle);

router
  .route("/:id")
  .get(getSpecificArticle)
  .put(uploadArticleImage, updateSpecificArticle)
  .delete(deleteSpecificArticle);

module.exports = router;
