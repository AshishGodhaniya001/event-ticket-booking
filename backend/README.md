# Event Ticket Booking API

## Run locally

```sh
cd backend
npm install
Copy-Item .env.example .env # PowerShell; use `cp .env.example .env` on macOS/Linux
npm run dev
```

Set `DATABASE_PATH` to a SQLite file path and `JWT_SECRET` to a long random value in `.env`. The database schema is created automatically. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then run `npm run seed:admin` to create/promote the admin. Run `npm run seed:events` to insert three sample events. Both seed scripts are safe to rerun.

Use `npm test`, `npm run test:coverage`, and `npm run build` to verify the backend.

All API responses use JSON. Errors have the form `{ "error": "clear message" }`. Protected endpoints require `Authorization: Bearer <token>`.

## Endpoints

### Authentication

`POST /api/auth/register` creates a user (the public endpoint always assigns role `user`).

```json
{ "email": "sam@example.com", "password": "StrongPass123!" }
```

Returns `201`:

```json
{ "id": 1, "email": "sam@example.com", "role": "user" }
```

`POST /api/auth/login` accepts the same fields and returns `200` with `{ "token": "<jwt>", "user": { "id": 1, "email": "sam@example.com", "role": "user" } }`.

### Events (all require authentication)

- `POST /api/events` (admin): create using `{ "eventCode": "LIVE-01", "name": "City Lights", "venue": "Riverside Arena", "category": "concert", "dateTime": "2099-07-18T19:30:00.000Z", "ticketPrice": 45, "seatsAvailable": 500 }`. Returns `201` and the created event.
- `GET /api/events`: list upcoming events.
- `GET /api/events/search`: filter with any combination of `name`, `venue`, `category`, `from`, `to`, `minPrice`, and `maxPrice`. Example: `/api/events/search?name=city&category=concert&minPrice=20&maxPrice=60`.
- `PUT /api/events/:id` (admin): replace event fields; returns the updated event.
- `DELETE /api/events/:id` (admin): returns `204`.

### Bookings (require authentication)

- `POST /api/events/:id/book`: send `{ "tickets": 2 }`; returns `201` with the booking, including its price snapshot and `status: "confirmed"`.
- `POST /api/events/:id/add-seats` (admin): send `{ "seats": 50 }`; returns the updated event.
- `GET /api/bookings/me`: returns the current user's bookings.
- `POST /api/bookings/:id/cancel`: cancels the current user's booking before its event starts, returns seats, and returns the updated booking.
