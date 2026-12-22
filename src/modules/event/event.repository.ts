import { pool } from "../../config/db.js";
import AppError from "../../utils/AppError.js";


//Event Creatiion
interface CreateEventData {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
  organizer_id: number;
}

export const createEvent = async (data: CreateEventData) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = data;

  const result = await pool.query(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ]
  );

  return result.rows[0];
};


//Get all events with optional search
export const getAllEvents = async (search?: string) => {
  let query = `
    SELECT *
    FROM events
  `;

  const values: string[] = [];

  if (search) {
    query += `
      WHERE title ILIKE $1
      OR description ILIKE $1
    `;

    values.push(`%${search}%`);
  }

  query += ` ORDER BY created_at DESC`;

  const result = await pool.query(query, values);

  return result.rows;
};

export const getEventById = async (id: number) => {
  const result = await pool.query(
    `SELECT
      events.id,
      events.title,
      events.description,
      events.category,
      events.date,
      events.location,
      events.total_seats,
      events.available_seats,
      events.price,
      events.organizer_id,
      json_build_object(
        'id', users.id,
        'name', users.name,
        'email', users.email
      ) AS organizer,
      events.created_at,
      events.updated_at
    FROM events
    JOIN users ON events.organizer_id = users.id
    WHERE events.id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
};

export const getEventWithConfirmedBookings = async (id: number) => {
  const result = await pool.query(
    `SELECT
      events.*,
      COALESCE(
        SUM(bookings.tickets_booked) FILTER (
          WHERE bookings.status = 'confirmed'
        ),
        0
      ) AS confirmed_tickets
    FROM events
    LEFT JOIN bookings
      ON events.id = bookings.event_id
    WHERE events.id = $1
    GROUP BY events.id`,
    [id]
  );

  return result.rows[0] ?? null;
};

interface UpdateEventData {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
};



export const updateEvent = async (
  id: number,
  organizerId: number,
  data: UpdateEventData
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
      [id]
    );

    const event = eventResult.rows[0];

    // 3. Check whether event exists
    if (!event) {
      throw new AppError("Event not found", 404);
    }

    // 4. Check ownership BEFORE updating
    if (event.organizer_id !== organizerId) {
      throw new AppError(
        "You can only update your own events",
        403
      );
    }

    // 5. Prepare update data
    const updateData: UpdateEventData & {
      available_seats?: number;
    } = { ...data };

    // 6. Recalculate available seats if total seats change
    if (data.total_seats !== undefined) {
      const bookingResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS confirmed_tickets
         FROM bookings
         WHERE event_id = $1
         AND status = 'confirmed'`,
        [id]
      );

      const confirmedTickets = Number(
        bookingResult.rows[0].confirmed_tickets
      );

      const availableSeats =
        data.total_seats - confirmedTickets;

      if (availableSeats < 0) {
        throw new AppError(
          "Total seats cannot be less than confirmed tickets",
          400
        );
      }

      updateData.available_seats = availableSeats;
    }

    // 7. Build dynamic SQL
    const fields = Object.keys(updateData) as (
      keyof typeof updateData
    )[];

    const setClause = fields
      .map((field, index) => `${field} = $${index + 1}`)
      .join(", ");

    const values = fields.map(
      (field) => updateData[field]
    );

    // 8. Update event
    const result = await client.query(
      `UPDATE events
       SET ${setClause}, updated_at = NOW()
       WHERE id = $${fields.length + 1}
       RETURNING *`,
      [...values, id]
    );

    // 9. Commit transaction
    await client.query("COMMIT");

    return result.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};


export const deleteEvent = async (
  id: number,
  organizerId: number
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
      [id]
    );

    const event = eventResult.rows[0];

    // 3. Check whether event exists
    if (!event) {
      throw new AppError("Event not found", 404);
    }

    // 4. Verify ownership
    if (event.organizer_id !== organizerId) {
      throw new AppError(
        "You can only delete your own events",
        403
      );
    }

    // 5. Check for confirmed bookings
    const bookingResult = await client.query(
      `SELECT COUNT(*) AS confirmed_bookings
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'`,
      [id]
    );

    const confirmedBookings = Number(
      bookingResult.rows[0].confirmed_bookings
    );

    if (confirmedBookings > 0) {
      throw new AppError(
        "Cannot delete an event with confirmed bookings",
        400
      );
    }

    // 6. Delete event
    await client.query(
      `DELETE FROM events WHERE id = $1`,
      [id]
    );

    // 7. Commit transaction
    await client.query("COMMIT");

    return null;

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};
