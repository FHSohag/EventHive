import { pool } from "../../config/db.js";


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
      events.*,
      users.id AS organizer_user_id,
      users.name AS organizer_name,
      users.email AS organizer_email
    FROM events
    JOIN users ON events.organizer_id = users.id
    WHERE events.id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
};