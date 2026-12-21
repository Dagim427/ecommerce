# Full-Stack E-Commerce Store

An online store built with React, Node.js, Express and MySQL. Customers shop, check out and track their orders. Store owners manage products, categories and orders from an admin dashboard.

**[View the live demo](https://ecommerce-peach-five-10.vercel.app)**

> The demo runs on a free server that sleeps when idle. The first visit can take about a minute, and the site shows a message while you wait.

## Demo accounts

| Role     | Email                | Password    |
| -------- | -------------------- | ----------- |
| Admin    | `admin@gmail.com`    | `Demo12345` |
| Customer | `customer@gmail.com` | `Demo12345` |

## Screenshots

<details>
<summary>Home &amp; Product page</summary>

| Home                                                       | Product page                                                          |
| ---------------------------------------------------------- | --------------------------------------------------------------------- |
| <img src="./screenshots/home.png" alt="Home" width="100%"> | <img src="./screenshots/product.png" alt="Product page" width="100%"> |

</details>

<details>
<summary>Cart &amp; Checkout</summary>

| Cart                                                       | Checkout                                                           |
| ---------------------------------------------------------- | ------------------------------------------------------------------ |
| <img src="./screenshots/cart.png" alt="Cart" width="100%"> | <img src="./screenshots/checkout.png" alt="Checkout" width="100%"> |

</details>

<details>
<summary>Admin dashboard &amp; Orders</summary>

| Admin dashboard                                                        | Orders                                                        |
| ---------------------------------------------------------------------- | ------------------------------------------------------------- |
| <img src="./screenshots/admin.png" alt="Admin dashboard" width="100%"> | <img src="./screenshots/order.png" alt="Orders" width="100%"> |

</details>

<details>
<summary>Admin order &amp; Category</summary>

| Admin order                                                              | Category                                                           |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| <img src="./screenshots/admin_order.png" alt="Admin order" width="100%"> | <img src="./screenshots/category.png" alt="Category" width="100%"> |

</details>

## What it does

**For customers**

- Create an account and log in
- Search, filter and sort products
- Add items to a cart and check out with cash on delivery
- Track orders and cancel them while they are pending
- Review products after delivery

**For store owners**

- Add, edit and delete products and categories
- Upload product images
- View orders and update order and payment status

The layout works on both phones and desktops.

## Built to be reliable

- **No overselling:** checkout uses database transactions and row locking.
- **Accurate history:** each order keeps the product names and prices from the time of purchase.
- **Secure login:** hashed passwords, `httpOnly` cookies and CSRF protection.
- **Protected API:** input validation, parameterized SQL, rate limiting and role-based access.
- **Tested:** unit tests, lint and build run on every push with GitHub Actions.

## Tech stack

| Layer    | Technology                                    |
| -------- | --------------------------------------------- |
| Frontend | React, React Router, Axios, CSS Modules, Vite |
| Backend  | Node.js, Express, Zod, JWT, Multer            |
| Database | MySQL                                         |
| Hosting  | Vercel, Render, Cloudinary                    |

## Run it locally

You need Node.js 22.12 or newer and MySQL 8 (or MariaDB 10.5+).

**1. Create the database** (from the project folder). The second file adds optional demo data.

```bash
mysql -u root -p < backend/database/schema.sql
mysql -u root -p < backend/database/seed.sql
```

**2. Start the backend**

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Before the last command, set your database password and `JWT_SECRET` in `.env`.

**3. Start the frontend** in a second terminal

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

**4. Create an admin.** Register on the site, then run:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

## Settings

| Variable                                                  | Purpose                                                        |
| --------------------------------------------------------- | -------------------------------------------------------------- |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Database connection                                            |
| `DB_SSL`, `DB_SSL_CA`                                     | SSL for hosted databases                                       |
| `JWT_SECRET`                                              | Signs login tokens (32+ characters in production)              |
| `CLIENT_URL`                                              | Website address allowed to call the API                        |
| `COOKIE_SAMESITE`                                         | Use `lax` when the website forwards `/api` to the backend      |
| `CLOUDINARY_URL`                                          | Cloud image storage (local disk if empty)                      |
| `NODE_ENV`                                                | `production` when deployed                                     |
| `VITE_API_URL`                                            | Frontend setting: API address (`/api` in production on Vercel) |

## Deployment

- **Backend (Render):** root directory `backend`, build `npm ci`, start `npm start`, health check `/health`.
- **Frontend (Vercel):** root directory `frontend`, `VITE_API_URL=/api`. Change the backend address in `frontend/vercel.json` to your own.

## API overview

| Path                | Purpose                            |
| ------------------- | ---------------------------------- |
| `/api/auth`         | Register, log in, log out, profile |
| `/api/products`     | Browse and manage products         |
| `/api/categories`   | Browse and manage categories       |
| `/api/cart`         | Shopping cart                      |
| `/api/orders`       | Checkout and order history         |
| `/api/reviews`      | Product reviews                    |
| `/api/admin/orders` | Order management                   |

Requests that change data must send `X-Requested-With: XMLHttpRequest`. Protected routes use the login cookie.

## Possible next steps

Online payments, password reset, email notifications and a wishlist.

## Author

**Dagim Nega**

Full-Stack Developer | React.js | Node.js | Express.js | MySQL

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
