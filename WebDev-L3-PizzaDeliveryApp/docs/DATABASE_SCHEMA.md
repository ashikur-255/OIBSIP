# Database Schema — Forno & Slice (MongoDB / Mongoose)

All collections map `_id` → `id` in JSON responses and strip internal `__v` and sensitive auth fields.

## 1. `users` (`User`)
- `name`: string (required)
- `email`: string (required, unique, lowercase)
- `phone`: string (required)
- `password`: string (hashed with `bcryptjs`, excluded from JSON)
- `role`: `'user'`
- `isVerified`: boolean (default `false`)
- `verificationToken`, `resetPasswordToken`, `resetPasswordExpires`
- `addresses`: array of `{ id, label, street, apartment?, city, state, zipCode, isDefault? }`
- `createdAt`, `updatedAt`

## 2. `admins` (`Admin`)
- `name`: string (required)
- `email`: string (required, unique, lowercase)
- `password`: string (hashed with `bcryptjs`, excluded from JSON)
- `role`: `'admin'`
- `permissions`: string[] (`['orders:manage', 'inventory:manage', 'pizzas:manage']`)
- `createdAt`, `updatedAt`

## 3. `pizzas` (`Pizza`)
- `name`, `slug` (unique)
- `description`
- `category`: `'CLASSIC' | 'GOURMET' | 'SPICY' | 'VEGGIE' | 'MEAT_LOVERS'`
- `basePrice`: number
- `isVegetarian`, `isSpicy`, `isAvailable`: booleans
- `rating`, `reviewCount`, `prepTimeMinutes`, `calories`: numbers
- `tags`: string[]
- `defaultIngredients`: `{ base, sauce, cheese, toppings[] }`
- `artworkKey`: string

## 4. `inventories` (`Inventory`)
- `name`, `sku` (unique, uppercase)
- `category`: `'BASE' | 'SAUCE' | 'CHEESE' | 'VEGGIE' | 'MEAT'`
- `stock`: number (min 0)
- `unit`: string (`dough balls`, `portions`, etc.)
- `threshold`: number (default 20; triggers low-stock alert when `stock < threshold`)
- `unitCost`, `retailPrice`, `calories`: numbers
- `isVegetarian`: boolean
- `colorHex`, `accentHex`, `description`
- `lastRestockedAt`: Date

## 5. `orders` (`Order`)
- `orderNumber`: string (unique, e.g. `FS-1044`)
- `userId`: string (indexed)
- `customerName`, `customerEmail`
- `items`: array of `OrderItemSnapshot` (`SIGNATURE` or `CUSTOM` with `customConfig` + `customSummary`)
- `deliveryAddress`: `{ fullName, phone, street, apartment?, city, state, zipCode, deliveryInstructions? }`
- `subtotal`, `tax`, `deliveryFee`, `discount`, `totalAmount`, `promoCode?`
- `status`: `'ORDER_RECEIVED' | 'IN_KITCHEN' | 'SENT_TO_DELIVERY' | 'DELIVERED' | 'CANCELLED'`
- `paymentId`, `paymentStatus`: `'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'`
- `estimatedDeliveryMinutes`: number
- `timeline`: array of `{ status, timestamp, note? }`

## 6. `payments` (`Payment`)
- `orderId?`, `userId` (indexed)
- `amount`, `currency` (`USD`)
- `method`: `'RAZORPAY_UPI' | 'CARD' | 'NET_BANKING' | 'CASH_ON_DELIVERY'`
- `status`: `'CREATED' | 'AUTHORIZED' | 'CAPTURED' | 'FAILED' | 'REFUNDED'`
- `gatewayOrderId` (unique), `gatewayPaymentId?`, `gatewaySignature?`
