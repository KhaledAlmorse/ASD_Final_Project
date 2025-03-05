const express = require("express");

const {
  createParent,
  getAllParents,
  getSpecificParents,
  updateSpecificParents,
  deleteSpecificParents,
  getLoggedParentData,
  updateLoggedParentPassword,
  updateLoggedParentData,
  deleteLoggedParentData,
  activateLoggedParentData,
  uploadToCaloud,
  uploadUserImage,
} = require("../services/parentServices");

const AuthServices = require("../services/authServices");

const {
  createParentValidator,
  getParentValidaotr,
  updateParentValidator,
  deleteParentValidaotr,
  changeLoggedParentPasswordValidator,
} = require("../utils/validator/parentValidator");

const router = express();

//*Protect parent route
router
  .route("/getParentData")
  .get(
    AuthServices.protectForParent,
    AuthServices.allowedToForParent("parent"),
    getLoggedParentData
  );

router
  .route("/updateMypassword")
  .put(
    AuthServices.protectForParent,
    AuthServices.allowedToForParent("parent"),
    changeLoggedParentPasswordValidator,
    updateLoggedParentPassword
  );

router
  .route("/updateMe")
  .put(
    AuthServices.protectForParent,
    AuthServices.allowedToForParent("parent"),
    updateLoggedParentData
  );

router
  .route("/deleteMe")
  .put(
    AuthServices.protectForParent,
    AuthServices.allowedToForParent("parent"),
    deleteLoggedParentData
  );

router
  .route("/activeMe")
  .put(
    AuthServices.protectForParent,
    AuthServices.allowedToForParent("parent"),
    activateLoggedParentData
  );

// router.use(AuthServices.protectForUser, AuthServices.allowedTo("admin"));

router
  .route("/")
  .post(uploadUserImage, uploadToCaloud, createParentValidator, createParent)
  .get(getAllParents);
router
  .route("/:id")
  .get(getParentValidaotr, getSpecificParents)
  .put(updateParentValidator, updateSpecificParents)
  .delete(deleteParentValidaotr, deleteSpecificParents);

module.exports = router;
