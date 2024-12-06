const express = require("express");

const {
  createParent,
  getAllParents,
  getSpecificParents,
  updateSpecificParents,
  deleteSpecificParents,
} = require("../services/parentServices");

const {
  createParentValidator,
  getParentValidaotr,
  updateParentValidator,
  deleteParentValidaotr,
} = require("../utils/validator/parentValidator");

const router = express();

router.route("/").post(createParentValidator, createParent).get(getAllParents);
router
  .route("/:id")
  .get(getParentValidaotr, getSpecificParents)
  .put(updateParentValidator, updateSpecificParents)
  .delete(deleteParentValidaotr, deleteSpecificParents);

module.exports = router;
