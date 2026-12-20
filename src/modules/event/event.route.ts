import { Router } from "express";
import authMiddleware from "../../middleware/auth.middleware.js";
import authorize from "../../middleware/role.middleware.js";
import { createEventController, getAllEventsController } from "./event.controller.js";

const router = Router();

router.post("/", authMiddleware, authorize("organizer"), createEventController);
router.get("/", getAllEventsController);

export default router;