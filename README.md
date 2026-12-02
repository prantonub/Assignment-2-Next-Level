# EventHive – Event Management & Booking API

EventHive is a RESTful backend application designed to manage events and handle event bookings. It provides secure authentication, event management, and booking functionality through a structured and maintainable REST API.

## Project Overview

EventHive allows users to register, authenticate, explore available events, and manage their bookings. The application follows a modular backend architecture to maintain clean code, scalability, and separation of concerns.

## Features

- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Role-based authorization
- Create and manage events
- Retrieve all available events
- Retrieve event details by ID
- Update and delete events
- Book available events
- View booking history
- Cancel bookings
- PostgreSQL database integration
- Centralized error handling
- Modular and maintainable backend architecture

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript Runtime |
| Express.js 5 | Backend Framework |
| TypeScript | Programming Language |
| PostgreSQL | Relational Database |
| NeonDB | Cloud Database Hosting |
| pg | PostgreSQL Database Driver |
| JWT | Authentication |
| bcrypt | Password Hashing |
| Postman | API Testing |

## Project Architecture

The project follows a layered architecture:

**Route → Controller → Service → Repository**

- **Routes:** Define API endpoints.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Implement application business logic.
- **Repositories:** Handle database queries and operations.
- **Middleware:** Manage authentication, authorization, and error handling.
- **Config:** Manage database and environment configuration.

## Project Structure

```text
src/
├── app.ts
├── server.ts
├── config/
│   ├── db.ts
│   └── env.ts
├── middleware/
│   ├── auth.middleware.ts
│   ├── error.middleware.ts
│   ├── not-found.middleware.ts
│   └── role.middleware.ts
├── modules/
│   ├── auth/
│   │   ├── auth.validation.ts
│   │   ├── controllers/
│   │   │   └── auth.controller.ts
│   │   ├── repositories/
│   │   │   └── auth.repository.ts
│   │   ├── routes/
│   │   │   └── auth.routes.ts
│   │   └── services/
│   │       └── auth.service.ts
│   ├── booking/
│   │   ├── booking.validation.ts
│   │   ├── controllers/
│   │   │   └── booking.controller.ts
│   │   ├── repositories/
│   │   │   └── booking.repository.ts
│   │   ├── routes/
│   │   │   └── booking.routes.ts
│   │   ├── services/
│   │   │   └── booking.service.ts
│   │   └── types/
│   │       └── booking.types.ts
│   └── event/
│       ├── event.validation.ts
│       ├── controllers/
│       │   └── event.controller.ts
│       ├── repositories/
│       │   └── event.repository.ts
│       ├── routes/
│       │   └── event.routes.ts
│       ├── services/
│       │   └── event.service.ts
│       └── types/
│           └── event.types.ts
├── types/
│   └── index.d.ts
└── utils/
    ├── app-error.ts
    └── parse-id.ts
```

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/prantonub/Assignment-2-Next-Level
```

### 2. Navigate to the Project Directory

```bash
cd assignment-2
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

Use `.env.example` as a reference for the required environment variables.

### 5. Start the Development Server

```bash
npm run dev
```

The backend server will start on the configured port.

## Environment Variables

Create a `.env` file in the project root (see `.env.example`).

```env
PORT=5000
DATABASE_URL="postgresql://username:password@host:5432/database_name?sslmode=require"
JWT_SECRET="your_super_secret_jwt_key_here"
JWT_EXPIRES_IN="7d"
```

| Variable | Description |
|---|---|
| PORT | Backend server port |
| DATABASE_URL | PostgreSQL connection URL |
| JWT_SECRET | Secret key used to sign JWTs |
| JWT_EXPIRES_IN | JWT lifetime (e.g. `7d`) |

Run `schema.sql` on your PostgreSQL database once before starting the server.

**Security Notice:** Never commit your actual `.env` file.

## API Documentation

**Base URL (Local):** `http://localhost:5000`

**Base URL (Production):** `https://eventhive-y4wr.onrender.com`

All endpoints are prefixed with `/api/v1`. Protected endpoints accept `Authorization: Bearer <JWT_TOKEN>` or `Authorization: <JWT_TOKEN>`.

| # | Method | Endpoint | Access |
|---|---|---|---|
| 1 | POST | `/api/v1/auth/signup` | Public |
| 2 | POST | `/api/v1/auth/login` | Public |
| 3 | POST | `/api/v1/events` | Organizer |
| 4 | GET | `/api/v1/events` (`?search=`) | Public |
| 5 | GET | `/api/v1/events/:id` | Public |
| 6 | PATCH | `/api/v1/events/:id` | Organizer (owner) |
| 7 | DELETE | `/api/v1/events/:id` | Organizer (owner) |
| 8 | POST | `/api/v1/bookings` | Attendee / Organizer |
| 9 | GET | `/api/v1/bookings` | Authenticated |
| 10 | PATCH | `/api/v1/bookings/:id/cancel` | Authenticated (booking owner) |

### 1. POST `/api/v1/auth/signup`
Body: `{ "name": "Sarah Connor", "email": "sarah@eventhive.com", "password": "securePassword123", "role": "organizer" }` (`role` optional, default `attendee`)
- `201` `{ success, message: "User registered successfully", data: { id, name, email, role, created_at, updated_at } }`
- Errors: `400` validation, `409` email already registered

### 2. POST `/api/v1/auth/login`
Body: `{ "email": "sarah@eventhive.com", "password": "securePassword123" }`
- `200` `{ success, message: "Login successful", data: { token, user: { id, name, email, role } } }`
- JWT payload: `{ id, role }`
- Errors: `400` validation, `401` invalid email or password

### 3. POST `/api/v1/events`
Body: `{ title, description, category, date, location, total_seats, price }`. `organizer_id` is taken from the token; `available_seats = total_seats`.
- `201` `data` = the created event
- Errors: `400`, `401`, `403`

### 4. GET `/api/v1/events`
Optional `?search=` (case-insensitive partial match on title/description). Newest first.
- `200` `data` = array of events (`[]` when nothing matches)

### 5. GET `/api/v1/events/:id`
- `200` `data` = event plus `organizer: { id, name, email }`
- Errors: `400` invalid id, `404`

### 6. PATCH `/api/v1/events/:id`
Body: any of `title, description, category, date, location, total_seats, price` (at least one). If `total_seats` changes, `available_seats = new_total_seats - confirmed tickets sold`.
- `200` `data` = updated event
- Errors: `400` (validation / empty body / seats below sold), `401`, `403`, `404`

### 7. DELETE `/api/v1/events/:id`
- `200` `{ success, message: "Event deleted successfully", data: null }`
- Errors: `400` event has confirmed bookings, `401`, `403`, `404`

### 8. POST `/api/v1/bookings`
Body: `{ "event_id": 1, "tickets_booked": 2 }`
- `201` `data` = `{ id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at }`
- Errors: `400` (validation / insufficient seats / event passed), `401`, `403` (organizer booking own event), `404`

### 9. GET `/api/v1/bookings`
- `200` `data` = array of `{ id, event: { id, title, date, location }, tickets_booked, total_price, status, created_at }` for the logged-in user, newest first (`[]` when empty)
- Errors: `401`

### 10. PATCH `/api/v1/bookings/:id/cancel`
- `200` `data` = booking with `status: "cancelled"`; seats are returned to the event
- Errors: `400` (invalid id / event passed), `401`, `403`, `404`, `409` already cancelled

### Error format
```json
{ "success": false, "message": "Validation Error", "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }] }
```

## Authentication

EventHive uses JSON Web Tokens (JWT) to authenticate users.

For protected endpoints, provide the authorization header in the format required by the API specification.

Example:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## API Testing

All API endpoints have been manually tested using Postman.

Testing includes:

- User registration and login
- Authentication and authorization
- Event creation and retrieval
- Event update and deletion
- Booking creation
- Booking history retrieval
- Booking cancellation
- Invalid request handling
- Unauthorized access handling

## Database

EventHive uses PostgreSQL for persistent data storage.

The database is hosted on NeonDB.

The application uses the PostgreSQL `pg` driver to execute database queries.

## Deployment

### Backend Deployment

The backend is intended to be deployed using one of the following platforms:

- Render
- Railway
- Vercel

**Live Backend URL:**

```text
https://eventhive-y4wr.onrender.com
```

### Database Hosting

PostgreSQL database hosting:

**Provider:** NeonDB

Make sure the production environment variables are configured securely in your deployment platform.

## Interview Video

**Interview Video Link:**

```text
https://youtu.be/u81LYiko4zA?si=_BH41ZcK01JD6Kos
```

The interview video should be publicly accessible to the evaluators.

## Error Handling

The application includes centralized error-handling middleware to provide consistent error responses.

It also includes:

- Authentication middleware
- Role-based authorization middleware
- Not-found middleware
- Custom application error utility


## Author

**Md Tauhidul Islam Pranto**

Computer Science & Engineering Student (2023-2026) 
Full-Stack Developer 

## License

This project is developed for educational purposes.