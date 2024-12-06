const express = require("express");

const { singupForUser, loginForUser } = require("../services/authServices");

const {
  singupForUserValidator,
  loginForUserValidator,
} = require("../utils/validator/authValidator");

const router = express();

router.route("/singup").post(singupForUserValidator, singupForUser);
router.route("/login").post(loginForUserValidator, loginForUser);

module.exports = router;
