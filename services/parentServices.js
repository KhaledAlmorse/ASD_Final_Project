const asyncHandler = require("express-async-handler");

const ApiError = require("../utils/apiError");
const Parent = require("../models/parentModel");

/**
 * Create Parent
 * @router Post /api/v1/parents
 * @access private/parent
 */

exports.createParent = asyncHandler(async (req, res) => {
  const parent = await Parent.create(req.body);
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
