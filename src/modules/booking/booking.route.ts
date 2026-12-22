import { Router } from "express";
import authMiddleware from "../../middleware/auth.middleware.js";
import authorize from "../../middleware/role.middleware.js";
import { createBookingController } from "./booking.controller.js";

const router = Router();

router.post("/", authMiddleware, authorize("attendee", "organizer"), createBookingController);

export default router;