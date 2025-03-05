const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const multer = require("multer");

const { cloudinaryConfig } = require("../utils/cloudinary");

const ApiError = require("../utils/apiError");
const User = require("../models/userModel");
const createToken = require("../utils/createToken");
const factory = require("./handlersFactory");

//*1- DiskStorage engine
const multerStorage = multer.diskStorage({});

const multerFilter = function (req, file, cb) {
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(new ApiError(`Only Image Allowed`, 400), false);
  }
};

const upload = multer({ storage: multerStorage, fileFilter: multerFilter });

exports.uploadUserImage = upload.single("image");

exports.uploadToCaloud = asyncHandler(async (req, res, next) => {
  if (req.file) {
    console.log(req.file);

    const data = await cloudinaryConfig().uploader.upload(req.file.path, {
      folder: "Cloud/Remote",
      resource_type: "image",
      use_filename: true,
    });

    req.body.image = data.secure_url;
  }
  next();
});
/**
 * Create User
 * @router Post /api/v1/users
 * @access private/user
 */

exports.createUser = factory.createOne(User);

/**
 * Get All User
 * @router Get /api/v1/users
 * @access private/user
 */
exports.getAllUsers = factory.getAll(User);

/**
 * Get Spesific User
 * @router Get /api/v1/users/:id
 * @access private/user
 */

exports.getSpecificUser = factory.getOne(User);

/**
 * Update User Data
 * @router Put /api/v1/users/:id
 * @access private/user
 */
exports.updateUser = factory.updateOne(User);

/**
 * Delete User Data
 * @router Delete /api/v1/users/:id
 * @access private/user
 */
exports.deleteUser = factory.deleteOne(User);

/**
 * Update User Password
 * @router Put /api/v1/users/changePassword/:id
 * @access private/user
 */
exports.changePassword = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  const user = await User.findByIdAndUpdate(
    id,
    {
      password: await bcrypt.hash(req.body.password, 12),
      passwordChangedAt: Date.now(),
    },
    { new: true }
  );
  if (!user) {
    return next(new ApiError(`There is no user for this id ${id}`, 404));
  }
  res.status(200).json({ data: user });
});

/**
 * Get Logged User
 * @router Get /api/v1/users/getMe
 * @access protect/user
 */

exports.getLoggedUserData = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new ApiError(`There is no user for this id:${req.user.id}`));
  }
  res.status(200).json({ data: user });
});

/**
 * Update Logged User Password
 * @router Put /api/v1/users/updateMyPassword
 * @access protect/user
 */

exports.updateLoggedUserPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      password: await bcrypt.hash(req.body.password, 12),
      passwordChangedAt: Date.now(),
    },
    { new: true }
  );

  const token = createToken(user._id);

  res.status(200).json({ data: user, token });
});

/**
 * Update Logged User Password
 * @router Put /api/v1/users/updateMe
 * @access protect/user
 */

exports.updateLoggedUserData = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      userName: req.body.userName,
      phone: req.body.phone,
      email: req.body.email,
    },
    { new: true }
  );
  if (!user) {
    return next(new ApiError(`There is no user for this id ${id}`, 404));
  }
  res.status(200).json({ data: user });
});

/**
 * Delete User Data
 * @router Delete /api/v1/users/:id
 * @access private/user
 */
exports.deleteLoggedUserData = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.user._id, { active: false });
  if (!user) {
    return next(
      new ApiError(`There is no user for this id ${req.user._id}`, 404)
    );
  }
  res.status(200).json({ status: "Success" });
});

exports.activateLoggedUserData = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.user._id, { active: true });
  if (!user) {
    return next(
      new ApiError(`There is no user for this id ${req.user._id}`, 404)
    );
  }
  res.status(200).json({ status: "Success" });
});
