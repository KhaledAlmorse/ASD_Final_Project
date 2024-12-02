const asyncHandler = require("express-async-handler");

const ApiError = require("../utils/apiError");
const User = require("../models/userModel");

exports.createUser = asyncHandler(async (req, res) => {
  const user = await User.create({ userName: req.body.userName });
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
    { userName: req.body.userName },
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
