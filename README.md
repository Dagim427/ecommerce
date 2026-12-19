# 🛒 Full-Stack E-Commerce Website

A full-stack e-commerce application built with **React.js, Node.js, Express.js, and MySQL**. This project includes user authentication, product management, shopping cart, checkout, order management, product reviews, and an admin dashboard.

## 🚀 Features

### Customer Features
- User registration and login
- Secure password hashing with bcrypt
- JWT authentication
- Browse and search products
- Filter products by category
- Sort products by price
- View product details
- Add products to shopping cart
- Update and remove cart items
- Checkout with Cash on Delivery
- View order history
- Submit product reviews after a delivered order

### Admin Features
- Admin dashboard
- Add, update, and delete products
- Manage product categories
- View customer orders
- Update order status
- Update payment status

### Security Features
- Password hashing with bcrypt
- JWT-based authentication
- Protected routes
- Admin authorization
- Helmet security headers
- Authentication rate limiting
- CORS configuration
- Parameterized MySQL queries
- Request-size limits

## 🛠️ Technologies Used

### Frontend
- React.js
- React Router DOM
- Axios
- CSS Modules
- Vite

### Backend
- Node.js
- Express.js
- MySQL
- MySQL2
- JSON Web Token (JWT)
- bcryptjs
- Helmet
- Express Rate Limit
- dotenv
- ES Modules

### Database
- MySQL
- phpMyAdmin

## 📁 Project Structure

```text
ecommerce/
│
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── AdminCategories/
│   │   │   ├── AdminOrders/
│   │   │   ├── FeaturedProducts/
│   │   │   ├── Footer/
│   │   │   ├── Navbar/
│   │   │   ├── ProductCard/
│   │   │   ├── ProductReviews/
│   │   │   └── ProtectedRoute/
│   │   │
│   │   ├── pages/
│   │   │   ├── Admin/
│   │   │   ├── Cart/
│   │   │   ├── Checkout/
│   │   │   ├── Home/
│   │   │   ├── Login/
│   │   │   ├── Orders/
│   │   │   ├── ProductDetails/
│   │   │   ├── Products/
│   │   │   └── Register/
│   │   │
│   │   ├── context/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.module.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd ecommerce
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=ecommerce_db
JWT_SECRET=your_long_random_secret
```

Generate a secure JWT secret:

```bash
openssl rand -hex 32
```

### 3. Database Setup

1. Start XAMPP.
2. Start Apache and MySQL.
3. Open phpMyAdmin at `http://localhost/phpmyadmin`.
4. Create a database named `ecommerce_db`.
5. Set its character set to `utf8mb4`.
6. Create the required database tables: `users`, `categories`, `products`, `cart_items`, `orders`, `order_items`, and `reviews`.

### 4. Start Backend

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 5. Frontend Setup

Open another terminal:

```bash
cd ~/ecommerce/frontend
npm install
npm install axios react-router-dom
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get user profile |
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get product details |
| POST | `/api/products` | Create product (Admin) |
| PUT | `/api/products/:id` | Update product (Admin) |
| DELETE | `/api/products/:id` | Delete product (Admin) |
| GET | `/api/categories` | Get categories |
| POST | `/api/categories` | Create category (Admin) |
| GET | `/api/cart` | Get shopping cart |
| POST | `/api/cart` | Add item to cart |
| PUT | `/api/cart/:productId` | Update cart item |
| DELETE | `/api/cart/:productId` | Remove cart item |
| POST | `/api/orders/checkout` | Place an order |
| GET | `/api/orders` | Get customer orders |
| GET | `/api/reviews/product/:productId` | Get product reviews |
| GET | `/api/admin/orders` | Get all orders (Admin) |

Protected endpoints require a JWT token in the Authorization header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## 👨‍💻 Admin Account Setup

1. Register a normal user through the application.
2. Open phpMyAdmin.
3. Select `ecommerce_db`.
4. Open the SQL tab.
5. Run:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

6. Log out and log in again.

The admin dashboard will now be available to that account.

## 🔐 Environment Variables

| Variable | Description |
|---|---|
| PORT | Backend server port |
| DB_HOST | MySQL host |
| DB_USER | MySQL username |
| DB_PASSWORD | MySQL password |
| DB_NAME | Database name |
| JWT_SECRET | Secret used to sign JWT tokens |

**Important:** Never commit your `.env` file or expose your JWT secret.

## 📌 Future Improvements

- Online payment integration
- Product image upload
- Wishlist functionality
- Product pagination
- Email notifications
- Password reset
- Automated testing
- Deployment to a production server

## 👨‍💻 Author

Dagim Nega

Full-Stack Developer | React.js | Node.js | Express.js | MySQL

## 📄 License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for details.