# ShopNest — Full-Stack E-commerce Store (MERN)

An online store with a product catalogue, cart, checkout, order tracking and an admin panel for products and orders.

![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white) ![Express](https://img.shields.io/badge/Express-000?logo=express) ![React](https://img.shields.io/badge/React-20232A?logo=react) ![Node](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)

## Features

**Customer**
- Browse products with **search, category filter, sorting and pagination** (state kept in the URL, so filtered pages are shareable)
- Product detail page with stock and discount display
- Server-side cart: add, change quantity, remove; totals with GST and free-shipping threshold
- Checkout with address validation (10-digit phone, 6-digit pincode) and a mock payment step
- Order history with status badges; cancel orders that haven't shipped

**Admin**
- Dashboard with revenue and paid-order count (MongoDB aggregation)
- Create, edit, archive and re-activate products
- Move orders through a controlled flow: `pending → paid → shipped → delivered` (or `cancelled`)

**Engineering points**
- **No overselling:** stock is reserved with a conditional atomic update (`stock >= qty`) per item, with rollback if any item fails
- **Price snapshot:** orders store name and price at purchase time, so later price edits don't change past orders
- **Soft delete** of products keeps old orders intact
- One pricing module shared by the cart preview and checkout
- Role-based access (`customer` / `admin`), JWT auth, Zod validation, Helmet, rate limiting, central error handler
- Order status transitions validated on the server; cancelling restores stock

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router 6, Context API, Axios, Vite |
| Backend | Node.js, Express 4, Zod |
| Database | MongoDB, Mongoose 8 |
| Auth | JWT, bcryptjs |

## Getting started

Requirements: Node.js 18+, MongoDB (local or Atlas).

```bash
# API
cd server
cp .env.example .env     # set MONGO_URI and JWT_SECRET
npm install
npm run seed             # demo products + users
npm run dev              # http://localhost:5001

# Client (new terminal)
cd client
npm install
npm run dev              # http://localhost:5174
```

Demo accounts after seeding:
- Customer: `demo@shopnest.dev` / `demo123`
- Admin: `admin@shopnest.dev` / `admin123`

## API reference

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register (always as customer) |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/me` | User | Current user |
| GET | `/api/products?q=&category=&minPrice=&maxPrice=&sort=&page=&limit=` | Public | List products + categories |
| GET | `/api/products/:slug` | Public | Product detail |
| GET | `/api/products/admin/all` | Admin | All products incl. archived |
| POST | `/api/products` | Admin | Create product |
| PATCH | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Archive (soft delete) |
| GET | `/api/cart` | User | Cart with totals |
| PUT | `/api/cart/items` | User | Set quantity `{ productId, qty }` (0 removes) |
| DELETE | `/api/cart` | User | Clear cart |
| POST | `/api/orders` | User | Checkout `{ shippingAddress }` |
| GET | `/api/orders/mine` | User | My orders |
| GET | `/api/orders/:id` | Owner/Admin | Order detail |
| POST | `/api/orders/:id/pay` | Owner | Mock payment |
| POST | `/api/orders/:id/cancel` | Owner | Cancel and restock |
| GET | `/api/orders?status=` | Admin | All orders + revenue summary |
| PATCH | `/api/orders/:id/status` | Admin | Change status (validated flow) |

## What I'd add next

- Razorpay / Stripe integration with webhook signature verification
- Image upload to Cloudinary
- Product reviews and ratings
- Jest + Supertest tests, Docker Compose, GitHub Actions CI

## License

MIT
