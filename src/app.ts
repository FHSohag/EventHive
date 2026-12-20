import express from "express";
import cors from "cors";
import errorHandler from "./middleware/error.middleware.js";

import authRouter from "./modules/auth/auth.route.js";
import eventRouter from "./modules/event/event.route.js";

import authMiddleware from "./middleware/auth.middleware.js";
import authorize from "./middleware/role.middleware.js";

const app = express();

//Global Middleware
app.use(cors());
app.use(express.json());

// Routes
// Auth routes
app.use("/api/v1/auth", authRouter);
// Event routes
app.use("/api/v1/events", eventRouter);

// Check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running successfully",
    });
});

//test route
app.get(
  "/api/v1/test-auth",
  authMiddleware,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Authentication successful",
      user: req.user,
    });
  }
);

app.get(
  "/api/v1/test-organizer",
  authMiddleware,
  authorize("organizer"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Organizer authorization successful",
      user: req.user,
    });
  }
);

//Global Error Handler
app.use(errorHandler);

export default app;