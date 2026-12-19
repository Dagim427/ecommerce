import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import styles from "./Navbar.module.css";

function Navbar() {
  const navigate = useNavigate();

  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className={styles.navbar}>
      <Link to="/" className={styles.logo}>
        MyStore
      </Link>

      <div className={styles.links}>
        <Link to="/">Home</Link>

        <Link to="/products">Products</Link>

        {isAuthenticated && <Link to="/cart">Cart</Link>}

        {isAuthenticated ? (
          <>
            <span className={styles.username}>Hello, {user.name}</span>

            <button onClick={handleLogout} className={styles.logoutButton}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>

            <Link to="/register">Register</Link>
          </>
        )}
        {user?.role === "admin" && <Link to="/admin">Admin Dashboard</Link>}
      </div>
    </nav>
  );
}

export default Navbar;
