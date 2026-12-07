
import { Request, Response } from "express";
import mongoose from "mongoose";
import Appointment from "../models/appointment.model";

interface AuthRequest extends Request {
  userId?: string;
}

const getUserId = (req: AuthRequest) => {
  if (!req.userId || !mongoose.isValidObjectId(req.userId)) {
    return null;
  }

  return new mongoose.Types.ObjectId(req.userId);
};

export const createAppointment = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const { date, time } = req.body;

    if (!date || !time) {
      return res.status(400).json({
        success: false,
        message: "Date and time are required",
      });
    }

    const appointmentDate = new Date(date);

    if (isNaN(appointmentDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date",
      });
    }

    if (appointmentDate.getTime() <= Date.now()) {
      return res.status(400).json({
        success: false,
        message: "Appointment date must be in the future",
      });
    }

    const existingAppointment = await Appointment.findOne({
      date: appointmentDate,
      time,
      status: { $ne: "Cancelled" },
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This appointment slot is already booked",
      });
    }

    const appointment = await Appointment.create({
      userId,
      date: appointmentDate,
      time,
    });

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    console.error("Create appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while booking appointment",
    });
  }
};

export const getAppointments = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const appointments = await Appointment.find({ userId })
      .sort({ date: 1, time: 1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error("Get appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching appointments",
    });
  }
};

export const getAppointmentById = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    const appointment = await Appointment.findOne({
      _id: id,
      userId,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    console.error("Get appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching appointment",
    });
  }
};

export const updateAppointment = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const { id } = req.params;
    const { date, time } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    if (!date || !time) {
      return res.status(400).json({
        success: false,
        message: "Date and time are required",
      });
    }

    const appointmentDate = new Date(date);

    if (
      isNaN(appointmentDate.getTime()) ||
      appointmentDate.getTime() <= Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid future date",
      });
    }

    const appointment = await Appointment.findOne({
      _id: id,
      userId,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.status === "Cancelled" ||
        appointment.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be updated",
      });
    }

    const existingAppointment = await Appointment.findOne({
      _id: { $ne: id },
      date: appointmentDate,
      time,
      status: { $ne: "Cancelled" },
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This appointment slot is already booked",
      });
    }

    appointment.date = appointmentDate;
    appointment.time = time;

    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment updated successfully",
      appointment,
    });
  } catch (error) {
    console.error("Update appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating appointment",
    });
  }
};

export const cancelAppointment = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    const appointment = await Appointment.findOne({
      _id: id,
      userId,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Appointment is already cancelled",
      });
    }

    if (appointment.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Completed appointment cannot be cancelled",
      });
    }

    appointment.status = "Cancelled";

    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment,
    });
  } catch (error) {
    console.error("Cancel appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while cancelling appointment",
    });
  }
};

export const getAvailableSlots = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const { date } = req.query;

    if (!date || typeof date !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide an appointment date",
      });
    }

    const appointmentDate = new Date(date);

    if (
      isNaN(appointmentDate.getTime()) ||
      appointmentDate.getTime() <= Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid future date",
      });
    }

    const allSlots = [
      "09:00 AM",
      "10:00 AM",
      "11:00 AM",
      "12:00 PM",
      "02:00 PM",
      "03:00 PM",
      "04:00 PM",
      "05:00 PM",
    ];

    const bookedAppointments = await Appointment.find({
      date: appointmentDate,
      status: { $ne: "Cancelled" },
    }).select("time");

    const bookedSlots = bookedAppointments.map(
      (appointment) => appointment.time
    );

    const availableSlots = allSlots.filter(
      (slot) => !bookedSlots.includes(slot)
    );

    return res.status(200).json({
      success: true,
      date: appointmentDate,
      availableSlots,
    });
  } catch (error) {
    console.error("Available slots error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching available slots",
    });
  }
};

