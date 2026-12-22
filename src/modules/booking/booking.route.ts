import { Router } from "express";
import authMiddleware from "../../middleware/auth.middleware.js";
import authorize from "../../middleware/role.middleware.js";
import { createBookingController, getUserBookingsController } from "./booking.controller.js";

const router = Router();

router.post("/", authMiddleware, authorize("attendee", "organizer"), createBookingController);
router.get("/", authMiddleware, authorize("attendee", "organizer"), getUserBookingsController);

export default router;