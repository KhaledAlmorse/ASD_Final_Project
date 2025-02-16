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

const {
  createAppointmentValidator,
  bookAppointmentValidator,
  confirmAppointmentValidator,
  getAvailableAppointmentsValidator,
  updateAppointmentValidator,
  getDoctorAppointmentsValidator,
  cancelAppointmentValidator,
} = require("../utils/validator/appointmentValidator");

const AuthServices = require("../services/authServices");

const router = express();

router
  .route("/createAppointment")
  .post(
    AuthServices.protectForDoctor,
    AuthServices.allowedToForDoctor("doctor"),
    createAppointmentValidator,
    createAppointment
  );
router
  .route("/getDoctorAppointments")
  .get(
    AuthServices.protectForDoctor,
    AuthServices.allowedToForDoctor("doctor"),
    getDoctorAppointmentsValidator,
    getDoctorAppointments
  );
router
  .route("/updateAppointment")
  .put(
    AuthServices.protectForDoctor,
    AuthServices.allowedToForDoctor("doctor"),
    updateAppointmentValidator,
    updateAppointment
  );

router
  .route("/bookAppointment")
  .post(
    AuthServices.protectForUser,
    AuthServices.allowedTo("user"),
    bookAppointmentValidator,
    bookAppointment
  );

router
  .route("/")
  .get(
    AuthServices.protectForUser,
    AuthServices.allowedTo("user"),
    getPatientBookings
  );

router
  .route("/getapp")
  .get(getAvailableAppointmentsValidator, getAvailableAppointments);
router.route("/getall").get(getAllBookings);

router
  .route("/confirm")
  .get(
    AuthServices.protectForDoctor,
    AuthServices.allowedToForDoctor("doctor"),
    confirmAppointmentValidator,
    confirmAppointment
  );

router
  .route("/cancel")
  .get(
    AuthServices.protectForUser,
    AuthServices.allowedTo("user"),
    cancelAppointmentValidator,
    cancelAppointment
  );

module.exports = router;
