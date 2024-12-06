const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");

const User = require("../models/userModel");
const ApiError = require("../utils/apiError");

const createToken = (payload) =>
  jwt.sign({ userId: payload }, process.env.JWT_SCRET_KEY, {
    expiresIn: process.env.JWT_EXPIRE_TIME,
  });
/**
 * Singup For User
 * @router Post /api/v1/auth/singup
 * @access public/parent
 */

exports.singupForUser = asyncHandler(async (req, res) => {
  //*1- create User
  const user = await User.create({
    userName: req.body.userName,
    email: req.body.email,
    phone: req.body.phone,
    password: req.body.password,
  });

  //*2-Generate Token
  const token = createToken(user._id);

  res.status(200).json({ data: user, token });
});

/**
 * Login For User
 * @router Post /api/v1/auth/login
 * @access public/parent
 */
exports.loginForUser = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    return next(new ApiError(`Incorrect Email or Password`, 401));
  }

  const token = createToken(user._id);

  res.status(200).json({ data: user, token });
});

//*
exports.protect = asyncHandler(async (req, res, next) => {
  //1-check if token exist , if exist get it
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }
  if (!token) {
    return next(
      new ApiError("you are not login, please login to access this route", 401)
    );
  }
  //2-verify token (no change happens ,expired token )
  const decoded = jwt.verify(token, process.env.JWT_SCRET_KEY);

  //3-check if user exsits
  const currentUser = await User.findById(decoded.userId);
  if (!currentUser) {
    return next(
      new ApiError(
        `The user that belong to this token does no longer exist`,
        404
      )
    );
  }

  if (currentUser.passwordChangedAt) {
    const passChangedTimestamp = parseInt(
      currentUser.passwordChangedAt.getTime() / 1000,
      10
    );
    if (passChangedTimestamp > decoded.iat) {
      return next(
        new ApiError(
          `User recently changed his password, please login again..`,
          401
        )
      );
    }
  }

  req.user = currentUser;

  next();
});

// @desc:  Authorization[user Permission]
//["manger","admin"]
exports.allowedTo = (...roles) =>
  asyncHandler(async (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError("you are not allow to access this route", 403));
    }
    next();
  });
