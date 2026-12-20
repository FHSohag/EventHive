import AppError from "../../utils/AppError.js";
import { createEvent, getAllEvents } from "./event.repository.js";

interface CreateEventData {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export const createEventService = async ( data: CreateEventData, organizerId: number ) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = data;

  // Check required fields
  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats === undefined ||
    price === undefined
  ) {
    throw new AppError("All event fields are required", 400);
  }

  // Validate seats
  if (!Number.isInteger(total_seats) || total_seats <= 0) {
    throw new AppError("Total seats must be a positive integer", 400);
  }

  // Validate price
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    throw new AppError("Price must be a non-negative number", 400);
  }

  // Validate date
  const eventDate = new Date(date);

  if (Number.isNaN(eventDate.getTime())) {
    throw new AppError("Invalid event date", 400);
  }

  if (eventDate <= new Date()) {
    throw new AppError("Event date must be in the future", 400);
  }

  return await createEvent(
    {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id: organizerId,
    }
  );
};

export const getAllEventsService = async (search?: string) => {
  const searchTerm = search?.trim();

  return await getAllEvents(searchTerm || undefined);
};