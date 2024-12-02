const express = require("express");

const {
  createUser,
  getAllUsers,
  getSpecificUser,
  updateUser,
  deleteUser,
} = require("../services/userServices");

const {
  createUserValidator,
  geteUserValidator,
  updateUserValidator,
  deleteUserValidator,
} = require("../utils/validator/userValidator");
const router = express();

router.route("/").post(createUserValidator, createUser).get(getAllUsers);
router
  .route("/:id")
  .get(geteUserValidator, getSpecificUser)
  .put(updateUserValidator, updateUser)
  .delete(deleteUserValidator, deleteUser);

module.exports = router;
