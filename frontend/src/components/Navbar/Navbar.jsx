import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

import styles from "./Navbar.module.css";

function SearchIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
    </svg>
  );
}

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { count } = useCart();

  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  const navigate = useNavigate();

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    closeMenu();
    await logout();
    navigate("/login");
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const term = query.trim();

    navigate(
      term ? `/products?search=${encodeURIComponent(term)}` : "/products",
    );
    closeMenu();
  };

  const getLinkClass = ({ isActive }) => (isActive ? styles.active : "");

  return (
    <header className={styles.header}>
      <nav className={styles.navbar}>
        <Link to="/" className={styles.logo} onClick={closeMenu}>
          MyStore
        </Link>

        <form className={styles.search} onSubmit={handleSearch} role="search">
          <input
            type="search"
            placeholder="Search products"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search products"
          />
          <button type="submit" aria-label="Search">
            <SearchIcon />
          </button>
        </form>

        <div className={styles.actions}>
          <Link
            to="/cart"
            className={styles.cartLink}
            onClick={closeMenu}
            aria-label={`Cart, ${count} items`}
          >
            <CartIcon />
            {count > 0 && <span className={styles.badge}>{count}</span>}
          </Link>

          <button
            type="button"
            className={styles.menuButton}
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        <div className={`${styles.navLinks} ${menuOpen ? styles.open : ""}`}>
          <NavLink to="/" className={getLinkClass} onClick={closeMenu}>
            Home
          </NavLink>

          <NavLink to="/products" className={getLinkClass} onClick={closeMenu}>
            Products
          </NavLink>

          {isAuthenticated && (
            <NavLink to="/orders" className={getLinkClass} onClick={closeMenu}>
              My Orders
            </NavLink>
          )}

          {user?.role === "admin" && (
            <NavLink to="/admin" className={getLinkClass} onClick={closeMenu}>
              Admin
            </NavLink>
          )}

          {isAuthenticated ? (
            <div className={styles.account}>
              <span>Hello, {user?.name || "Customer"}</span>

              <button type="button" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <div className={styles.authLinks}>
              <Link to="/login" onClick={closeMenu}>
                Login
              </Link>

              <Link
                to="/register"
                className={styles.registerButton}
                onClick={closeMenu}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
