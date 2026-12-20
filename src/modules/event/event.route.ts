import { Router } from "express";
import authMiddleware from "../../middleware/auth.middleware.js";
import authorize from "../../middleware/role.middleware.js";
import { createEventController, getAllEventsController, getEventByIdController, updateEventController, deleteEventController } from "./event.controller.js";

const router = Router();

router.post("/", authMiddleware, authorize("organizer"), createEventController);
router.get("/", getAllEventsController);
router.get("/:id", getEventByIdController);
router.patch("/:id", authMiddleware, authorize("organizer"), updateEventController);
router.delete("/:id", authMiddleware, authorize("organizer"), deleteEventController);

export default router;