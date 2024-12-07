const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");

const ApiError = require("../utils/apiError");
const Parent = require("../models/parentModel");
const User = require("../models/userModel");
const createToken = require("../utils/createToken");

/**
 * Create Parent
 * @router Post /api/v1/parents
 * @access private/parent
 */

exports.createParent = asyncHandler(async (req, res) => {
  const parent = await Parent.create({
    user: req.user._id,
    childName: req.body.childName,
    birthday: req.body.birthday,
    gender: req.body.gender,
    address: req.body.address,
    healthDetails: req.body.healthDetails,
  });
  res.status(201).json({ data: parent });
});

/**
 * Get All Parent
 * @router Post /api/v1/parents
 * @access private/Parent
 */

exports.getAllParents = asyncHandler(async (req, res) => {
  const parent = await Parent.find({});
  res.status(200).json({ results: parent.length, data: parent });
});

/**
 * Get Specific Parent
 * @router Post /api/v1/parents/:id
 * @access private/Parent
 */

exports.getSpecificParents = asyncHandler(async (req, res, next) => {
  const parent = await Parent.findById(req.params.id).populate({
    path: "user",
    select: "userName email -_id",
  });
  if (!parent) {
    return next(
      new ApiError(`There is no Parent for this Id:${req.params.id}`)
    );
  }
  res.status(200).json({ results: parent.length, data: parent });
});

/**
 * Update Specific Parent
 * @router Put /api/v1/parents/:id
 * @access private/Parent
 */

exports.updateSpecificParents = asyncHandler(async (req, res, next) => {
  const parent = await Parent.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  if (!parent) {
    return next(
      new ApiError(`There is no Parent for this Id:${req.params.id}`)
    );
  }
  res.status(200).json({ data: parent });
});

/**
 * Delete Specific Parent
 * @router delete /api/v1/parents/:id
 * @access private/Parent
 */

exports.deleteSpecificParents = asyncHandler(async (req, res, next) => {
  const parent = await Parent.findByIdAndDelete(req.params.id);
  if (!parent) {
    return next(
      new ApiError(`There is no Parent for this Id:${req.params.id}`)
    );
  }
  res.status(200).json({ msg: "Deleted...." });
});

// /**
//  * Get Logged Parent
//  * @router Get /api/v1/parents/getMe
//  * @access protect/parent
//  */
exports.getLoggedParentData = asyncHandler(async (req, res, next) => {
  const parent = await Parent.findById(req.parent._id).populate({
    path: "user",
    select: "userName email password active",
  });
  if (!parent) {
    return next(new ApiError(`There is no user for this id:${req.parent.id}`));
  }

  res.status(200).json({ data: parent });
});

/**
 * Update Logged Parent Password
 * @router Put /api/v1/parents/updateMyPassword
 * @access protect/user
 */

exports.updateLoggedParentPassword = asyncHandler(async (req, res, next) => {
  //1-get user based on req.parent.user
  //2-change the password

  const user = await User.findByIdAndUpdate(
    req.parent.user,
    {
      password: await bcrypt.hash(req.body.password, 12),
      passwordChangedAtForParent: Date.now(),
    },
    { new: true }
  );

  //3-generate token and send the response
  const token = createToken(req.parent._id);
  res.status(200).json({ data: req.parent, token });
});

/**
 * Update Logged Parent Password
 * @router Put /api/v1/parents/updateMe
 * @access protect/user
 */

exports.updateLoggedParentData = asyncHandler(async (req, res, next) => {
  const parent = await Parent.findById(req.parent._id).populate({
    path: "user",
    select: "userName email phone",
  });
  if (!parent) {
    return next(new ApiError("Parent not found..", 404));
  }

  parent.childName = req.body.childName;
  parent.birthday = req.body.birthday;
  parent.gender = req.body.gender;
  parent.address = req.body.address;
  parent.healthDetails = req.body.healthDetails;

  await parent.save();

  const user = await User.findById(parent.user);
  if (!user) {
    return next(new ApiError("User not found..", 404));
  }
  user.userName = req.body.userName;
  user.email = req.body.email;
  user.phone = req.body.phone;

  await user.save();

  res.status(200).json({ data: parent });
});

/**
 * Delete Parent Data
 * @router Delete /api/v1/users/deleteMe
 * @access private/user
 */
exports.deleteLoggedParentData = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.parent.user, { active: false });
  if (!user) {
    return next(
      new ApiError(`There is no user for this id ${req.user._id}`, 404)
    );
  }
  res.status(200).json({ status: "deActivate Success" });
});

/**
 * Active Parent Data
 * @router Delete /api/v1/parents/activeMe
 * @access private/user
 */
exports.activateLoggedParentData = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.parent.user, { active: true });
  if (!user) {
    return next(
      new ApiError(`There is no user for this id ${req.user._id}`, 404)
    );
  }
  res.status(200).json({ status: "Activate Success" });
});
