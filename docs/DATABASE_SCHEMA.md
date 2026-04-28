# Database Schema Documentation

All data is persisted in **MongoDB** via **Mongoose** (`server/models/`).

---

## User Model

**File:** `server/models/User.js`

```javascript
const userSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true }
}, { timestamps: true });
```

### Fields

| Field       | Type       | Constraints                        | Description                          |
|-------------|------------|-------------------------------------|--------------------------------------|
| `name`      | `String`   | `required: true`                    | Display name                         |
| `email`     | `String`   | `required: true`, `unique: true`    | Login identifier (acts as username)  |
| `password`  | `String`   | `required: true`                    | Bcrypt-hashed password               |
| `createdAt` | `Date`     | auto (Mongoose `timestamps`)        | Account creation timestamp           |
| `updatedAt` | `Date`     | auto (Mongoose `timestamps`)        | Last modification timestamp           |

### Indexes

- **Compound unique index on `email`** — enforced by Mongoose `unique: true`. This prevents duplicate registrations.
- No additional custom indexes are defined currently.

### Middleware (Hooks)

| Hook              | Trigger            | Behavior                                           |
|-------------------|--------------------|----------------------------------------------------|
| `pre('save')`     | Before `save()`    | If `password` is modified, re-hash with bcrypt (salt rounds = 10) |

### Instance Methods

| Method                                          | Returns              | Description                          |
|-------------------------------------------------|----------------------|--------------------------------------|
| `comparePassword(candidatePassword)`            | `Promise<boolean>`   | Async bcrypt comparison against stored hash |

### Example Document

```json
{
  "_id": "665...",
  "name": "John Doe",
  "email": "john@example.com",
  "password": "$2a$10$...",
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T10:00:00.000Z"
}
```

---

## Schema Evolution Notes

The current schema is minimal (single `User` collection). As the application grows, consider adding the following collections:

### Proposed: `Recommendation` Collection

Store historical crop recommendations per user for audit trails and analytics.

```javascript
const recommendationSchema = new mongoose.Schema({
  userId:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  mode:             { type: String, enum: ['live', 'manual'], required: true },
  location:         { type: { city: String, country: String, latitude: Number, longitude: Number } },
  soilData:         { type: { N: Number, P: Number, K: Number, ph: Number } },
  weatherData:      { type: { temperature: Number, humidity: Number, rainfall: Number } },
  recommendedCrop:  { type: String, required: true },
  geminiRawResponse:{ type: String }   // Store raw AI output for debugging
}, { timestamps: true });
```

### Proposed: `ChatHistory` Collection (Optional)

Persist chatbot conversations per user if session continuity across devices is needed. Currently, chat history is client-side only (React state in `Chatbot.jsx`).

```javascript
const chatHistorySchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  messages: [{ sender: String, text: String, timestamp: Date }]
}, { timestamps: true });
```

---

## Connection & Configuration

- **Connection string:** `MONGODB_URI` from `.env`.
- **Connection state checked** on every auth request via `checkDbConnection` middleware (`server/routes/auth.js`).
- **Graceful degradation:** If `MONGODB_URI` is missing, the server starts but auth routes return `500` with a clear error message.

## Migration Strategy

Since the project is in early stages, schema changes can be handled via:
1. **Mongoose schema updates** — add new fields with `default` values.
2. **Manual data scripts** — for breaking changes, write a one-off Node.js script using Mongoose to transform existing documents.
3. Consider adopting a migration library (e.g., `migrate-mongo`) once the schema stabilizes.
