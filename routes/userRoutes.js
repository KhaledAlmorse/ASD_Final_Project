const express = require("express");

const {
  createUser,
  getAllUsers,
  getSpecificUser,
  updateUser,
  changePassword,
  deleteUser,
} = require("../services/userServices");

const {
  createUserValidator,
  geteUserValidator,
  updateUserValidator,
  changePasswordValidator,
  deleteUserValidator,
} = require("../utils/validator/userValidator");
const router = express();

router.route("/").post(createUserValidator, createUser).get(getAllUsers);
router
  .route("/:id")
  .get(geteUserValidator, getSpecificUser)
  .put(updateUserValidator, updateUser)
  .delete(deleteUserValidator, deleteUser);

router
  .route("/changePassword/:id")
  .put(changePasswordValidator, changePassword);

module.exports = router;
