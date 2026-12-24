# EventHive Backend API

A RESTful backend API for an event management and ticket booking platform. EventHive allows users to register, authenticate, browse events, book tickets, and manage their bookings. Organizers can create, update, and delete their own events.

## Live Deployment

**Live API URL:** `https://event-hive-fhs.vercel.app/`

**Base API Path:** `/api/v1`

## Technologies Used

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- node-postgres (`pg`)
- JSON Web Tokens (JWT)
- bcrypt

## Features

- User registration and login
- Role-based access control (`attendee` and `organizer`)
- JWT authentication
- Event creation and management
- Event browsing and searching
- Ticket booking with seat availability management
- Booking history
- Booking cancellation with automatic seat restoration
- Centralized error handling
- PostgreSQL transactions for booking and event operations

## User Roles

### Attendee
- Register and log in.
- Browse and search events.
- Book tickets for events.
- View personal bookings.
- Cancel personal bookings.

### Organizer
- All attendee permissions, except booking their own events.
- Create events.
- Update their own events.
- Delete their own events if no confirmed bookings exist.
- Cannot modify or delete another organizer's events.

---

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/FHSohag/EventHive.git
cd EventHive
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

Use the following configuration:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

An `.env.example` file is included in the repository as a reference.

### 4. Run the development server

```bash
npm run dev
```

### 5. Build the project

```bash
npm run build
```

### 6. Start the production server

```bash
npm start
```

The server runs on the port specified in the environment variables.

---

## Authentication

Protected endpoints require a JWT access token.

Include the token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also accepts a raw JWT token in the Authorization header.

The JWT payload contains:

```json
{
  "id": 1,
  "role": "attendee"
}
```

Replace the example values with the authenticated user's actual information.

---

# API Documentation

**Base URL:** `https://event-hive-fhs.vercel.app/api/v1`

For local development:

`http://localhost:5000/api/v1`

## 1. Authentication

### Register a User

**POST** `/auth/signup`

Access: Public

Request body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

The `role` field is optional and defaults to `attendee`. Supported roles are `attendee` and `organizer`.

Success Response — `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "attendee",
    "created_at": "2026-12-23T10:00:00.000Z",
    "updated_at": "2026-12-23T10:00:00.000Z"
  }
}
```

Possible errors:
- `400 Bad Request` — Invalid or missing input.
- `409 Conflict` — Email already registered.

### Login

**POST** `/auth/login`

Access: Public

Request body:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Success Response — `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "JWT_TOKEN",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "attendee"
    }
  }
}
```

Possible errors:
- `400 Bad Request` — Invalid input.
- `401 Unauthorized` — Invalid email or password.

---

## 2. Events

### Create an Event

**POST** `/events`

Access: Organizer only

Authentication: Required

Request body:

```json
{
  "title": "Full Stack Web Development Bootcamp",
  "description": "A practical web development bootcamp.",
  "category": "Technology",
  "date": "2027-02-20T10:00:00.000Z",
  "location": "Dhaka, Bangladesh",
  "total_seats": 50,
  "price": 750
}
```

The organizer ID is obtained from the authenticated user's JWT. `available_seats` is initialized to `total_seats`.

Success Response — `201 Created`

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "Full Stack Web Development Bootcamp",
    "description": "A practical web development bootcamp.",
    "category": "Technology",
    "date": "2027-02-20T10:00:00.000Z",
    "location": "Dhaka, Bangladesh",
    "total_seats": 50,
    "available_seats": 50,
    "price": "750.00",
    "organizer_id": 1,
    "created_at": "2026-12-23T10:00:00.000Z",
    "updated_at": "2026-12-23T10:00:00.000Z"
  }
}
```

Possible errors:
- `400 Bad Request` — Invalid event information.
- `401 Unauthorized` — Missing or invalid token.
- `403 Forbidden` — User is not an organizer.

### Get All Events

**GET** `/events`

Access: Public

Optional query parameter:

`search` — Searches event titles and descriptions.

Example:

```http
GET /api/v1/events?search=Technology
```

Success Response — `200 OK`

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Full Stack Web Development Bootcamp",
      "description": "A practical web development bootcamp.",
      "category": "Technology",
      "date": "2027-02-20T10:00:00.000Z",
      "location": "Dhaka, Bangladesh",
      "total_seats": 50,
      "available_seats": 50,
      "price": "750.00",
      "organizer_id": 1,
      "created_at": "2026-12-23T10:00:00.000Z",
      "updated_at": "2026-12-23T10:00:00.000Z"
    }
  ]
}
```

Returns an empty array if no events match the search.

### Get Event by ID

**GET** `/events/:id`

Access: Public

Example:

```http
GET /api/v1/events/1
```

Success Response — `200 OK`

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "Full Stack Web Development Bootcamp",
    "description": "A practical web development bootcamp.",
    "category": "Technology",
    "date": "2027-02-20T10:00:00.000Z",
    "location": "Dhaka, Bangladesh",
    "total_seats": 50,
    "available_seats": 50,
    "price": "750.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "created_at": "2026-12-23T10:00:00.000Z",
    "updated_at": "2026-12-23T10:00:00.000Z"
  }
}
```

Possible errors:
- `400 Bad Request` — Invalid event ID.
- `404 Not Found` — Event does not exist.

### Update an Event

**PATCH** `/events/:id`

Access: Organizer only

Authentication: Required

Only the event owner can update their event.

Request body (all fields are optional, but at least one must be provided):

```json
{
  "title": "Updated Web Development Bootcamp",
  "description": "Updated event description.",
  "category": "Technology",
  "date": "2027-03-20T10:00:00.000Z",
  "location": "Bashundhara, Dhaka",
  "total_seats": 60,
  "price": 900
}
```

Success Response — `200 OK`

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "Updated Web Development Bootcamp",
    "description": "Updated event description.",
    "category": "Technology",
    "date": "2027-03-20T10:00:00.000Z",
    "location": "Bashundhara, Dhaka",
    "total_seats": 60,
    "available_seats": 60,
    "price": "900.00",
    "organizer_id": 1,
    "created_at": "2026-12-23T10:00:00.000Z",
    "updated_at": "2026-12-23T11:00:00.000Z"
  }
}
```

Possible errors:
- `400 Bad Request` — Invalid update data or insufficient capacity for existing bookings.
- `401 Unauthorized` — Missing or invalid token.
- `403 Forbidden` — User does not own the event.
- `404 Not Found` — Event does not exist.

### Delete an Event

**DELETE** `/events/:id`

Access: Organizer only

Authentication: Required

Only the event owner can delete an event. Events with confirmed bookings cannot be deleted.

Success Response — `200 OK`

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Possible errors:
- `400 Bad Request` — Event has confirmed bookings.
- `401 Unauthorized` — Missing or invalid token.
- `403 Forbidden` — User does not own the event.
- `404 Not Found` — Event does not exist.

---

## 3. Bookings

### Book Tickets

**POST** `/bookings`

Access: Authenticated attendee or organizer

Authentication: Required

Organizers cannot book their own events.

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The total price is calculated automatically using the event price and number of tickets. Available seats are updated after a successful booking.

Success Response — `201 Created`

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "1500.00",
    "status": "confirmed",
    "created_at": "2026-12-23T12:00:00.000Z",
    "updated_at": "2026-12-23T12:00:00.000Z"
  }
}
```

Possible errors:
- `400 Bad Request` — Invalid booking data, past event, or insufficient seats.
- `401 Unauthorized` — Missing or invalid token.
- `403 Forbidden` — Organizer attempts to book their own event.
- `404 Not Found` — Event does not exist.

### Get My Bookings

**GET** `/bookings`

Access: Authenticated attendee or organizer

Authentication: Required

Returns only the bookings belonging to the authenticated user, ordered by newest first.

Success Response — `200 OK`

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "Full Stack Web Development Bootcamp",
        "date": "2027-02-20T10:00:00.000Z",
        "location": "Dhaka, Bangladesh"
      },
      "tickets_booked": 2,
      "total_price": "1500.00",
      "status": "confirmed",
      "created_at": "2026-12-23T12:00:00.000Z"
    }
  ]
}
```

Returns an empty array if the user has no bookings.

Possible errors:
- `401 Unauthorized` — Missing or invalid token.

### Cancel a Booking

**PATCH** `/bookings/:id/cancel`

Access: Authenticated attendee or organizer

Authentication: Required

Users can cancel only their own bookings. Cancelled bookings restore the corresponding number of available event seats.

Success Response — `200 OK`

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "1500.00",
    "status": "cancelled",
    "created_at": "2026-12-23T12:00:00.000Z",
    "updated_at": "2026-12-23T13:00:00.000Z"
  }
}
```

Possible errors:
- `400 Bad Request` — Event date has already passed.
- `401 Unauthorized` — Missing or invalid token.
- `403 Forbidden` — User does not own the booking.
- `404 Not Found` — Booking does not exist.
- `409 Conflict` — Booking is already cancelled.

---

## HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Bad request or validation error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

## Standard Response Format

Successful responses follow this structure:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error responses follow this structure:

```json
{
  "success": false,
  "message": "Error message"
}
```

---

## Interview Video

**Interview Video Link:** `https://drive.google.com/drive/folders/1VU2OlGrJtxnOR_ORN7vwDH4Pfq6wy8_C?usp=drive_link`

---

## Repository

GitHub: https://github.com/FHSohag/EventHive