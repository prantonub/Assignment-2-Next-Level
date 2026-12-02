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
│       ├── event.controller.ts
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
    └── app-error.ts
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
git clone YOUR_GITHUB_REPOSITORY_URL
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

Create a `.env` file in the project root.

### Example Configuration

```env
PORT=5000
DATABASE_URL=your_neon_database_url
JWT_SECRET=your_jwt_secret
```

### Environment Variable Description

| Variable | Description |
|---|---|
| PORT | Backend server port |
| DATABASE_URL | PostgreSQL database connection URL |
| JWT_SECRET | Secret key used for JWT authentication |

**Security Notice:** Never commit your actual `.env` file or expose database credentials and JWT secrets publicly.

See `.env.example` for the environment configuration template.

## API Documentation

**Base URL (Local):**

```text
http://localhost:5000
```

**Base URL (Production):**

```text
YOUR_LIVE_DEPLOYMENT_URL
```

### 1. Authentication APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get authenticated user information | Authenticated |

### 2. Event APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/events` | Create a new event | Authenticated |
| GET | `/api/events` | Retrieve all events | Public |
| GET | `/api/events/:id` | Retrieve event by ID | Public |
| PATCH | `/api/events/:id` | Update an event | Authorized |
| DELETE | `/api/events/:id` | Delete an event | Authorized |

### 3. Booking APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/bookings` | Create a booking | Authenticated |
| GET | `/api/bookings` | Retrieve user bookings | Authenticated |
| PATCH | `/api/bookings/:id/cancel` | Cancel a booking | Authorized |

**Note:** The endpoint paths, HTTP methods, access permissions, request bodies, headers, and response structures must match the official assignment specification exactly.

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
https://eventhive-y4wr.onrender.com/
```text
YOUR_LIVE_DEPLOYMENT_URL
```

### Database Hosting

PostgreSQL database hosting:

**Provider:** NeonDB

Make sure the production environment variables are configured securely in your deployment platform.

## Interview Video

**Interview Video Link:**

```text
YOUR_PUBLIC_INTERVIEW_VIDEO_URL
```

The interview video should be publicly accessible to the evaluators.

## Error Handling

The application includes centralized error-handling middleware to provide consistent error responses.

It also includes:

- Authentication middleware
- Role-based authorization middleware
- Not-found middleware
- Custom application error utility

## Submission Information

| Requirement | Submission |
|---|---|
| GitHub Repository | YOUR_PUBLIC_GITHUB_REPOSITORY_URL |
| Live Backend | YOUR_LIVE_DEPLOYMENT_URL |
| Interview Video | YOUR_PUBLIC_INTERVIEW_VIDEO_URL |
| Database | NeonDB |

## Author

**Md Tauhidul Islam Pranto**

Computer Science & Engineering Student  
Full-Stack Developer

GitHub: https://github.com/prantonub

## License

This project is developed for educational purposes.