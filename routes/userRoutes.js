const express = require("express");

const {
  createUser,
  getAllUsers,
  getSpecificUser,
  updateUser,
  changePassword,
  deleteUser,
  getLoggedUserData,
  updateLoggedUserPassword,
  updateLoggedUserData,
  deleteLoggedUserData,
  activateLoggedUserData,
} = require("../services/userServices");

const AuthServices = require("../services/authServices");

const {
  createUserValidator,
  geteUserValidator,
  updateUserValidator,
  changePasswordValidator,
  deleteUserValidator,
  changeLoggedUserPasswordValidator,
  updateLoggedUserDataValidator,
} = require("../utils/validator/userValidator");
const router = express();

router.route("/getMe").get(AuthServices.protectForUser, getLoggedUserData);
router
  .route("/updateMypassword")
  .put(
    AuthServices.protectForUser,
    changeLoggedUserPasswordValidator,
    updateLoggedUserPassword
  );

router
  .route("/updateMe")
  .put(
    AuthServices.protectForUser,
    updateLoggedUserDataValidator,
    updateLoggedUserData
  );

router
  .route("/deleteMe")
  .put(AuthServices.protectForUser, deleteLoggedUserData);

router
  .route("/activeMe")
  .put(AuthServices.protectForUser, activateLoggedUserData);

//*Admin
router.use(AuthServices.protectForUser, AuthServices.allowedTo("admin"));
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
