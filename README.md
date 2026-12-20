# Full-Stack E-Commerce Website

A full-stack online store built with **React, Node.js, Express and MySQL**. Customers can browse products, fill a cart, check out with cash on delivery and follow their orders. Admins manage products, categories and orders from a dashboard.

<!--
LIVE DEMO (add after you deploy):
**Live demo:** https://your-site.vercel.app
-->

## Demo accounts

After you load the demo data (see [Database setup](#3-database-setup)), you can log in with:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Demo12345` |
| Customer | `customer@example.com` | `Demo12345` |

These accounts are for testing only. Delete them before you use the site for real.

<!--
SCREENSHOTS (add your images to docs/screenshots/ and remove this comment):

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

## Features

### Customers
- Register and log in (JWT authentication, passwords hashed with bcrypt)
- Browse products, search by name, filter by category and sort by price
- Product page with stock status, quantity selector and customer reviews
- Shopping cart with live item count in the navbar
- 3-step checkout (address, payment, review) with a success page
- Order history with a status tracker and order details
- Write, edit and delete reviews, only after the order was delivered

### Admin
- Dashboard with product, category and out-of-stock counts
- Add, edit and delete products, with image upload and preview
- Add, edit and delete categories
- View all customer orders, filter by status
- Update order status and payment status

### Interface
- Responsive layout that works on phones
- Loading placeholders, empty states and toast messages
- Keyboard focus styles and labelled form fields

## How the store protects your data

- **Checkout uses a database transaction with row locking.** Two customers cannot buy the last item at the same time, and stock is checked again inside the transaction.
- **Cancelling an order gives the stock back once.** Cancelling the same order twice does not add stock twice.
- **Old orders keep the product name and price.** Deleting or changing a product does not change past orders.
- **Customers only see their own orders.** Admin routes check the user role in the database on every request.
- **Reviews need a delivered order**, and each customer can write one review per product.

## Security

- Passwords hashed with bcrypt
- JWT authentication and role-based authorization (customer or admin)
- All SQL queries are parameterized
- Helmet security headers
- Rate limit on login and register (20 tries per 15 minutes per IP)
- CORS allows only the address set in `CLIENT_URL`
- JSON requests limited to 100 KB
- Image upload accepts only JPG, PNG and WEBP files (checked by file ending and file type), maximum 5 MB

**Known trade-offs:** the login token is stored in `localStorage`, and uploaded images are stored on the server disk. See [Deployment notes](#deployment-notes).

## Tech stack

| Part | Technologies |
|---|---|
| Frontend | React 19, React Router, Axios, CSS Modules, Vite |
| Backend | Node.js, Express, MySQL2, JSON Web Token, bcryptjs, Multer, Helmet, express-rate-limit |
| Database | MySQL 8 or MariaDB 10.5+ |

## Project structure

```text
ecommerce/
├── backend/
│   ├── config/             Database connection
│   ├── controllers/        Request handlers
│   ├── database/
│   │   ├── schema.sql      Creates the database and tables
│   │   └── seed.sql        Demo users, categories and products
│   ├── middleware/         Authentication and image upload
│   ├── models/             SQL queries
│   ├── routes/             API routes
│   ├── uploads/            Uploaded product images
│   ├── .env.example
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/     Navbar, ProductCard, Footer, admin parts...
│   │   ├── context/        Auth, cart and toast state
│   │   ├── pages/          Home, Products, Cart, Checkout, Orders, Admin...
│   │   ├── services/       Axios client and image helper
│   │   ├── App.jsx
│   │   ├── index.css       Colors, fonts and base styles
│   │   └── main.jsx
│   └── .env.example
│
├── LICENSE
└── README.md
```

## Getting started

### Requirements

- Node.js 20.19 or newer (or 22.12 or newer)
- MySQL 8 or MariaDB 10.5 or newer (XAMPP works)

### 1. Clone the project

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ecommerce
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and set your MySQL password and a long random `JWT_SECRET`. You can create a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Database setup

**With the command line:**

```bash
cd backend
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

**With phpMyAdmin (XAMPP):**

1. Open `http://localhost/phpmyadmin`.
2. Click **Import**, choose `backend/database/schema.sql`, and click **Import**.
3. Click **Import** again, choose `backend/database/seed.sql`, and click **Import**.

`schema.sql` creates the `ecommerce_db` database for you. `seed.sql` is optional. It adds the demo accounts, 3 categories and 6 products without photos. To add photos, log in as admin, click **Edit** on a product and upload an image.

### 4. Start the backend

```bash
cd backend
npm run dev
```

The API runs at `http://localhost:5000`.

### 5. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The website runs at `http://localhost:5173`.

The frontend finds the backend at `http://localhost:5000/api` by default. To use another address, copy `frontend/.env.example` to `frontend/.env` and change `VITE_API_URL`.

## Make your own admin account

If you did not load `seed.sql`, register a normal user in the app, then run this in phpMyAdmin or the MySQL shell:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

Log out and log in again.

## Environment variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `5000` |
| `DB_HOST` | MySQL host | none |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USER` | MySQL user | none |
| `DB_PASSWORD` | MySQL password | none |
| `DB_NAME` | Database name | none |
| `DB_SSL` | Set to `true` for hosted databases that need SSL | off |
| `JWT_SECRET` | Secret used to sign login tokens | none (required) |
| `CLIENT_URL` | Address of the frontend, for CORS. Separate several with a comma. | `http://localhost:5173` |
| `NODE_ENV` | Set to `production` when deployed | none |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Address of the backend API | `http://localhost:5000/api` |

Never upload your real `.env` file to GitHub.

## Scripts

| Folder | Command | What it does |
|---|---|---|
| `backend` | `npm run dev` | Start the API with automatic restart |
| `backend` | `npm start` | Start the API |
| `frontend` | `npm run dev` | Start the website |
| `frontend` | `npm run build` | Build the website for production |
| `frontend` | `npm run lint` | Check the code with ESLint |

## API endpoints

Endpoints marked **Login** need a token. Endpoints marked **Admin** need an admin token. Send the token like this:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Log in and get a token |
| GET | `/api/auth/profile` | Login | Get the current user |
| GET | `/api/products` | Public | List products |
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
| GET | `/api/cart` | Login | Get my cart |
| POST | `/api/cart` | Login | Add a product to my cart |
| PUT | `/api/cart/:productId` | Login | Change the quantity |
| DELETE | `/api/cart/:productId` | Login | Remove a product |
| POST | `/api/orders/checkout` | Login | Place an order from my cart |
| GET | `/api/orders` | Login | List my orders |
| GET | `/api/orders/:id` | Login | Get one of my orders |
| GET | `/api/reviews/product/:productId` | Public | List reviews of a product |
| POST | `/api/reviews/product/:productId` | Login | Write a review (delivered orders only) |
| PUT | `/api/reviews/:reviewId` | Login | Edit my review |
| DELETE | `/api/reviews/:reviewId` | Login | Delete my review |
| GET | `/api/admin/orders` | Admin | List all orders |
| GET | `/api/admin/orders/:id` | Admin | Get one order |
| PATCH | `/api/admin/orders/:id/status` | Admin | Change the order status |
| PATCH | `/api/admin/orders/:id/payment` | Admin | Change the payment status |

## Deployment notes

- **Frontend:** build with `npm run build` and set `VITE_API_URL` to your backend address, for example `https://your-api.onrender.com/api`.
- **Backend:** set `NODE_ENV=production`, `CLIENT_URL` (your frontend address), `JWT_SECRET` and the database variables. Use `DB_SSL=true` if your hosted database requires SSL.
- **Uploaded images:** many free hosts delete files on the server disk when the app restarts. For a real store, move image storage to a service such as Cloudinary or Amazon S3.
- **Login token:** the token is kept in `localStorage`. This is common for small projects. For a larger store, consider HttpOnly cookies.

## Future improvements

- Online payment (for example Chapa or Stripe)
- Product pagination
- Wishlist
- Email notifications
- Password reset
- Cloud image storage
- Automated tests

## Author

**Dagim Nega**

Full-Stack Developer | React.js | Node.js | Express.js | MySQL

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.