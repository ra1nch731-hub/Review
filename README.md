# Review

Review is a fullstack MVP for collecting customer feedback through a QR code. Customers leave a rating, happy customers are routed to a public review page, and low ratings stay inside the admin panel so the business can react quickly.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL
- Auth: JWT admin login
- Styling: modern responsive CSS

## Features

- Public review form with 1-5 star rating, optional customer name, and comment
- Smart post-submit flow:
  - 4-5 stars: prompt to leave a public review
  - 1-3 stars: ask for more details privately
- Admin panel with login, review list, rating filters, average rating, total reviews, and rating statistics
- QR collection page with a generated QR code and shareable review link
- Seed data for portfolio demos
- Empty states and API error handling

## Quick Start With Docker

```bash
docker compose -p reviewbridge up -d --build
```

Open:

- Frontend: http://localhost:5175
- API health check: http://localhost:4000/api/health

Admin credentials:

- Email: `admin@reviewbridge.local`
- Password: `admin12345`

## Local Development

Start PostgreSQL first, then create `.env` in `backend`:

```env
PORT=4000
DATABASE_URL=postgres://reviewbridge:reviewbridge@localhost:55432/reviewbridge
JWT_SECRET=change-me-in-production
ADMIN_EMAIL=admin@reviewbridge.local
ADMIN_PASSWORD=admin12345
PUBLIC_REVIEW_URL=https://www.google.com/search?q=Review
CLIENT_REVIEW_URL=http://localhost:5175/review
FRONTEND_ORIGIN=http://localhost:5175
```

Create `.env` in `frontend`:

```env
VITE_API_URL=http://localhost:4000/api
```

Install dependencies and run both apps:

```bash
npm install
npm run dev
```

## Project Structure

```text
backend/
  src/
    db.js
    middleware/
    routes/
    server.js
frontend/
  src/
    components/
    pages/
    services/
```

## Portfolio Notes

The project is intentionally compact, but includes production-like pieces: real PostgreSQL persistence, protected admin routes, JWT auth, a Docker setup, validation, seed data, and a polished responsive interface.
