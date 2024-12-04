const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");

const ApiError = require("../utils/apiError");
const User = require("../models/userModel");

exports.createUser = asyncHandler(async (req, res) => {
  const user = await User.create(req.body);
  res.status(201).json({ data: user });
});

exports.getAllUsers = asyncHandler(async (req, res) => {
  const user = await User.find();
  res.status(200).json({ data: user });
});

exports.getSpecificUser = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  const user = await User.findById(id);
  if (!user) {
    return next(new ApiError(`There is no user for this id ${id}`, 404));
  }
  res.status(200).json({ data: user });
});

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

exports.changePassword = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  const user = await User.findByIdAndUpdate(
    id,
    {
      password: await bcrypt.hash(req.body.password, 12),
    },
    { new: true }
  );
  if (!user) {
    return next(new ApiError(`There is no user for this id ${id}`, 404));
  }
  res.status(200).json({ data: user });
});

exports.deleteUser = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    return next(new ApiError(`There is no user for this id ${id}`, 404));
  }
  res.status(200).json({ msg: "Deleted..." });
});
