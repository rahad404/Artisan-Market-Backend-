# Artisan Market — Backend API

A production-style REST API for a Bangladeshi artisan marketplace. Artisans can list
handcrafted products (nakshi katha, jamdani, terracotta, etc.), customers can browse the
catalog, leave reviews, and place orders — all secured with JWT authentication and a
soft-delete based data model.

Built with **Node.js**, **Express 5**, **Prisma ORM 7** and **PostgreSQL**.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Database Setup & Migrations](#database-setup--migrations)
  - [Running the Server](#running-the-server)
- [Authentication & JWT](#authentication--jwt)
- [API Documentation](#api-documentation)
  - [Response Format](#response-format)
  - [Enums](#enums)
  - [Auth](#auth)
  - [Users](#users)
  - [Categories](#categories)
  - [Products](#products)
  - [Reviews](#reviews)
  - [Orders](#orders)
  - [Health Check](#health-check)
- [Testing the API (Step-by-Step)](#testing-the-api-step-by-step)
- [Dummy Data (Bangladeshi Context)](#dummy-data-bangladeshi-context)
- [Error Handling](#error-handling)
- [License](#license)

---

## Tech Stack

| Layer      | Technology                                        |
|------------|---------------------------------------------------|
| Language   | TypeScript                                        |
| Runtime    | Node.js (v20.19+ recommended)                     |
| Framework  | Express 5                                         |
| ORM        | Prisma ORM 7 (new `prisma-client` generator)      |
| Database   | PostgreSQL                                        |
| Auth       | JWT (jsonwebtoken) + bcrypt password hashing      |
| Tooling    | ts-node-dev, tsc                                  |

---

## Features

- **JWT authentication** — register, login, and protected routes via Bearer tokens.
- **Password security** — bcrypt hashing (10 salt rounds).
- **Category management** — CRUD for product categories.
- **Product catalog** — CRUD with category & status filters, seller attribution.
- **Reviews & ratings** — users rate products (1–5) and can delete their own review.
- **Order placement** — transactional order creation with **automatic stock deduction**.
- **Soft deletes** — records are flagged (`isDeleted`) instead of hard-removed.
- **Owner-safety checks** — users can only view/manage their own orders and reviews.
- **Centralized error & response helpers** — consistent `{ success, message, data }` shape.

---

## Project Structure

```
├── prisma/
│   ├── migrations/          # SQL migration history
│   └── schema.prisma        # Prisma schema (models, enums)
├── src/
│   ├── app.ts               # Express app setup & middleware
│   ├── server.ts            # Server bootstrap & DB connection
│   ├── generated/prisma/    # Auto-generated Prisma Client (do NOT edit)
│   ├── lib/                 # prisma, jwt, bcrypt, response helpers
│   ├── middlewares/         # authenticate, errorHandler
│   ├── routes/              # Express route definitions
│   ├── services/            # Business logic (Prisma queries)
│   └── types/               # Global type declarations
├── .env.example             # Template for environment variables
├── prisma.config.ts         # Prisma 7 config (env + migrations)
├── tsconfig.json
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 20.19.0
- **PostgreSQL** ≥ 14 (running locally or remotely)
- **npm** ≥ 9

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd artisan-market-backend

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env
# then edit .env with your database URL and a strong JWT secret

# 4. Generate the Prisma Client (creates src/generated/prisma)
npx prisma generate
```

### Environment Variables

| Variable       | Required | Description                                  | Example                              |
|----------------|----------|----------------------------------------------|--------------------------------------|
| `DATABASE_URL` | Yes      | PostgreSQL connection string                 | `postgres://postgres:pgpass@localhost:5432/artisan_market` |
| `JWT_SECRET`   | Yes      | Secret used to sign JWT tokens (use a long random string) | `your-super-secret-key`      |
| `PORT`         | No       | Server port (default `5000`)                 | `5000`                               |
| `FRONTEND_URL` | No       | Allowed CORS origin (default `http://localhost:3000`) | `http://localhost:3000`       |

> **Security:** never commit `.env`. Use a strong, unique `JWT_SECRET` in production
> (e.g. generated with `openssl rand -hex 32`).

### Database Setup & Migrations

Create the database first:

```bash
psql -U postgres -c "CREATE DATABASE artisan_market;"
```

Then apply the existing migrations:

```bash
# Development (creates/updates tables to match the schema)
npx prisma migrate dev

# To inspect / browse data in the browser UI
npm run studio
```

> If your PostgreSQL server has never been used with Prisma before and the migrations
> already exist, you can also apply them with `npx prisma migrate deploy`.

### Running the Server

```bash
# Development (auto-restart on file changes)
npm run dev

# Production build + start
npm run build
npm start
```

You should see:

```
Connected to PostgreSQL via Prisma
Server running on http://localhost:5000
API base: http://localhost:5000/api
```

---

## Authentication & JWT

The API uses **Bearer token** authentication.

1. **Register** an account → `POST /api/auth/register`
2. **Login** → `POST /api/auth/login` → returns a JWT `token` (valid for **7 days**)
3. For every protected endpoint, send the token in the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

Protected endpoints return `401 Unauthorized` if the token is missing, invalid, expired,
or if the user has been soft-deleted.

**Protected routes at a glance:**

| Group      | Endpoints requiring a token                                   |
|------------|---------------------------------------------------------------|
| Users      | `GET/PUT/DELETE /api/users/me`                                |
| Categories | `POST`, `PUT/:id`, `DELETE/:id`                               |
| Products   | `POST`, `PUT/:id`, `DELETE/:id`                               |
| Reviews    | `POST`, `DELETE/:id`                                          |
| Orders     | **All** `POST`, `GET`, `GET/:id`, `PATCH/:id/status`, `DELETE/:id` |

---

## API Documentation

### Response Format

Every endpoint returns a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Human readable message",
  "data": { ... }
}
```

- `success` — `true` / `false`
- `message` — outcome description (or error reason)
- `data` — the payload (`null` when there is nothing to return)

### Enums

**ProductStatus**

| Value       |
|-------------|
| `DRAFT`     |
| `PUBLISHED` |
| `ARCHIVED`  |

**OrderStatus**

| Value        |
|--------------|
| `PENDING`    |
| `PROCESSING` |
| `SHIPPED`    |
| `DELIVERED`  |
| `CANCELLED`  |

---

### Auth

#### `POST /api/auth/register`

Create a new user account.

**Request body:**

```json
{
  "email": "rahima@example.com",
  "password": "secret123",
  "firstName": "Rahima",
  "lastName": "Begum"
}
```

**Response `201 Created`:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "cmspq0000000...",
    "email": "rahima@example.com",
    "firstName": "Rahima",
    "lastName": "Begum",
    "avatar": null
  }
}
```

> **Note:** the response intentionally does **not** include the password hash.
> Registering with an email that already exists returns `400 Email already registered`.

#### `POST /api/auth/login`

Authenticate and receive a JWT token.

**Request body:**

```json
{
  "email": "rahima@example.com",
  "password": "secret123"
}
```

**Response `200 OK`:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "cmspq0000000...",
      "email": "rahima@example.com",
      "firstName": "Rahima",
      "lastName": "Begum",
      "avatar": null,
      "isDeleted": false,
      "createdAt": "2026-08-12T05:09:39.710Z",
      "updatedAt": "2026-08-12T05:09:39.710Z"
    }
  }
}
```

| Error | Meaning                                        |
|-------|------------------------------------------------|
| `401` | Invalid email or password                      |

---

### Users

> All user routes require authentication (`Authorization: Bearer <token>`).

#### `GET /api/users/me`

Get the authenticated user's profile.

**Response `200 OK`:**

```json
{
  "success": true,
  "message": "Profile retrieved",
  "data": {
    "id": "cmspq0000000...",
    "email": "rahima@example.com",
    "firstName": "Rahima",
    "lastName": "Begum",
    "avatar": null,
    "createdAt": "2026-08-12T05:09:39.710Z"
  }
}
```

#### `PUT /api/users/me`

Update the authenticated user's profile. All fields are optional.

**Request body:**

```json
{
  "firstName": "Rahim",
  "lastName": "Khan",
  "avatar": "https://example.com/avatar.jpg"
}
```

#### `DELETE /api/users/me`

Soft-delete the authenticated user's account (`isDeleted = true`).

**Response `200 OK`:**

```json
{
  "success": true,
  "message": "Account soft-deleted",
  "data": null
}
```

---

### Categories

#### `GET /api/categories`

List all non-deleted categories (sorted alphabetically).

**Response `200 OK`:**

```json
{
  "success": true,
  "message": "Categories retrieved",
  "data": [
    {
      "id": "cmspq1111...",
      "name": "Handicrafts",
      "description": "Traditional handmade items",
      "isDeleted": false,
      "createdAt": "2026-08-12T05:00:00.000Z",
      "updatedAt": "2026-08-12T05:00:00.000Z"
    }
  ]
}
```

#### `GET /api/categories/:id`

Get a single category by its ID. Returns `404` if not found or soft-deleted.

#### `POST /api/categories`

Create a category. **Requires authentication.**

**Request body:**

```json
{
  "name": "Terracotta",
  "description": "Earthenware pottery items"
}
```

| Error | Meaning                       |
|-------|-------------------------------|
| `400` | `Name is required`            |
| `400` | Duplicate category name       |

#### `PUT /api/categories/:id`

Update a category. **Requires authentication.** All fields optional.

```json
{
  "name": "Pottery",
  "description": "Updated description"
}
```

#### `DELETE /api/categories/:id`

Soft-delete a category. **Requires authentication.**

---

### Products

#### `GET /api/products`

List all non-deleted products with seller & category info. Supports filters:

| Query Param | Type   | Description                                |
|-------------|--------|--------------------------------------------|
| `categoryId`| string | Filter by category                         |
| `status`    | enum   | `DRAFT` / `PUBLISHED` / `ARCHIVED`         |

```bash
GET /api/products?categoryId=cmspq1111...&status=PUBLISHED
```

**Response `200 OK`:**

```json
{
  "success": true,
  "message": "Products retrieved",
  "data": [
    {
      "id": "cmspq2222...",
      "name": "Nakshi Katha Stole",
      "description": "Hand-embroidered traditional stole",
      "price": 1200,
      "stock": 10,
      "status": "PUBLISHED",
      "categoryId": "cmspq1111...",
      "sellerId": "cmspq3333...",
      "isDeleted": false,
      "createdAt": "2026-08-12T05:10:00.000Z",
      "updatedAt": "2026-08-12T05:10:00.000Z",
      "seller": { "id": "cmspq3333...", "firstName": "Rahima", "lastName": "Begum" },
      "category": { "id": "cmspq1111...", "name": "Handicrafts", "description": "Traditional handmade items", "isDeleted": false }
    }
  ]
}
```

#### `GET /api/products/:id`

Get a single product by ID. Returns `404` if not found or soft-deleted.

#### `POST /api/products`

Create a product. **Requires authentication.** The authenticated user becomes the seller.

**Request body:**

```json
{
  "name": "Jamdani Saree",
  "description": "Handwoven fine cotton saree",
  "price": 8500,
  "stock": 5,
  "categoryId": "cmspq1111...",
  "status": "PUBLISHED"
}
```

> `status` defaults to `DRAFT` if omitted. `price` and `stock` are parsed from the body,
> so string numbers (`"8500"`) are accepted.

#### `PUT /api/products/:id`

Update a product. **Requires authentication.** All fields optional.

```json
{
  "price": 7500,
  "stock": 8
}
```

#### `DELETE /api/products/:id`

Soft-delete a product. **Requires authentication.**

---

### Reviews

#### `GET /api/reviews/product/:productId`

List all non-deleted reviews for a product (newest first), including the reviewer's name & avatar.

**Response `200 OK`:**

```json
{
  "success": true,
  "message": "Reviews retrieved",
  "data": [
    {
      "id": "cmspq4444...",
      "rating": 5,
      "comment": "Beautiful work, very happy!",
      "productId": "cmspq2222...",
      "userId": "cmspq5555...",
      "isDeleted": false,
      "createdAt": "2026-08-12T05:12:00.000Z",
      "updatedAt": "2026-08-12T05:12:00.000Z",
      "user": { "id": "cmspq5555...", "firstName": "Karim", "lastName": "Ahmed", "avatar": null }
    }
  ]
}
```

#### `POST /api/reviews`

Create a review. **Requires authentication.** The product must exist.

**Request body:**

```json
{
  "rating": 5,
  "comment": "Excellent quality and fast delivery",
  "productId": "cmspq2222..."
}
```

| Error | Meaning                     |
|-------|-----------------------------|
| `400` | `Rating and productId required` |
| `400` | `Product not found`         |

#### `DELETE /api/reviews/:id`

Soft-delete a review. **Requires authentication.**

| Error | Meaning                                     |
|-------|---------------------------------------------|
| `400` | Review not found                            |
| `400` | `You can only delete your own review`       |

---

### Orders

> **All** order routes require authentication.

#### `POST /api/orders`

Place an order. Runs in a **transaction**:

1. Validates each product exists and has enough stock.
2. Computes the order `total` from current product prices.
3. **Decrements stock** for every ordered item.
4. Creates the order + order items.

**Request body:**

```json
{
  "shippingAddress": "House 12, Road 5, Dhanmondi, Dhaka 1205",
  "items": [
    { "productId": "cmspq2222...", "quantity": 2 },
    { "productId": "cmspq6666...", "quantity": 1 }
  ]
}
```

**Response `201 Created`:**

```json
{
  "success": true,
  "message": "Order placed",
  "data": {
    "id": "cmspq7777...",
    "userId": "cmspq3333...",
    "total": 9700,
    "status": "PENDING",
    "shippingAddress": "House 12, Road 5, Dhanmondi, Dhaka 1205",
    "isDeleted": false,
    "createdAt": "2026-08-12T05:15:00.000Z",
    "updatedAt": "2026-08-12T05:15:00.000Z",
    "items": [
      {
        "id": "cmspq8888...",
        "orderId": "cmspq7777...",
        "productId": "cmspq2222...",
        "quantity": 2,
        "price": 1200,
        "product": { "id": "cmspq2222...", "name": "Nakshi Katha Stole" }
      }
    ]
  }
}
```

| Error | Meaning                                           |
|-------|---------------------------------------------------|
| `400` | Valid `shippingAddress` and non-empty `items` required |
| `400` | `Product <id> not found`                          |
| `400` | `Insufficient stock for <product name>`           |

#### `GET /api/orders`

List all orders belonging to the authenticated user (newest first).

#### `GET /api/orders/:id`

Get a single order by ID. Only the owner can view it.

| Error | Meaning                                       |
|-------|-----------------------------------------------|
| `404` | Order not found                               |
| `404` | `You can only view your own orders`           |

#### `PATCH /api/orders/:id/status`

Update an order's status.

**Request body:**

```json
{
  "status": "SHIPPED"
}
```

Allowed values: `PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`.

#### `DELETE /api/orders/:id`

Soft-delete an order. Only the owner can delete it.

---

### Health Check

#### `GET /health`

```json
{
  "status": "ok",
  "message": "Artisan Market API is running"
}
```

---

## Testing the API (Step-by-Step)

The quickest way to test everything is with `curl`. Start the server (`npm run dev`) in one
terminal, then run the commands below in another. In the examples, `$TOKEN` stores your JWT.

### 1. Health check

```bash
curl http://localhost:5000/health
```

### 2. Register a user

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "rahima@example.com",
    "password": "secret123",
    "firstName": "Rahima",
    "lastName": "Begum"
  }'
```

### 3. Login and capture the token

```bash
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "rahima@example.com", "password": "secret123"}' \
  | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).data.token))")

echo "$TOKEN"
```

### 4. Access your profile (protected route)

```bash
curl http://localhost:5000/api/users/me -H "Authorization: Bearer $TOKEN"
```

### 5. Create a category (protected)

```bash
curl -X POST http://localhost:5000/api/categories \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Handicrafts", "description": "Traditional handmade items"}'
```

### 6. Create a product (protected)

```bash
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nakshi Katha Stole",
    "description": "Hand-embroidered traditional stole",
    "price": 1200,
    "stock": 10,
    "categoryId": "<category_id_from_step_5>",
    "status": "PUBLISHED"
  }'
```

> Replace `<category_id_from_step_5>` with the `id` returned by step 5.

### 7. List products (public)

```bash
curl "http://localhost:5000/api/products?status=PUBLISHED"
```

### 8. Leave a review (protected)

```bash
curl -X POST http://localhost:5000/api/reviews \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 5,
    "comment": "Beautiful work, very happy!",
    "productId": "<product_id_from_step_6>"
  }'
```

### 9. Place an order (protected)

```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shippingAddress": "House 12, Road 5, Dhanmondi, Dhaka 1205",
    "items": [{ "productId": "<product_id_from_step_6>", "quantity": 2 }]
  }'
```

### 10. Verify stock was deducted

```bash
curl http://localhost:5000/api/products/<product_id_from_step_6>
```

> The product's `stock` should have decreased by the quantity ordered.

### 11. List your orders & update status

```bash
curl http://localhost:5000/api/orders -H "Authorization: Bearer $TOKEN"

curl -X PATCH http://localhost:5000/api/orders/<order_id>/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "SHIPPED"}'
```

### 12. Unauthorized request (expected to fail)

```bash
# No token → 401
curl -i http://localhost:5000/api/users/me
```

> **Pro tip:** for a nicer workflow you can also install **Postman** or **Thunder Client** and
> set the `Authorization` header to `Bearer {{token}}`, storing the token from the login
> response into an environment variable.

---

## Dummy Data (Bangladeshi Context)

Use these seed records when testing the API locally. Names, addresses, and products follow a
Bangladeshi context.

### Users

| Email                  | Password    | First Name | Last Name | Role in context            |
|------------------------|-------------|------------|-----------|----------------------------|
| `rahima@example.com`   | `secret123` | Rahima     | Begum     | Artisan (nakshi katha maker)|
| `karim@example.com`    | `secret123` | Karim      | Ahmed     | Artisan (potter)           |
| `fatema@example.com`   | `secret123` | Fatema     | Akter     | Customer / Buyer           |
| `nusrat@example.com`   | `secret123` | Nusrat     | Jahan     | Customer / Buyer           |
| `jamal@example.com`    | `secret123` | Jamal      | Uddin     | Customer / Buyer           |

### Categories

| Name         | Description                                  |
|--------------|----------------------------------------------|
| Handicrafts  | Traditional handmade items                   |
| Clothing     | Jamdani, nakshi katha and embroidered wear   |
| Pottery      | Terracotta and earthenware items             |
| Jewellery    | Handmade gold & silver ornaments             |

### Products

| Name                | Category    | Seller | Price (৳) | Stock | Status     |
|---------------------|-------------|--------|-----------|-------|------------|
| Nakshi Katha Stole  | Clothing    | Rahima | 1200      | 10    | PUBLISHED  |
| Jamdani Saree       | Clothing    | Rahima | 8500      | 5     | PUBLISHED  |
| Terracotta Elephant | Pottery     | Karim  | 450       | 20    | PUBLISHED  |
| Terracotta Vase     | Pottery     | Karim  | 780       | 12    | PUBLISHED  |
| Nakshi Katha Bedcover | Handicrafts | Rahima | 3200     | 6     | PUBLISHED  |
| Gold-plated Necklace | Jewellery  | Karim  | 15000     | 4     | DRAFT      |
| Kantha Throws       | Handicrafts | Rahima | 1800      | 8     | PUBLISHED  |

### Reviews

| Product                | Reviewer | Rating | Comment                                       |
|------------------------|----------|--------|------------------------------------------------|
| Nakshi Katha Stole     | Fatema   | 5      | Beautiful work, very happy!                    |
| Jamdani Saree          | Nusrat   | 5      | Excellent quality and fast delivery            |
| Terracotta Vase        | Jamal    | 4      | Good finishing, packaging could be better      |
| Nakshi Katha Bedcover  | Nusrat   | 5      | Lovely craftsmanship, worth every taka         |

### Orders

| Order # | Customer | Items                                        | Total (৳) | Shipping Address                       |
|---------|----------|----------------------------------------------|-----------|-----------------------------------------|
| 1       | Fatema   | 2 × Nakshi Katha Stole                       | 2400      | House 12, Road 5, Dhanmondi, Dhaka 1205 |
| 2       | Nusrat   | 1 × Jamdani Saree, 1 × Terracotta Vase       | 9280      | Flat 3B, Gulshan Avenue, Dhaka 1212     |
| 3       | Jamal    | 3 × Terracotta Elephant                      | 1350      | House 8, Lake Road, Chittagong 4000     |

---

## Error Handling

Errors are returned in the same envelope as successes:

```json
{
  "success": false,
  "message": "Reason for the failure",
  "statusCode": 400
}
```

Common status codes:

| Code | Meaning                                        |
|------|------------------------------------------------|
| `400`| Bad request / validation error                |
| `401`| Missing, invalid or expired token / bad login |
| `404`| Resource not found                            |
| `500`| Internal server error                         |

---

## License

This project is provided for educational purposes as part of an assignment.
