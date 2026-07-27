# Order Processing System

## Project Overview

This project is a backend application built with Next.js that demonstrates the difference between synchronous request processing and asynchronous background processing using BullMQ.

When a customer creates an order:

- The order is stored in the database.
- Non-essential tasks are processed in the background using BullMQ and Redis.
- The optimized endpoint responds immediately without waiting for slow operations.

---

# Technologies Used

- Next.js 15
- TypeScript
- Prisma ORM
- Neon PostgreSQL
- BullMQ
- Upstash Redis
- ioredis
- Zod

---

# Features

- Synchronous Order Processing
- Asynchronous Order Processing
- BullMQ Queue
- Independent Worker
- Prisma ORM
- Neon PostgreSQL
- Upstash Redis
- Request Validation using Zod
- Optimized Database Queries
- Retry & Backoff Handling

---

# Project Structure

```
app/
 ├── api/
 │    └── orders/
 │          ├── route.ts
 │          └── sync/
 │               └── route.ts
 │
lib/
 ├── prisma.ts
 ├── redis.ts
 ├── queue.ts
 ├── validators.ts
 └── delay.ts

workers/
 └── orderWorker.ts

prisma/
 ├── schema.prisma
 └── seed.ts
```

---

# Local Setup

Clone the repository

```bash
git clone <repository-url>
```

Install dependencies

```bash
npm install
```

Generate Prisma Client

```bash
npx prisma generate
```

Run migrations

```bash
npx prisma migrate dev
```

Seed database

```bash
npm run prisma:seed
```

Start development server

```bash
npm run dev
```

Start BullMQ Worker

```bash
npm run worker
```

---

# Redis Setup

This project uses Upstash Redis.

Steps:

1. Create an Upstash account.
2. Create a Redis database.
3. Copy the Redis connection URL.
4. Add it to the `.env` file.

---

# Environment Variables

Create a `.env` file.

```env
DATABASE_URL="your_neon_database_url"

REDIS_URL="your_upstash_redis_url"

APP_URL="http://localhost:3000"
```

---

# Queue and Worker

The optimized endpoint stores the order in the database and immediately pushes background jobs into a BullMQ queue.

The worker continuously listens for new jobs and processes:

- Confirmation Email
- Invoice Generation
- Analytics Recording
- Inventory Update

This prevents slow operations from blocking API responses.

---

# API Endpoints

## Create Order (Synchronous)

POST

```
/api/orders/sync
```

Performs:

- Validate Request
- Save Order
- Send Email
- Generate Invoice
- Record Analytics
- Update Inventory

Returns response only after all tasks finish.

---

## Create Order (Optimized)

POST

```
/api/orders
```

Performs:

- Validate Request
- Save Order
- Queue Background Jobs

Returns immediately with:

HTTP Status:

```
202 Accepted
```

---

## Get Orders

GET

```
/api/orders
```

Returns:

- Order ID
- Status
- Total
- Customer Name
- Created Date

Uses Prisma Relations and Select for optimized queries.

---

# Database Relationships

User

```
1 User
   ↓
Many Orders
```

Order

```
1 Order
   ↓
Many OrderItems
```

Product

```
1 Product
   ↓
Many OrderItems
```

---

# Performance Comparison

| Endpoint | Response Time |
|-----------|---------------|
| POST /api/orders/sync | ~8–9 seconds |
| POST /api/orders | <1 second |

The optimized endpoint is significantly faster because email, invoice generation, analytics, and inventory updates are processed asynchronously by BullMQ workers.

---

# Problems Faced

- Prisma Client generation issues
- Prisma schema configuration
- Redis connection setup
- BullMQ Worker configuration
- `maxRetriesPerRequest` configuration
- Environment variable loading in standalone scripts

---

# Solutions

- Regenerated Prisma Client.
- Updated Prisma schema.
- Connected Upstash Redis correctly.
- Configured BullMQ with `maxRetriesPerRequest: null`.
- Loaded environment variables using `dotenv/config`.

---

# Architecture

Refer to the architecture diagram included in the project submission.

---

# Author

Sania Shahzad

Full Stack Development Internship Assignment