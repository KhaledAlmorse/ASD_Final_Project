const express = require("express");
const {
  createAppointment,
  getAvailableAppointments,
  bookAppointment,
  getPatientBookings,
  confirmAppointment,
  cancelAppointment,
  getDoctorAppointments,
  updateAppointment,
  getAllBookings,
} = require("../services/appointmentServices");

const AuthServices = require("../services/authServices");

const router = express();

router
  .route("/createAppointment")
  .post(
    AuthServices.protectForDoctor,
    AuthServices.allowedToForDoctor("doctor"),
    createAppointment
  );
router
  .route("/getDoctorAppointments")
  .get(
    AuthServices.protectForDoctor,
    AuthServices.allowedToForDoctor("doctor"),
    getDoctorAppointments
  );
router
  .route("/updateAppointment")
  .put(
    AuthServices.protectForDoctor,
    AuthServices.allowedToForDoctor("doctor"),
    updateAppointment
  );

router
  .route("/bookAppointment")
  .post(
    AuthServices.protectForUser,
    AuthServices.allowedTo("user"),
    bookAppointment
  );

router
  .route("/")
  .get(
    AuthServices.protectForUser,
    AuthServices.allowedTo("user"),
    getPatientBookings
  );

router.route("/getapp").get(getAvailableAppointments);
router.route("/getall").get(getAllBookings);

router
  .route("/confirm")
  .get(
    AuthServices.protectForDoctor,
    AuthServices.allowedToForDoctor("doctor"),
    confirmAppointment
  );

router
  .route("/cancel")
  .get(
    AuthServices.protectForUser,
    AuthServices.allowedTo("user"),
    cancelAppointment
  );

module.exports = router;
