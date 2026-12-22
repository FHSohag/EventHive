import AppError from "../../utils/AppError.js";
import { createBooking, getUserBookings, cancelBooking } from "./booking.repository.js";

interface CreateBookingInput {
  event_id: number;
  tickets_booked: number;
}

interface UserInfo {
  id: number;
  role: "attendee" | "organizer";
}

export const createBookingService = async (
  input: CreateBookingInput,
  user: UserInfo
) => {
  const { event_id, tickets_booked } = input;

  if (!Number.isInteger(event_id) || event_id <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  if (
    !Number.isInteger(tickets_booked) ||
    tickets_booked <= 0
  ) {
    throw new AppError(
      "Tickets booked must be a positive integer",
      400
    );
  }

  return await createBooking({
    event_id,
    user_id: user.id,
    user_role: user.role,
    tickets_booked,
  });
};

export const getUserBookingsService = async (userId: number) => {
  return await getUserBookings(userId);
};

export const cancelBookingService = async ( bookingId: number, userId: number ) => {
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError("Invalid booking ID", 400);
  }

  return await cancelBooking(bookingId, userId);
};