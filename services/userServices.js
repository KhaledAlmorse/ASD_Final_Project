const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
const sharp = require("sharp");

const ApiError = require("../utils/apiError");
const User = require("../models/userModel");

const createToken = require("../utils/createToken");

//*1- DiskStorage engine
// const multerStorage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, "uploads/Users");
//   },
//   filename: function (req, file, cb) {
//     const ext = file.mimetype.split("/")[1];
//     const filename = `User-${uuidv4()}-${Date.now()}.${ext}`;
//     cb(null, filename);
//   },
// });
//*2- memoryStorage engine
const multerStorage = multer.memoryStorage();

const multerFilter = function (req, file, cb) {
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(new ApiError(`Only Image Allowed`, 400), false);
  }
};

const upload = multer({ storage: multerStorage, fileFilter: multerFilter });

exports.uploadUserImage = upload.single("image");

exports.resizeImage = asyncHandler(async (req, res, next) => {
  if (req.file) {
    const filename = `User-${uuidv4()}-${Date.now()}.jpeg`;
    await sharp(req.file.buffer)
      .resize(600, 600)
      .toFormat("jpeg")
      .jpeg({ quality: 90 })
      .toFile(`uploads/Users/${filename}`);

    req.body.image = filename;
  }
  next();
});
/**
 * Create User
 * @router Post /api/v1/users
 * @access private/user
 */

exports.createUser = asyncHandler(async (req, res) => {
  const user = await User.create(req.body);
  res.status(201).json({ data: user });
});

/**
 * Get All User
 * @router Get /api/v1/users
 * @access private/user
 */
exports.getAllUsers = asyncHandler(async (req, res) => {
  const user = await User.find();
  res.status(200).json({ results: user.length, data: user });
});

/**
 * Get Spesific User
 * @router Get /api/v1/users/:id
 * @access private/user
 */

exports.getSpecificUser = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  const user = await User.findById(id);
  if (!user) {
    return next(new ApiError(`There is no user for this id ${id}`, 404));
  }
  res.status(200).json({ data: user });
});

/**
 * Update User Data
 * @router Put /api/v1/users/:id
 * @access private/user
 */
exports.updateUser = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  const user = await User.findByIdAndUpdate(
    id,
    {
      userName: req.body.userName,
      phone: req.body.phone,
      email: req.body.email,
      role: req.body.role,
    },
    { new: true }
  );
  if (!user) {
    return next(new ApiError(`There is no user for this id ${id}`, 404));
  }
  res.status(200).json({ data: user });
});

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
 * Delete User Data
 * @router Delete /api/v1/users/:id
 * @access private/user
 */
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    return next(new ApiError(`There is no user for this id ${id}`, 404));
  }
  res.status(200).json({ msg: "Deleted..." });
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
