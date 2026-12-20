import type { Request, Response, NextFunction } from "express";
import { createEventService, getAllEventsService, getEventByIdService, updateEventService, deleteEventService } from "./event.service.js";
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

export const getEventByIdController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);

    const event = await getEventByIdService(id);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEventController = async ( req: Request, res: Response, next: NextFunction ): Promise<void> => {
  try {
    const eventId = Number(req.params.id);
    const organizerId = req.user!.id;

    const updatedEvent = await updateEventService(
      eventId,
      req.body ?? {},
      organizerId
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: updatedEvent,
    });
  } catch (error) {
    next(error);
  }
};


export const deleteEventController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = Number(req.params.id);
    const organizerId = req.user!.id;

    await deleteEventService(eventId, organizerId);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};
