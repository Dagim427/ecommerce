import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import styles from "./Navbar.module.css";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login");
  };

  const getLinkClass = ({ isActive }) => (isActive ? styles.active : "");

  return (
    <header className={styles.header}>
      <nav className={styles.navbar}>
        <Link to="/" className={styles.logo} onClick={closeMenu}>
          MyStore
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

        <div className={`${styles.navLinks} ${menuOpen ? styles.open : ""}`}>
          <NavLink to="/" className={getLinkClass} onClick={closeMenu}>
            Home
          </NavLink>

          <NavLink to="/products" className={getLinkClass} onClick={closeMenu}>
            Products
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/cart" className={getLinkClass} onClick={closeMenu}>
                Cart
              </NavLink>

              <NavLink
                to="/orders"
                className={getLinkClass}
                onClick={closeMenu}
              >
                My Orders
              </NavLink>
            </>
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
