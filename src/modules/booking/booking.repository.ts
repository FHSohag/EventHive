import { pool } from "../../config/db.js";
import AppError from "../../utils/AppError.js";


interface CreateBookingData {
  event_id: number;
  user_id: number;
  user_role: "attendee" | "organizer";
  tickets_booked: number;
}

export const createBooking = async (
  data: CreateBookingData
) => {
  const client = await pool.connect();

  try {
    // 1. Start transaction
    await client.query("BEGIN");

    // 2. Lock the event row
    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [data.event_id]
    );

    const event = eventResult.rows[0];

    // 3. Check event existence
    if (!event) {
      throw new AppError("Event not found", 404);
    }

    // 4. Prevent organizer from booking own event
    if (event.organizer_id === data.user_id) {
      throw new AppError(
        "Organizers cannot book their own events",
        403
      );
    }

    // 5. Check whether event has already passed
    if (new Date(event.date) <= new Date()) {
      throw new AppError(
        "Cannot book tickets for past events",
        400
      );
    }

    // 6. Check available seats
    if (event.available_seats < data.tickets_booked) {
      throw new AppError(
        "Not enough available seats",
        400
      );
    }

    // 7. Calculate total price
    const totalPrice =
      Number(event.price) * data.tickets_booked;

    // 8. Reduce available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = NOW()
       WHERE id = $2`,
      [data.tickets_booked, data.event_id]
    );

    // 9. Create booking
    const bookingResult = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING *`,
      [
        data.event_id,
        data.user_id,
        data.tickets_booked,
        totalPrice,
      ]
    );

    // 10. Commit transaction
    await client.query("COMMIT");

    return bookingResult.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};


export const getUserBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT
       b.id,
       b.event_id,
       b.attendee_id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       b.updated_at,
       json_build_object(
         'id', e.id,
         'title', e.title,
         'date', e.date,
         'location', e.location
       ) AS event
     FROM bookings b
     INNER JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [userId]
  );

  return result.rows;
};