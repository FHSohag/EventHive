import type { Request, Response, NextFunction } from "express";
import { createBookingService, getUserBookingsService, cancelBookingService } from "./booking.service.js";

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

export const getUserBookingsController = async ( req: Request, res: Response, next: NextFunction) => {
  try {
    const bookings = await getUserBookingsService(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelBookingController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookingId = Number(req.params.id);

    await cancelBookingService(bookingId, req.user!.id);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};