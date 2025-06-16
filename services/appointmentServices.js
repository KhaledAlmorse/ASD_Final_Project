const asyncHandler = require("express-async-handler");

const ApiError = require("../utils/apiError");
const Doctor = require("../models/doctorModel");
const Appointment = require("../models/appointmentModel");
const Parent = require("../models/parentModel");
const sendEmail = require("../utils/sendEmail");

//** 1- Doctor Creates Available Time Slots
//* protected as doctor
exports.createAppointment = asyncHandler(async (req, res, next) => {
  const doctorId = req.doctor._id;
  const { availableSlots } = req.body; // [{ date, day, time }]

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    return next(
      new ApiError(`There is no doctor for this id: ${doctorId}`, 404)
    );
  }

  // Group time slots by date + day
  const groupedSlots = {};
  for (const slot of availableSlots) {
    const key = `${slot.date}-${slot.day}`;
    if (!groupedSlots[key]) {
      groupedSlots[key] = {
        date: slot.date,
        day: slot.day,
        times: [],
      };
    }
    groupedSlots[key].times.push(slot.time);
  }

  // Prepare bulk operations
  const operations = Object.values(groupedSlots).map(
    ({ date, day, times }) => ({
      updateOne: {
        filter: { doctorId, date, day },
        update: {
          $addToSet: { time: { $each: times } }, // Add only new times
          $setOnInsert: { status: "available" }, // Set status only if new
        },
        upsert: true,
      },
    })
  );

  // Execute all updates in a single bulk write
  await Appointment.bulkWrite(operations);

  // Fetch the updated appointments to return
  const updatedAppointments = await Appointment.find({
    doctorId,
    date: { $in: availableSlots.map((slot) => slot.date) },
  });

  res.status(200).json({
    message: "Appointment slots created successfully",
    appointments: updatedAppointments,
  });
});

//** 2- get Doctor Appointments
exports.getDoctorAppointments = asyncHandler(async (req, res, next) => {
  const { doctorId } = req.body;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    return next(
      new ApiError(`There is no doctor for this id :${doctorId}`, 404)
    );
  }

  const appointment = await Appointment.find({
    doctorId,
    status: "booked",
  });

  res.status(200).json({ message: "Doctor's Appointments", appointment });
});

//** 3- update Appointment For Doctor
exports.updateAppointment = asyncHandler(async (req, res, next) => {
  const { appointmentId, date, day, time } = req.body;

  const appointment = await Appointment.findById(appointmentId);

  if (!appointment) {
    return next(
      new ApiError(`No appointment found for ID: ${appointmentId}`, 404)
    );
  }

  const doctor = await Doctor.findById(appointment.doctorId);

  if (!doctor) {
    return next(
      new ApiError(
        `The Doctor Belong To This Appointment No longer Exist Id: ${appointment.doctorId}`,
        404
      )
    );
  }

  if (appointment.doctorId.toString() !== req.doctor._id.toString()) {
    return next(new ApiError("Unauthorized doctor", 403));
  }

  appointment.date = date || appointment.date;
  appointment.time = time || appointment.time;
  appointment.day = day || appointment.day;
  await appointment.save();

  res.status(200).json({ message: "Appointment updated", appointment });
});

//** 4- delete Appointment For Doctor
exports.deleteAppointment = asyncHandler(async (req, res, next) => {
  const { appointmentId } = req.body;

  const appointment = await Appointment.findByIdAndDelete(appointmentId);
  if (!appointment) {
    return next(
      new ApiError(`No appointment found for ID: ${appointmentId}`, 404)
    );
  }

  const doctor = await Doctor.findById(appointment.doctorId);

  if (!doctor) {
    return next(
      new ApiError(
        `The Doctor Belong To This Appointment No longer Exist Id: ${appointment.doctorId}`,
        404
      )
    );
  }

  if (appointment.doctorId.toString() !== req.doctor._id.toString()) {
    return next(new ApiError("Unauthorized doctor", 403));
  }

  res.status(200).json({ message: "Appointment deleted" });
});

//** 5- Get Available Appointments
exports.getAvailableAppointments = asyncHandler(async (req, res, next) => {
  const { doctorId } = req.body;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    return next(
      new ApiError(`There is no doctor for this id ${doctorId}`, 404)
    );
  }

  let availableAppointments = await Appointment.find({
    doctorId,
    status: { $in: ["available", "cancelled"] },
  }).select("date time day");

  // فلتر المواعيد اللي لسه فيها أوقات
  availableAppointments = availableAppointments.filter(
    (app) => app.time.length > 0
  );

  if (availableAppointments.length === 0) {
    return next(
      new ApiError(
        `There is no available Appointments for this doctor ${doctorId}`,
        404
      )
    );
  }

  res.status(200).json({
    message: "Available Appointments",
    data: availableAppointments,
  });
});

//** 6- User Books an Appointment
//* protected as parent
exports.bookAppointment = asyncHandler(async (req, res, next) => {
  const { doctorId, date, day, time } = req.body;
  const parentId = req.parent._id;

  // 1. التحقق من وجود الدكتور
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    return next(
      new ApiError(`There is no doctor for this id: ${doctorId}`, 404)
    );
  }

  // 2. الحصول على الموعد المتاح
  const appointment = await Appointment.findOne({
    doctorId,
    date,
    day,
    status: "available",
    time: { $in: [time] },
  });

  if (!appointment) {
    return next(new ApiError(`Selected time slot is not available`, 404));
  }

  // 3. التأكد أن الوقت موجود فعلاً (زيادة أمان)
  if (!appointment.time.includes(time)) {
    return next(new ApiError(`Time slot is not found in appointment`, 400));
  }

  appointment.time = appointment.time.filter((t) => t !== time);

  appointment.parentId = parentId;

  if (appointment.time.length === 0) {
    appointment.status = "booked";
  }

  await appointment.save();

  res.status(201).json({
    message: "Appointment booked successfully",
    data: appointment,
    bookedTime: time,
  });
});

//* 7- Get Patient's Booked Appointments
//* protected as parent
exports.getPatientBookings = asyncHandler(async (req, res, next) => {
  const parentId = req.parent._id;

  const appointment = await Appointment.find({ parentId });
  if (!appointment) {
    return next(
      new ApiError(`There is no any appointment to this user ${parentId}`, 404)
    );
  }

  res.status(200).json({ appointment });
});

//* 8- Get All Oppointement for Admin
exports.getAllAppointment = asyncHandler(async (req, res, next) => {
  const appointment = await Appointment.find();
  res.status(200).json({ appointment });
});

//** 9- Cancel Appointment
//* protected as parent
exports.cancelAppointment = asyncHandler(async (req, res, next) => {
  const { appointmentId } = req.body;
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    return next(
      new ApiError(`There is no appointment for this id:${appointmentId}`, 404)
    );
  }

  const parent = await Parent.findById(appointment.parentId);
  if (!parent) {
    return next(new ApiError(`Parent not found for this appointment`, 404));
  }

  if (appointment.parentId.toString() !== req.parent._id.toString()) {
    return next(
      new ApiError(
        `You not allowed to access this route -Unauthorized Parent- `,
        404
      )
    );
  }
  appointment.status = "cancelled";
  await appointment.save();

  // const doctor = await Doctor.findById(appointment.doctorId);
  // const user_doctor = await User.findById(doctor.user);
  // const user_parent = await User.findById(parent.user);

  // //* Send confirmation email
  // let message = `We have received your request to cancel your appointment with Parent. ${user_parent.userName} on ${appointment.date} at ${appointment.time} Your appointment has been successfully canceled.
  // .`;

  // try {
  //   await sendEmail({
  //     email: user_doctor.email,
  //     subject: "Appointment Cancelled",
  //     message,
  //   });
  // } catch (error) {
  //   return next(new ApiError(`There was an error sending the email`, 500));
  // }

  res
    .status(200)
    .json({ message: "Appointment cancelled successfully", appointment });
});

//** 10- Confirm Appointment
//* protected as doctor
exports.confirmAppointment = asyncHandler(async (req, res, next) => {
  const { appointmentId } = req.body;
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    return next(
      new ApiError(`There is no appointment for this id:${appointmentId}`, 404)
    );
  }

  const parent = await Parent.findById(appointment.parentId);
  if (!parent) {
    return next(new ApiError(`Parent not found for this appointment`, 404));
  }

  const doctor = await Doctor.findById(appointment.doctorId);
  if (!doctor) {
    return next(new ApiError(`Doctor not found for this appointment`, 404));
  }

  if (appointment.doctorId.toString() !== req.doctor._id.toString()) {
    return next(
      new ApiError(
        `You not allowed to access this route -Unauthorized Doctor- `,
        404
      )
    );
  }

  appointment.status = "confirmed";
  await appointment.save();

  // // const doctor = await Doctor.findById(appointment.doctorId);
  // const user_doctor = await User.findById(doctor.user);
  // const user_parent = await User.findById(parent.user);

  // //* Send confirmation email
  // let message = `We’re pleased to inform you that your appointment with Dr. ${user_doctor.userName} on ${appointment.date} at ${appointment.time} has been confirmed.`;

  // try {
  //   await sendEmail({
  //     email: user_parent.email,
  //     subject: "Appointment Confirmation",
  //     message,
  //   });
  // } catch (error) {
  //   return next(new ApiError(`There was an error sending the email`, 500));
  // }

  res
    .status(200)
    .json({ message: "Appointment confirmed successfully", appointment });
});

//----------------------
//** 11- Get All Doctors Booked by a Specific Parent
//* protected as parent
exports.getDoctorsForParent = asyncHandler(async (req, res, next) => {
  const parentId = req.parent._id;

  const doctorIds = await Appointment.find({
    parentId,
    status: "booked",
  }).distinct("doctorId");

  if (!doctorIds || doctorIds.length === 0) {
    return next(new ApiError(`No doctors found for this parent`, 404));
  }

  const doctors = await Doctor.find({ _id: { $in: doctorIds } }).select(
    "parent"
  );

  res.status(200).json({
    message: "Doctors connected to this parent",
    doctors,
  });
});

//** 11- Get All Doctors Booked by a Specific Parent
//* protected as parent
exports.getAllRegisterParentsForDoctor = asyncHandler(
  async (req, res, next) => {
    const doctorId = req.doctor._id;

    const parentIds = await Appointment.find({
      doctorId,
      status: "booked",
    }).distinct("parentId");

    if (!parentIds || parentIds.length === 0) {
      return next(
        new ApiError(`No parent registered found for this doctors`, 404)
      );
    }

    const parents = await Parent.find({ _id: { $in: parentIds } }).select(
      "userName email"
    );

    res.status(200).json({
      message: "parents connected to this doctor",
      parents,
    });
  }
);
