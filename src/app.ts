import express from "express";
import cors from "cors";
import errorHandler from "./middleware/error.middleware.js";

import authRouter from "./modules/auth/auth.route.js";
import eventRouter from "./modules/event/event.route.js";
import bookingRouter from "./modules/booking/booking.route.js";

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
// Booking routes
app.use("/api/v1/bookings", bookingRouter);

// Check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running successfully",
    });
});

//Global Error Handler
app.use(errorHandler);

export default app;