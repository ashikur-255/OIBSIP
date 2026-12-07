# API Documentation — Forno & Slice

Base URL: `http://localhost:5000/api/v1`

All responses follow the envelope:
```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Errors return:
```json
{
  "success": false,
  "message": "...",
  "statusCode": 400,
  "errors": { "field": ["..."] }
}
```

## Authentication (Customer)
- `POST /auth/register` — `{ name, email, phone, password }`
- `POST /auth/login` — `{ email, password }` → `{ user, token }`
- `GET /auth/verify-email/:token` — Verifies user email
- `POST /auth/forgot-password` — `{ email }`
- `POST /auth/reset-password` — `{ token, password }`
- `GET /auth/me` *(User Bearer)* — Returns current user profile
- `PATCH /auth/profile` *(User Bearer)* — `{ name?, phone? }`

## Authentication (Admin)
- `POST /admin/auth/login` — `{ email, password }` → `{ user, token }`
- `GET /admin/auth/me` *(Admin Bearer)* — Returns current admin profile

## Pizzas & Custom Builder
- `GET /pizzas` — Query: `?category=&availableOnly=true`
- `GET /pizzas/ingredients` — Query: `?category=BASE|SAUCE|CHEESE|VEGGIE|MEAT`
- `GET /pizzas/:id`
- `POST /pizzas` *(Admin Bearer)* — Create signature pizza
- `PATCH /pizzas/:id` *(Admin Bearer)* — Update signature pizza
- `DELETE /pizzas/:id` *(Admin Bearer)* — Remove signature pizza

## Payments
- `POST /payments/create-order` *(User Bearer)* — `{ amount, currency?, method }`
- `POST /payments/verify` *(User Bearer)* — `{ paymentId, gatewayOrderId, gatewayPaymentId, gatewaySignature, simulateFailure? }`
- `GET /payments/my-payments` *(User Bearer)*

## Orders
- `POST /orders` *(User Bearer)* — `{ items, deliveryAddress, promoCode?, paymentId }`
  - Verifies payment, validates & recalculates prices/taxes/discounts server-side, deducts ingredient inventory, emits `order:created` and `inventory:lowStock`.
- `GET /orders/my-orders` *(User Bearer)*
- `GET /orders/:id` *(User or Admin Bearer)*
- `GET /orders` *(Admin Bearer)* — Query: `?status=`
- `PATCH /orders/:id/status` *(Admin Bearer)* — `{ status, note? }`
  - Emits `order:statusUpdated` to user & admin rooms.

## Inventory
- `GET /inventory` *(Admin Bearer)* → `{ items, alerts }`
- `POST /inventory` *(Admin Bearer)* — Add ingredient
- `PATCH /inventory/:id` *(Admin Bearer)* — `{ stock?, threshold?, retailPrice?, delta? }`

## Socket.IO Events
Authenticate using `auth: { token }`:
- Server → Admin room (`admins`): `order:created`, `inventory:lowStock`
- Server → User & Order rooms: `order:statusUpdated`
- Client → Server: `order:subscribe(orderId)`
