# OIBSIP

## Paradise of Pizza — Full-Stack Pizza Delivery & Custom Pizza Studio

A modern full-stack **MERN + TypeScript + Socket.IO** pizza delivery web application featuring an interactive **5-Step Custom Pizza Studio**, real-time **4-stage kitchen & delivery tracking**, **SweetAlert-style notifications**, **customer & admin portals**, **full CRUD menu & inventory management**, and **Swagger OpenAPI 3.0 documentation**.

---

## Project Overview

**Paradise of Pizza** allows customers to browse wood-fired signature pizzas or build their own custom pizza by choosing from artisan crust bases, slow-simmered sauces, cheeses, fresh veggies, and meats with a real-time visual preview. Every order is verified through a checkout flow, automatically deducts ingredient stock in MongoDB, and broadcasts live status updates (`Order Received` → `In the Kitchen` → `Sent to Delivery` → `Delivered`) via Socket.IO.

---

## Key Features

### Customer Experience
- **Signature Pizza Menu**: Searchable and filterable catalog (by category, vegetarian, spicy) with size pricing (`Small 10"`, `Medium 12"`, `Large 14"`).
- **5-Step Custom Pizza Studio**: Interactive builder with live photorealistic pizza preview, calorie estimator, and real-time ingredient stock availability.
- **Pizza Box Cart & Checkout**: Persistent cart drawer with promo codes (`SLICE20`, `FORNO10`, `WELCOME15`), automatic tax & free-delivery calculation, and Razorpay/Card/COD checkout flow.
- **Live Order Tracking**: Real-time Socket.IO 4-stage progress tracker (`Order Received` → `In the Kitchen` → `Sent to Delivery` → `Delivered`).
- **Account Profile & Auth**: Registration, email verification, forgot/reset password, custom profile avatar upload, and saved delivery addresses.
- **Policy Pages & Footer**: Dedicated Payment, Return & Refund, Privacy, Delivery & Freshness, and Terms of Service pages.

### Admin Kitchen Console
- **Operations Overview**: Revenue, active kitchen queue, low-stock alerts, and recent orders.
- **Live Order Queue**: Transition orders across stages with instant Socket.IO updates to customers.
- **Ingredient Inventory Control**: Manage bases, sauces, cheeses, veggies, and meats with automatic stock deduction and low-stock threshold alerts (`< 20`).
- **Full Pizza Catalog CRUD**: Create, edit (including custom image upload / URL / preset styles), pause, and delete signature pizzas.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Redux Toolkit, React Router v7, Axios, Socket.IO Client, Lucide React |
| **Backend** | Node.js, Express, TypeScript, Mongoose (MongoDB Atlas), Socket.IO, Zod, JWT, Bcryptjs, Nodemailer, Helmet |
| **API Docs** | Swagger UI (`swagger-ui-express`) & OpenAPI 3.0.3 |

---

## Live Demo & Links

- **Repository**: [https://github.com/ashikur-255/OIBSIP](https://github.com/ashikur-255/OIBSIP)
- **Local Frontend**: `http://localhost:5173`
- **Local Backend API**: `http://localhost:5000/api/v1`
- **Swagger UI Docs**: `http://localhost:5000/api/v1/docs`

---

## Project Structure

```text
pizza-delivery-app/
├── client/                 # React + TypeScript + Vite frontend
├── server/                 # Express + Mongoose + Socket.IO backend
│   ├── scripts/            # CLI seed scripts (createAdmin.ts)
│   └── src/
│       ├── config/         # Env, MongoDB Atlas, Swagger spec, auto-seed
│       ├── controllers/    # Route handlers
│       ├── jobs/           # Low-stock inventory monitor job
│       ├── middleware/     # Auth, role guard, Zod validation, error handler
│       ├── models/         # User, Admin, Pizza, Inventory, Order, Payment
│       ├── routes/         # /api/v1 REST endpoints
│       ├── services/       # Business logic & Nodemailer email service
│       ├── sockets/        # Socket.IO real-time hub
│       └── validators/     # Zod request schemas
├── docs/                   # API_DOCUMENTATION.md & DATABASE_SCHEMA.md
└── package.json            # Monorepo workspace scripts
```

---

## Getting Started (Run Commands)

### 1. Clone the Repository
```bash
git clone https://github.com/ashikur-255/OIBSIP.git
cd OIBSIP/WebDev-L3-PizzaDeliveryApp
```

### Option A: Run Everything with Docker (Recommended — 1 Command)
Anyone can clone and launch the **Client (`http://localhost:5173`)**, **API & Swagger (`http://localhost:5000/api/v1/docs`)**, and **MongoDB** with one command:
```bash
docker compose up --build
```
To stop containers:
```bash
docker compose down
```

### Option B: Run Locally Without Docker
#### 2. Install Dependencies
```bash
npm --prefix client install
npm --prefix server install
```

### 3. Configure Environment Variables
Create `server/.env` from `server/.env.example` and add your MongoDB URI & JWT secret:
```bash
cp server/.env.example server/.env
```
Create `client/.env` from `client/.env.example` (set `VITE_USE_MOCK_API=false` to connect to the live backend, or `true` for standalone demo mode):
```bash
cp client/.env.example client/.env
```

### 4. Run Development Servers
Start the **Backend** (API + Swagger UI + Socket.IO):
```bash
npm run dev:server
```
Start the **Frontend** (Vite Dev Server):
```bash
npm run dev:client
```

### 5. Useful Scripts
```bash
npm run build:client      # Build production frontend bundle
npm run build:server      # Compile TypeScript backend to server/dist/
npm run typecheck:client  # Run TypeScript check on client
npm run typecheck:server  # Run TypeScript check on server
npm run seed:admin        # Seed admin account manually
```

---

## Demo Credentials

- **Customer**: `elena@fornoslice.com` / `Password123!`
- **Admin**: `admin@fornoslice.com` / `AdminPassword123!`

---

## CI/CD Pipeline

Configured via GitHub Actions in [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml):
- **Client CI**: Runs `npm ci`, `eslint`, `tsc --noEmit`, and `vite build` on every push & PR to `main`.
- **Server CI**: Runs `npm ci`, `eslint`, `tsc --noEmit`, and `tsc` build on every push & PR to `main`.
- **Docker Build & Publish**: Builds multi-stage `client` and `server` images and publishes them to GitHub Container Registry (`ghcr.io`) on pushes to `main`.

---

## Documentation

- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)

---

## Contact

- **Location**: Mirpur, Dhaka
- **Hours**: Open Daily, 10:00 AM – 11:00 PM
- **Phone**: `01708588330`
- **Email**: `ashikurr255@gmail.com`
