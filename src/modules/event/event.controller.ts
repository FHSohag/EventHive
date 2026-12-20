import type { Request, Response, NextFunction } from "express";
import { createEventService, getAllEventsService } from "./event.service.js";
import AppError from "../../utils/AppError.js";

export const createEventController = async ( req: Request, res: Response, next: NextFunction ): Promise<void> => {
  try {
    const organizerId = req.user!.id;

    const event = await createEventService(req.body ?? {}, organizerId);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllEventsController = async ( req: Request, res: Response, next: NextFunction ): Promise<void> => {
  try {
    const search = req.query.search;

    if (search !== undefined && typeof search !== "string") {
      throw new AppError("Search must be a string", 400);
    }

    const events = await getAllEventsService(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (error) {
    next(error);
  }
};