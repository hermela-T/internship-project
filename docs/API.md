# API Documentation

This document describes all backend API endpoints exposed by the Express server at `server/server.js`.

## Base URL

All endpoints are prefixed with `/api`. The server runs on port `3000` by default (configurable via `PORT` env var).

## Authentication

Most protected flows use **JWT Bearer tokens** stored in `localStorage` on the client side. The token is generated on `signup` or `signin` and has a 7-day expiration. It is **not** sent as an HTTP header on subsequent requests in the current implementation; it is only stored client-side for session state.

## Endpoints

### Health Check

#### `GET /api/health`

Returns the current server and database health status.

**Response (200 OK):**
```json
{
  "status": "ok",
  "dbState": 1,
  "hasUri": true,
  "error": null
}
```

- `status`: always `"ok"` if the server is running.
- `dbState`: Mongoose connection readyState (`1` = connected, `0` = disconnected, `3` = disconnected after error).
- `hasUri`: whether `MONGODB_URI` is configured in the environment.
- `error`: MongoDB connection error message if applicable.

---

### Authentication

#### `POST /api/auth/signup`

Registers a new user and returns a JWT token.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Validation:**
- `name`, `email`, and `password` are required (enforced by Mongoose schema).
- Email must be unique.

**Response (201 Created):**
```json
{
  "token": "<jwt_token>",
  "user": {
    "id": "<mongo_id>",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Error Responses:**
- `400 Bad Request` — Email already in use.
- `500 Internal Server Error` — Database connection not configured or unreachable.

---

#### `POST /api/auth/signin`

Authenticates an existing user and returns a JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response (200 OK):**
```json
{
  "token": "<jwt_token>",
  "user": {
    "id": "<mongo_id>",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Error Responses:**
- `401 Unauthorized` — Invalid credentials (user not found or password mismatch).
- `500 Internal Server Error` — Database connection not configured or unreachable.

---

## Middleware

### `checkDbConnection`

Applied to all `/api/auth/*` routes. Validates MongoDB connectivity before processing the request.

**Error Responses:**
- `500` with `"Database not configured. Please add MONGODB_URI to your environment variables via the Settings menu."`
- `500` with `"Database connection failed. Your MONGODB_URI might be invalid or the database is unreachable."`

## Data Models

### User (`server/models/User.js`)

| Field     | Type       | Constraints              |
|-----------|------------|--------------------------|
| `name`    | `String`   | `required: true`         |
| `email`   | `String`   | `required: true, unique` |
| `password`| `String`   | `required: true`         |
| `createdAt`| `Date`    | auto (timestamps)        |
| `updatedAt`| `Date`    | auto (timestamps)        |

**Password hashing:** Bcrypt (salt rounds = 10) via `pre('save')` hook.

**Instance method:** `comparePassword(candidatePassword)` — returns `Promise<boolean>`.

## Environment Variables

| Variable        | Required | Description                          |
|-----------------|----------|--------------------------------------|
| `MONGODB_URI`   | Yes      | MongoDB connection string            |
| `JWT_SECRET`    | Yes      | Secret key for signing JWT tokens    |
| `PORT`          | No       | Server port (default: `3000`)        |
