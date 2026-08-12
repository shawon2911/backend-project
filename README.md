# SCIC / EJP-13 Backend REST API

A scalable, production-ready RESTful API built with **Express.js**, **TypeScript**, **Prisma ORM**, and **PostgreSQL**.

---

## 🛠️ Tech Stack & Dependencies

* **Runtime:** Node.js
* **Framework:** Express.js
* **Language:** TypeScript
* **Database:** PostgreSQL (via Prisma ORM)
* **Authentication:** JWT (JSON Web Tokens) & bcrypt
* **Tools:** tsx, dotenv, cors

---

## 📁 Project Architecture

```text
server/
├── prisma/
│   └── schema.prisma       # Database schema, models, enums & relations
├── src/
│   ├── app.ts              # Express application configuration
│   ├── server.ts           # Server entry point
│   ├── routes/             # Express API routes (Traffic controller)
│   ├── services/           # Business logic & Prisma queries
│   └── lib/                # Auth utilities, JWT, and middleware
├── .env                    # Environment variables
├── package.json
└── tsconfig.json