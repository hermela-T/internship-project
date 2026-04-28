# Security Documentation

Security considerations, current protections, and recommended hardening steps for the Crop Recommendation System.

---

## Current Security Measures

### Authentication

| Measure              | Implementation                                    | Details                          |
|----------------------|---------------------------------------------------|----------------------------------|
| Password hashing     | `bcryptjs` with salt rounds = 10                   | Applied in `pre('save')` hook on `User` model |
| Token-based auth     | JWT (`jsonwebtoken`)                              | 7-day expiration (`expiresIn: '7d'`) |
| Token storage        | `localStorage` (client-side)                      | Stored as `'token'` key         |
| Duplicate prevention | Mongoose `unique: true` on `email`                | Enforced at database level        |

### Database Security

| Measure                  | Implementation                                      |
|--------------------------|-----------------------------------------------------|
| Connection validation    | `checkDbConnection` middleware on all auth routes   |
| Graceful degradation     | Server starts without DB; returns `500` with clear message if unconfigured |
| No SQL injection risk    | Mongoose handles parameterization automatically     |

### Environment Secrets

| Secret              | Storage        | Notes                              |
|---------------------|---------------|------------------------------------|
| `JWT_SECRET`        | `.env`        | Used for signing tokens            |
| `MONGODB_URI`       | `.env`        | Contains credentials               |
| `GEMINI_API_KEY`    | `.env` + bundle | Injected into client bundle by Vite |

---

