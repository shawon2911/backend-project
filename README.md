# SCIC / EJP-13 Backend REST API

A scalable, production-ready RESTful API built with Express.js, TypeScript, Prisma ORM, and PostgreSQL.

---

## Tech Stack & Dependencies

* Runtime: Node.js
* Framework: Express.js
* Language: TypeScript
* Database: PostgreSQL (hosted on Supabase via Prisma ORM)
* Authentication: JWT (JSON Web Tokens) & bcrypt
* Tools: tsx, dotenv, cors

---


admin email and pass: 
{
  "email": "user@test.com",
  "password": "password123"
}


---

## Project Architecture

server/  
├── prisma/  
│ └── schema.prisma # Database schema, models, enums & relations  
├── src/  
│ ├── app.ts # Express application configuration  
│ ├── server.ts # Server entry point  
│ ├── routes/ # Express API routes  
│ ├── services/ # Business logic & Prisma queries  
│ └── lib/ # Auth utilities, JWT, and middleware  
├── .env # Environment variables  
├── package.json  
└── tsconfig.json  

---

## Getting Started

### 1. Prerequisites
Ensure you have Node.js installed locally.

### 2. Environment Variables
Create a .env file in the root directory:
PORT=5000
NODE_ENV=development
DATABASE_URL="postgres://postgres.xxxxxx:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"
JWT_SECRET="your_super_secret_jwt_key"

### 3. Installation & Database Setup
1. npm install
2. npx prisma db push
3. npx prisma generate
4. npm run dev

---

## API Documentation

### Response Envelope Structure
All API responses follow a unified response envelope:
{
  "success": true,
  "message": "Action description",
  "data": {}
}

---

### Authentication Module (/api/auth)

* POST /api/auth/register -> Register a new user (Public)
* POST /api/auth/login -> Authenticate user & get JWT token (Public)

Request Body Example (Register):
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}

Request Body Example (Login):
{
  "email": "john@example.com",
  "password": "securepassword123"
}

---

### Category Module (/api/categories)

* GET /api/categories -> Get all active categories (Public)
* GET /api/categories/:id -> Get category details by ID (Public)
* POST /api/categories -> Create a category (Admin)
* PUT /api/categories/:id -> Update category name (Admin)
* DELETE /api/categories/:id -> Soft delete a category (Admin)

---

### Product Module (/api/products)

* GET /api/products -> Get all products with categories (Public)
* GET /api/products/:id -> Get product details with reviews (Public)
* POST /api/products -> Add a new product (Admin)
* PUT /api/products/:id -> Update product details (Admin)
* DELETE /api/products/:id -> Soft delete a product (Admin)

Request Body Example (POST /api/products):
{
  "title": "Wireless Mouse",
  "description": "Ergonomic 2.4G mouse",
  "price": 29.99,
  "stock": 50,
  "categoryId": "category-uuid-here"
}

---

### Review Module (/api/reviews)

* GET /api/reviews -> Get all product reviews (Public)
* GET /api/reviews/:id -> Get review details (Public)
* POST /api/reviews -> Leave a product review (Authenticated)
* PUT /api/reviews/:id -> Update user review (Review Owner)
* DELETE /api/reviews/:id -> Soft delete review (Owner / Admin)

---

### Order Module (/api/orders)

* POST /api/orders -> Place a new order (Authenticated)
* GET /api/orders -> Get orders (User gets own, Admin gets all) (Authenticated)
* GET /api/orders/:id -> Get specific order details (Owner / Admin)
* PATCH /api/orders/:id/status -> Update order status (Admin)
* DELETE /api/orders/:id -> Soft delete order (Admin)

Request Body Example (POST /api/orders):
{
  "items": [
    {
      "productId": "product-uuid-here",
      "quantity": 2
    }
  ]
}