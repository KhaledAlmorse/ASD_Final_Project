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
  uploadUserImage,
  uploadToCaloud,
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

router
  .route("/getMe")
  .get(
    AuthServices.protectForUser,
    AuthServices.allowedTo("user"),
    getLoggedUserData
  );
router
  .route("/updateMypassword")
  .put(
    AuthServices.protectForUser,
    AuthServices.allowedTo("user"),
    changeLoggedUserPasswordValidator,
    updateLoggedUserPassword
  );

router
  .route("/updateMe")
  .put(
    AuthServices.protectForUser,
    AuthServices.allowedTo("user"),
    updateLoggedUserDataValidator,
    updateLoggedUserData
  );

router
  .route("/deleteMe")
  .put(
    AuthServices.protectForUser,
    AuthServices.allowedTo("user"),
    deleteLoggedUserData
  );

router
  .route("/activeMe")
  .put(
    AuthServices.protectForUser,
    AuthServices.allowedTo("user"),
    activateLoggedUserData
  );

//*Admin
// router.use(AuthServices.protectForUser, AuthServices.allowedTo("admin"));
router
  .route("/")
  .post(uploadUserImage, uploadToCaloud, createUserValidator, createUser)
  .get(getAllUsers);
router
  .route("/:id")
  .get(geteUserValidator, getSpecificUser)
  .put(uploadUserImage, uploadToCaloud, updateUserValidator, updateUser)
  .delete(deleteUserValidator, deleteUser);

router
  .route("/changePassword/:id")
  .put(changePasswordValidator, changePassword);

module.exports = router;
