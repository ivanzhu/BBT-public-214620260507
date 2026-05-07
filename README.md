# Offline Reservation Platform

Minimal runnable backend scaffold for an intranet reservation, borrowing, and carpool credit platform.

## Run

```bash
npm install
npm run build
npm start
```

## Test

```bash
npm test
```

## API

- `GET /health`
- `POST /api/login`
- `POST /api/reservations`
- `POST /api/reservations/:id/approve`
- `POST /api/carpool/match`
- `POST /api/messages`
- `POST /api/governance/snapshot`
