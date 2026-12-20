import AppError from "../../utils/AppError.js";
import { createEvent, getAllEvents, getEventById } from "./event.repository.js";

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

export const getEventByIdService = async (id: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  const event = await getEventById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return {
    id: event.id,
    title: event.title,
    description: event.description,
    category: event.category,
    date: event.date,
    location: event.location,
    total_seats: event.total_seats,
    available_seats: event.available_seats,
    price: event.price,
    organizer_id: event.organizer_id,
    created_at: event.created_at,
    updated_at: event.updated_at,
    organizer: {
      id: event.organizer_user_id,
      name: event.organizer_name,
      email: event.organizer_email,
    },
  };
};