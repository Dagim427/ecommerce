# Full-Stack E-Commerce Store

A complete online store built with **React, Node.js, Express and MySQL**. Customers browse products, fill a cart, check out with cash on delivery and follow their orders. Admins manage products, categories and orders from a dashboard.

The focus of this project is **correctness under real conditions**: safe checkout with database transactions, a strict order status flow, validated input and a production-ready deployment setup.

<!--
LIVE DEMO (add after you deploy):
**Live demo:** https://your-site.vercel.app
Demo admin: admin@example.com / your-demo-password
-->

<!--
SCREENSHOTS (add images to docs/screenshots/, then delete this comment):

| Home | Product page |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Product](docs/screenshots/product.png) |

| Cart | Checkout |
|---|---|
| ![Cart](docs/screenshots/cart.png) | ![Checkout](docs/screenshots/checkout.png) |

| Admin dashboard | Orders |
|---|---|
| ![Admin](docs/screenshots/admin.png) | ![Orders](docs/screenshots/orders.png) |
-->

## Contents

- [Features](#features)
- [Engineering highlights](#engineering-highlights)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Testing](#testing)
- [API reference](#api-reference)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Known limitations and roadmap](#known-limitations-and-roadmap)

## Features

**Customers**

- Register and log in (JWT authentication, bcrypt password hashing)
- Browse products with search by name, category filter, sort by price and pages of 12 (all done by the server, kept in the address bar so a search can be shared)
- Product page with stock status, quantity selector and reviews
- Shopping cart with a live item count in the navbar
- 3-step checkout (address, payment, review) and a success page
- Order history with a status tracker and order details
- Cancel an order while it is still pending
- Write, edit and delete reviews, only for products from a delivered order

**Admin**

- Dashboard with product, category and out-of-stock counts
- Create, edit and delete products, with image upload and preview
- Create, edit and delete categories
- View all orders and filter them by status
- Update order status and payment status

**Interface**

- Responsive layout that works on phones
- Loading placeholders, empty states and toast messages
- Keyboard focus styles and labelled form fields

## Engineering highlights

**Data integrity**

- **Checkout runs in a transaction with row locking.** Two customers cannot buy the last item at the same time. Stock is checked again inside the transaction, and a deadlock is retried once.
- **Order totals are calculated in cents**, so there are no floating-point rounding errors.
- **Orders are snapshots.** Each order item stores the product name and price at purchase time, so editing or deleting a product never changes past orders.
- **Order status follows a strict flow**, checked while the order row is locked:

  ```text
  pending -> processing -> shipped -> delivered
  pending or processing -> cancelled
  ```

  `delivered` and `cancelled` are final. Cancelling an order returns its stock exactly once, because a second cancel is rejected by the flow.
- **Customers can cancel only their own pending orders.** The check (owner and status) happens inside the same locked transaction as the stock return. Once the store starts processing, only an admin can cancel. An order of another customer answers "not found", so order numbers cannot be guessed.
- **Reviews need a delivered order**, and each customer can write one review per product (also enforced by a unique key in the database).
- **Database constraints back up the code:** foreign keys, `CHECK` rules for price, stock and rating, and unique keys for emails, cart rows and reviews.

**Security**

- Passwords hashed with bcrypt (cost 12). Login takes the same time for unknown emails, so registered emails cannot be discovered by timing.
- **The login token is an `httpOnly` cookie.** JavaScript on the page, and therefore an XSS attack, can never read it. The token is not sent in the response body and is not kept in `localStorage`. Only the public user details (name, email, role) are kept in the browser to show the right menu; the server still checks the cookie on every request.
- **CSRF protection:** every request that changes data must carry the header `X-Requested-With: XMLHttpRequest`. A page on another website cannot add this header without CORS permission, so it cannot act in the name of a logged-in customer. The cookie is `SameSite=None; Secure` in production (website and API on different domains) and `Lax` in development.
- JWT (HS256, 1 day). The admin role is read from the database on every request, not trusted from the token.
- Customers can only read their own orders.
- All SQL uses parameterized queries.
- Every request body, parameter and query string is validated with Zod. Unknown fields are removed.
- Helmet security headers, CORS limited to `CLIENT_URL` (with credentials), JSON body limit of 100 KB.
- Rate limits: 300 requests per 15 minutes per IP on the API, and 20 login or register attempts per 15 minutes per IP.
- Image upload accepts only JPG, PNG and WEBP up to 5 MB, and checks the file extension, the declared type and the real file signature (first bytes).
- The server refuses to start if required environment variables are missing, and requires a `JWT_SECRET` of 32 or more characters in production.

**Operations**

- Continuous integration (GitHub Actions) runs the backend tests and the frontend lint and build on every push.
- `GET /health` returns 200 only when the database answers (with a 3 second timeout). It is ready for Render or Railway health checks.
- Graceful shutdown: running requests finish and the database pool closes on `SIGTERM` or `SIGINT`.
- One central error handler. Unexpected errors are logged on the server and the client only sees a generic message.
- Product search, category filter, sorting and pagination run in SQL. The sort name comes from a fixed list, search text is escaped for `LIKE`, and all values are parameters.
- Optional pagination on list endpoints (`?page=` and `?limit=`), with the totals sent in response headers.
- Product images go to Cloudinary when `CLOUDINARY_URL` is set, and to the local disk otherwise.

## Tech stack

| Part | Technologies |
|---|---|
| Frontend | React 19, React Router, Axios, CSS Modules, Vite |
| Backend | Node.js, Express 5, mysql2, Zod, JSON Web Token, bcryptjs, Multer, Helmet, express-rate-limit, Morgan |
| Database | MySQL 8 or MariaDB 10.5+ |
| Hosting (suggested) | Vercel (frontend), Render (backend), Aiven (database), Cloudinary (images) |

## Getting started

### Requirements

- Node.js **22.12 or newer**
- MySQL 8 or MariaDB 10.5 or newer (XAMPP works)

### 1. Clone the project

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ecommerce-main
```

### 2. Set up the database

**Command line:**

```bash
cd backend
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql   # optional demo data
```

**phpMyAdmin (XAMPP):** open `http://localhost/phpmyadmin`, click **Import**, and import `backend/database/schema.sql`, then `backend/database/seed.sql`.

`schema.sql` creates the `ecommerce_db` database for you. `seed.sql` is optional: it adds 3 categories and 6 products without photos, and it should be run only once.

### 3. Configure the backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and set your database login and a long random `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> **Which database user?** `.env.example` uses the user `ecommerce_admin`. On a local XAMPP install you can simply use `DB_USER=root` with your root password (empty by default). To create the dedicated user instead, run this as root:
>
> ```sql
> CREATE USER 'ecommerce_admin'@'localhost' IDENTIFIED BY 'your_mysql_password';
> GRANT ALL PRIVILEGES ON ecommerce_db.* TO 'ecommerce_admin'@'localhost';
> FLUSH PRIVILEGES;
> ```

### 4. Start the backend

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check it with `http://localhost:5000/health`.

### 5. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The website runs at `http://localhost:5173`. It finds the API at `http://localhost:5000/api` by default. To change that, copy `frontend/.env.example` to `frontend/.env` and edit `VITE_API_URL`.

### 6. Make your own admin account

Register a normal user in the app, then run this in phpMyAdmin or the MySQL shell:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

Log out and log in again. The **Admin** link appears in the navbar.

## Environment variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `5000` |
| `DB_HOST` | MySQL host | required |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USER` | MySQL user | required |
| `DB_PASSWORD` | MySQL password | empty |
| `DB_NAME` | Database name | required |
| `DB_SSL` | Set to `true` for hosted databases that need SSL | off |
| `DB_SSL_CA` | CA certificate text, if your provider gives one (Aiven) | none |
| `JWT_SECRET` | Secret used to sign login tokens (32+ characters in production) | required |
| `COOKIE_SAMESITE` | `lax`, `strict` or `none`: SameSite setting of the login cookie. Use `lax` if the website and API share one domain. | `none` in production, `lax` otherwise |
| `CLIENT_URL` | Frontend address(es) allowed by CORS, separated by commas | `http://localhost:5173` |
| `CLOUDINARY_URL` | Cloud storage for product images (`cloudinary://KEY:SECRET@NAME`) | off (local disk) |
| `NODE_ENV` | Set to `production` when deployed | `development` |

In development, any `localhost` or `127.0.0.1` port is also allowed by CORS. In production only `CLIENT_URL` is allowed.

In development, open the website as `http://localhost:5173` and not as `127.0.0.1`: the cookie is set for `localhost`, so mixing the two names makes the login seem to fail.

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Address of the backend API, ending in `/api` | `http://localhost:5000/api` |

Never upload your real `.env` file to GitHub.

## Testing

```bash
cd backend
npm test
```

The unit tests use Node's built-in test runner (no extra packages) and cover the order status flow and the rule for customer cancellation, pagination, cookie reading and the search escape. GitHub Actions runs them, together with the frontend lint and build, on every push and pull request (`.github/workflows/ci.yml`).

## Scripts

| Folder | Command | What it does |
|---|---|---|
| `backend` | `npm run dev` | Start the API with automatic restart (nodemon) |
| `backend` | `npm start` | Start the API |
| `backend` | `npm test` | Run the unit tests (Node's built-in test runner) |
| `frontend` | `npm run dev` | Start the website |
| `frontend` | `npm run build` | Build the website for production |
| `frontend` | `npm run preview` | Preview the production build |
| `frontend` | `npm run lint` | Check the code with ESLint |

## API reference

Login sets an `httpOnly` cookie named `token`. Endpoints marked **Login** or **Admin** read it from there; there is no `Authorization` header. Requests that change data (`POST`, `PUT`, `PATCH`, `DELETE`) must also send `X-Requested-With: XMLHttpRequest`, otherwise the API answers `403`. The frontend does both automatically (`withCredentials` and the header are set once in `frontend/src/services/api.js`).

With Postman or curl, log in first and let the tool keep the cookie, then add the header on requests that change data:

```bash
curl -c cookies.txt -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"your-password"}' \
  http://localhost:5000/api/auth/login

curl -b cookies.txt -X PATCH -H "X-Requested-With: XMLHttpRequest" \
  http://localhost:5000/api/orders/1/cancel
```

Errors always look like `{ "message": "..." }`. Validation errors also include an `errors` list with the field name and message of each problem.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Server and database health check |
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Log in (sets the login cookie) |
| POST | `/api/auth/logout` | Public | Log out (removes the login cookie) |
| GET | `/api/auth/profile` | Login | Get the current user |
| GET | `/api/products` | Public | List products (`search`, `category`, `sort`, `page`, `limit`) |
| GET | `/api/products/:id` | Public | Get one product |
| POST | `/api/products/upload` | Admin | Upload a product image |
| POST | `/api/products` | Admin | Create a product |
| PUT | `/api/products/:id` | Admin | Update a product |
| DELETE | `/api/products/:id` | Admin | Delete a product |
| GET | `/api/categories` | Public | List categories |
| GET | `/api/categories/:id` | Public | Get one category |
| POST | `/api/categories` | Admin | Create a category |
| PUT | `/api/categories/:id` | Admin | Update a category |
| DELETE | `/api/categories/:id` | Admin | Delete a category |
| GET | `/api/cart` | Login | Get my cart and total |
| POST | `/api/cart` | Login | Add a product to my cart |
| PUT | `/api/cart/:productId` | Login | Change the quantity |
| DELETE | `/api/cart/:productId` | Login | Remove a product |
| POST | `/api/orders/checkout` | Login | Place an order from my cart |
| GET | `/api/orders` | Login | List my orders |
| GET | `/api/orders/:id` | Login | Get one of my orders |
| PATCH | `/api/orders/:id/cancel` | Login | Cancel my order (pending orders only) |
| GET | `/api/reviews/product/:productId` | Public | List reviews and the average rating |
| POST | `/api/reviews/product/:productId` | Login | Write a review (delivered orders only) |
| PUT | `/api/reviews/:reviewId` | Login | Edit my review |
| DELETE | `/api/reviews/:reviewId` | Login | Delete my review |
| GET | `/api/admin/orders` | Admin | List all orders |
| GET | `/api/admin/orders/:id` | Admin | Get one order |
| PATCH | `/api/admin/orders/:id/status` | Admin | Change the order status |
| PATCH | `/api/admin/orders/:id/payment` | Admin | Change the payment status |

### Pagination

List endpoints for products, reviews and orders return the full list by default. Add `?page=1&limit=20` to get one page (`limit` is at most 100). The totals are sent in the response headers `X-Total-Count`, `X-Page`, `X-Limit` and `X-Total-Pages`, so the JSON body keeps the same shape.

### Product search

```text
GET /api/products?search=mug&category=2&sort=price_asc&page=1&limit=12
```

| Parameter | Values | Meaning |
|---|---|---|
| `search` | text, up to 100 characters | Part of the product name |
| `category` | category ID | Only products of this category |
| `sort` | `newest` (default), `price_asc`, `price_desc` | Order of the list |
| `page`, `limit` | whole numbers, `limit` at most 100 | One page. Without them, the full list is returned. |

`total` in the response body counts all products that match the search and filter, not only the current page.

### Example: checkout

```http
POST /api/orders/checkout
Cookie: token=...            (set by login, sent by the browser)
X-Requested-With: XMLHttpRequest
Content-Type: application/json

{ "shipping_address": "Bole Road 12, Addis Ababa" }
```

If a product has too little stock, the API answers `400` with the list of affected products in `outOfStock`, so the frontend can offer to remove them from the cart.

## Project structure

```text
ecommerce-main/
├── .github/workflows/      CI: tests, lint and build
├── backend/
│   ├── config/             Environment check and database pool
│   ├── controllers/        Request handlers
│   ├── database/
│   │   ├── schema.sql      Creates the database and tables
│   │   └── seed.sql        Demo categories and products
│   ├── middleware/         Auth, validation, upload, error handling
│   ├── models/             SQL queries
│   ├── routes/             API routes
│   ├── services/           Business rules
│   ├── tests/              Unit tests (npm test)
│   ├── utils/              Order status flow, pagination, cookies, image storage
│   ├── validators/         Zod schemas
│   ├── uploads/            Uploaded product images (local mode)
│   ├── .env.example
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/     Navbar, ProductCard, Footer, admin parts...
│   │   ├── context/        Auth, cart and toast state
│   │   ├── hooks/          Data loading hooks
│   │   ├── pages/          Home, Products, Cart, Checkout, Orders, Admin...
│   │   ├── services/       Axios client and API calls
│   │   ├── App.jsx
│   │   ├── index.css       Colors, fonts and base styles
│   │   └── main.jsx
│   ├── vercel.json         Single-page app routing for Vercel
│   └── .env.example
│
├── LICENSE
└── README.md
```

The backend follows the flow **route -> validator -> controller -> service -> model**: routes validate input, services hold the business rules, and models contain only SQL.

## Deployment

**Database:** use a hosted MySQL service (for example Aiven). Run `database/schema.sql` on it, then `seed.sql` if you want demo products. If the schema creates `ecommerce_db` but your provider gives you a fixed database name, change the name in `schema.sql` first and set `DB_NAME` to match.

**Backend on Render (Web Service)**

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Health Check Path | `/health` |

Environment variables: `NODE_ENV=production`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true`, `DB_SSL_CA`, `JWT_SECRET` (32 characters or more), `CLOUDINARY_URL` and `CLIENT_URL` (your Vercel address).

**Frontend on Vercel:** set Root Directory to `frontend` and add `VITE_API_URL=https://your-api.onrender.com/api`. Deploy again after you change it.

**Login cookie across two domains:** with the website on Vercel and the API on Render, the login cookie is a *third-party* cookie. Chrome and Firefox accept it (the app uses `SameSite=None; Secure`), but **Safari and some privacy settings block it**, which makes login fail silently. The reliable fix is to put the API on the same domain as the website, so the cookie is first-party:

1. In `frontend/vercel.json`, add these rewrites above the existing one (the second one is only needed if you do not use Cloudinary and keep images on the server disk):

   ```json
   {
     "rewrites": [
       { "source": "/api/:path*", "destination": "https://your-api.onrender.com/api/:path*" },
       { "source": "/uploads/:path*", "destination": "https://your-api.onrender.com/uploads/:path*" },
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

2. Set `VITE_API_URL=/api` on Vercel, and `COOKIE_SAMESITE=lax` on Render.
3. Keep `CLIENT_URL` set to your Vercel address.

With this setup the browser never makes a cross-domain call, so there are no CORS pre-checks and no cookie problems. Cloudinary images are full `https://` addresses and load directly.

**Product images:** set `CLOUDINARY_URL` on Render. Without it, images are saved on the server disk, and Render's free plan deletes them on every restart.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Invalid environment settings` on start | A required variable is missing in `backend/.env`. The message names it. |
| `Access denied for user` | Check `DB_USER` and `DB_PASSWORD`, or create the `ecommerce_admin` user (see step 3). |
| `Unknown database 'ecommerce_db'` | Run `database/schema.sql` first. |
| CORS error in the browser | Set `CLIENT_URL` to the exact address of the frontend, without a trailing path. |
| Admin link is missing | Make your user an admin (step 6), then log out and log in again. |
| Product images disappear on Render | Set `CLOUDINARY_URL`. |
| Login returns "Too many attempts" | Wait 15 minutes. The login limit is 20 tries per IP. |
| Login works, then you are logged out at once (deployed) | The browser blocks the cross-domain cookie. Use the same-domain setup in [Deployment](#deployment). |
| `403 Missing X-Requested-With header` | Add the header `X-Requested-With: XMLHttpRequest` to requests that change data (Postman, curl). The website sends it automatically. |
| Login works in the browser only on `localhost` | Open `http://localhost:5173`, not `127.0.0.1`. |

## Known limitations and roadmap

**Known trade-offs**

- The admin product table still loads all products at once. That is fine for a small catalog, but it should get the same server-side search and pages as the shop.
- Customers can cancel only pending orders. After the store starts processing, they have to contact the store.
- A cancelled order that was marked as paid is not refunded automatically, because payment is handled by hand (cash on delivery).
- There is no "log out everywhere": a login stays valid for one day, even after logout, if someone copied the cookie before. Adding a token version to the users table would fix this.
- Payment is cash on delivery only. The payment status is set by an admin by hand.

**Planned**

- More automated tests: API tests for checkout and permissions (the order status flow and pagination already have unit tests)
- Server-side search and pages in the admin product table
- Online payment (for example Stripe or Chapa)
- Password reset and email notifications
- Wishlist

## Author

**Dagim Nega**

Full-Stack Developer | React.js | Node.js | Express.js | MySQL

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
