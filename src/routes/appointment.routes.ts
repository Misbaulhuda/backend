
import { Router } from "express";

import {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
  getAvailableSlots,
} from "../controllers/appointment.controller";

import protect from "../middleware/auth.middleware";

const router = Router();

// All appointment routes require authentication
router.use(protect);

// Available slots
router.get("/available-slots", getAvailableSlots);

// Create appointment
router.post("/", createAppointment);

// Get all appointments
router.get("/", getAppointments);

// Get appointment by ID
router.get("/:id", getAppointmentById);

// Update appointment
router.put("/:id", updateAppointment);

// Cancel appointment
router.patch("/:id/cancel", cancelAppointment);

export default router;
