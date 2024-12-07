const crypto = require("crypto");

const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/userModel");

const ApiError = require("../utils/apiError");
const sendEmail = require("../utils/sendEmail");

const createToken = require("../utils/createToken");
const Parent = require("../models/parentModel");

/**
 * Singup For User
 * @router Post /api/v1/auth/singupForUser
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

  //* Generate reset random 6 digit and save it in
  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const hashResetCode = crypto
    .createHash("sha256")
    .update(resetCode)
    .digest("hex");

  //* save hashed Email rest code into db
  user.emailResetCode = hashResetCode;
  //* add expiration time for Email reset code (10 mints)
  user.emailResetExpire = Date.now() + 10 * 60 * 1000;

  user.emailResetVerfied = false;
  user.save();

  //*1-Send reset Code To email in body
  let message = `Hi ${user.userName},\n We received a request to reset the Email on your ASD Account. \n ${resetCode} \n Enter this code to complete the reset. \n Thanks for helping us keep your account secure.\n The ASD Team`;

  try {
    await sendEmail({
      email: req.body.email,
      subject: "Your Email reset code(valide for 10 mints)",
      message,
    });
  } catch (error) {
    user.emailResetCode = undefined;
    user.emailResetExpire = undefined;
    user.emailResetVerfied = undefined;
    await user.save();
    return next(new ApiError(`There is an error in sending email`, 500));
  }

  //*2-Generate Token
  const token = createToken(user._id);

  res.status(200).json({ data: user, token });
});
/**
 * Verify Email Reset Code
 * @router Post /api/v1/auth/verifyemail
 * @access public/parent
 */

exports.verifyEmailResetCode = asyncHandler(async (req, res, next) => {
  //*1-Get user based on reset code
  const hashResetCode = crypto
    .createHash("sha256")
    .update(req.body.resetCode)
    .digest("hex");

  const user = await User.findOne({
    emailResetCode: hashResetCode,
  });

  if (!user) {
    return next(new ApiError(`Reset code invalid or expired`, 404));
  }
  user.emailResetVerfied = true;
  await user.save();

  res.status(200).json({ message: "Verify Success.." });
});
/**
 * Singup For User
 * @router Post /api/v1/auth/singupForParent
 * @access public/parent
 */
exports.singupForParent = asyncHandler(async (req, res, next) => {
  const parent = await Parent.create({
    user: req.user._id,
    childName: req.body.childName,
    birthday: req.body.birthday,
    gender: req.body.gender,
    address: req.body.address,
    healthDetails: req.body.healthDetails,
  });

  const token = createToken(parent._id);
  res.status(200).json({ status: "Success", data: parent, token });
});

exports.loginForParent = asyncHandler(async (req, res, next) => {
  //1-get user based on email(from req.body)
  //2-check if password is correct
  const currentUser = await User.findOne({ email: req.body.email });
  if (
    !currentUser ||
    !(await bcrypt.compare(req.body.password, currentUser.password))
  ) {
    return next(new ApiError(`Invalid Email or Password..`, 404));
  }
  console.log(currentUser._id);
  //3-get parent document for this user_id
  const parent = await Parent.findOne({ user: currentUser._id }); // Use findOne with a query
  if (!parent) {
    return next(new ApiError(`Parent not found for this user.`, 404));
  }
  //4-create token and send the data and token to user as resposne
  const token = createToken(parent._id);
  res.status(200).json({ data: parent, token });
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
  if (!user.emailResetVerfied) {
    return next(
      new ApiError(`Your are not verify your account, please try again`, 404)
    );
  }

  user.emailResetCode = undefined;
  user.emailResetExpire = undefined;
  user.emailResetVerfied = undefined;
  // await user.save();

  const token = createToken(user._id);

  res.status(200).json({ data: user, token });
});

//*
exports.protectForUser = asyncHandler(async (req, res, next) => {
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

exports.protectForParent = asyncHandler(async (req, res, next) => {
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
  const currentParent = await Parent.findById(decoded.userId);
  if (!currentParent) {
    return next(
      new ApiError(
        `The user that belong to this token does no longer exist`,
        404
      )
    );
  }

  const user = await User.findById(currentParent.user);

  if (user.passwordChangedAtForParent) {
    const passChangedTimestamp = parseInt(
      user.passwordChangedAtForParent.getTime() / 1000,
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

  req.parent = currentParent;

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

/**
 * Forgot Password Reset Code
 * @router Post /api/v1/auth/forgotPassword
 * @access public/parent
 */
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  //*1- Get User by email
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(
      new ApiError(`There is no user for this email ${req.body.email}`, 404)
    );
  }
  //*2-if user exist, Generate reset random 6 digit and save it in
  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const hashResetCode = crypto
    .createHash("sha256")
    .update(resetCode)
    .digest("hex");

  //* save hashed password rest code into db
  user.passwordResetCode = hashResetCode;
  //* add expiration time for password reset code (10 mints)
  user.passwordResetExpire = Date.now() + 10 * 60 * 1000;

  user.passwordResetVerfied = false;
  user.save();
  //*3-send the reset code via email
  let message = `Hi ${user.userName},\n We received a request to reset the password on your ASD Account. \n ${resetCode} \n Enter this code to complete the reset. \n Thanks for helping us keep your account secure.\n The ASD Team`;

  try {
    await sendEmail({
      email: req.body.email,
      subject: "Your password reset code(valide for 10 mints)",
      message,
    });
  } catch (error) {
    user.passwordResetCode = undefined;
    user.passwordResetExpire = undefined;
    user.passwordResetVerfied = undefined;
    await user.save();
    return next(new ApiError(`There is an error in sending email`, 500));
  }

  res
    .status(200)
    .json({ status: "Success", message: "Reset Code sent to email" });
});

/**
 * Verify Password Reset Code
 * @router Post /api/v1/auth/verifyPassword
 * @access public/parent
 */
exports.verifyPasswordResetCode = asyncHandler(async (req, res, next) => {
  //*1-Get user based on reset code

  const hashResetCode = crypto
    .createHash("sha256")
    .update(req.body.resetCode)
    .digest("hex");

  const user = await User.findOne({
    passwordResetCode: hashResetCode,
    passwordResetExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(new ApiError(`Reset code invalid or expired`, 404));
  }
  user.passwordResetVerfied = true;
  await user.save();

  res.status(200).json({ message: "Verify Success.." });
});

/**
 * Reset Password
 * @router Post /api/v1/auth/resetPasseword
 * @access public/parent
 */
exports.resetPasseword = asyncHandler(async (req, res, next) => {
  //*1-find user based on email in body
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(
      new ApiError(`There is no user for this email: ${req.body.email}`, 404)
    );
  }
  if (!user.passwordResetVerfied) {
    return next(new ApiError(`Reset code not verified`, 400));
  }
  user.password = req.body.newPassword;
  user.passwordResetCode = undefined;
  user.passwordResetExpire = undefined;
  user.passwordResetVerfied = undefined;

  await user.save();

  const token = createToken(user._id);

  res.status(200).json({ message: "Reset Code Succsesfully...", token });
});
