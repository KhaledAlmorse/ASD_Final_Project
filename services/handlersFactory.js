const asyncHandler = require("express-async-handler");
const ApiError = require("../utils/apiError");
const ApiFeatures = require("../utils/apiFeatures");

exports.deleteOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const document = await Model.findByIdAndDelete(req.params.id);
    if (!document) {
      return next(
        new ApiError(`There is no doctor for this id: ${req.params.id}`)
      );
    }
    res.status(200).json({ status: "Deleted..." });
  });

exports.updateOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const document = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!document) {
      return next(
        new ApiError(`There is no document for this id: ${req.params.id}`)
      );
    }
    res.status(200).json({ status: "Success", data: document });
  });

exports.createOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const document = await Model.create(req.body);
    res.status(201).json({ status: "Success", data: document });
  });

exports.getOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const document = await Model.findById(req.params.id);
    if (!document) {
      return next(
        new ApiError(`There is no document for this id: ${req.params.id}`)
      );
    }

    res.status(200).json({ status: "Success", data: document });
  });

exports.getAll = (Model) =>
  asyncHandler(async (req, res, next) => {
    //* Bulid Query
    const documentCounts = await Model.countDocuments();
    const apiFeatures = new ApiFeatures(Model.find(), req.query)
      .paginate(documentCounts)
      .filter()
      .sort()
      .limitFields()
      .Search();

    //* Execute query
    const { mongooseQuery, pagenationResult } = apiFeatures;
    const document = await mongooseQuery;

    res
      .status(200)
      .json({ results: document.length, pagenationResult, data: document });
  });
