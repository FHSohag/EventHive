import type { Request, Response, NextFunction } from "express";
import { createBookingService } from "./booking.service.js";

export const createBookingController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const booking = await createBookingService(
      req.body,
      req.user!
    );

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};