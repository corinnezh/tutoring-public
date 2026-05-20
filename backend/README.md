# Tutoring App - TypeScript Backend

A modern TypeScript backend for the tutoring platform built with Fastify, Drizzle ORM, and PostgreSQL.

## Tech Stack

- **Framework**: Fastify (fast, low-overhead web framework)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM (type-safe SQL queries)
- **Validation**: Zod (runtime type validation)

## Features

- ✅ Tutor management (CRUD operations)
- ✅ Class/session scheduling
- ✅ Payment tracking
- ✅ Type-safe API with full TypeScript support
- ✅ Input validation with Zod
- ✅ CORS enabled for frontend integration

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database (Railway provides this)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file:
```bash
cp .env.example .env
```

3. Add your database URL to `.env`:
```
DATABASE_URL=postgresql://user:password@host:5432/database
```

4. Push the database schema:
```bash
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

The server will run on `http://localhost:8000`

## API Endpoints

### Tutors
- `GET /api/tutors` - Get all active tutors
- `GET /api/tutors/:id` - Get tutor by ID
- `POST /api/tutors` - Create new tutor
- `PATCH /api/tutors/:id` - Update tutor
- `DELETE /api/tutors/:id` - Deactivate tutor

### Classes
- `GET /api/classes` - Get all classes (filter by tutor/student/status)
- `GET /api/classes/upcoming` - Get upcoming scheduled classes
- `GET /api/classes/:id` - Get class by ID
- `POST /api/classes` - Create new class
- `PATCH /api/classes/:id` - Update class
- `DELETE /api/classes/:id` - Cancel class

### Payments
- `GET /api/payments` - Get all payments (filter by student/tutor/status)
- `GET /api/payments/:id` - Get payment by ID
- `POST /api/payments` - Create new payment
- `PATCH /api/payments/:id` - Update payment status

## Database Schema

### Tables
- **users** - All users (students, tutors, admins)
- **tutors** - Additional tutor information
- **classes** - Scheduled tutoring sessions
- **payments** - Payment records

## Deployment to Railway

1. Push your code to GitHub
2. In Railway, create a new project
3. Connect your GitHub repository
4. Add PostgreSQL database to your project
5. Set environment variables:
   - Railway will automatically set `DATABASE_URL`
   - Make sure `PORT` is available (Railway sets this automatically)
6. Railway will automatically:
   - Install dependencies
   - Build TypeScript code
   - Run migrations
   - Start the server

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run db:push` - Push schema changes to database
- `npm run db:studio` - Open Drizzle Studio (database GUI)

## Type Safety

This backend provides full type safety:
- Database queries are type-checked
- API inputs are validated with Zod
- Response types are inferred automatically
- Share types with your Vue frontend!

## Next Steps

1. Add authentication (JWT or sessions)
2. Integrate Stripe for payments
3. Add email notifications
4. Implement real-time features with WebSockets
5. Add file upload for tutor profiles
