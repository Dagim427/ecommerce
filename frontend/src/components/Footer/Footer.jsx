import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import styles from "./Footer.module.css";

function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        <div className={styles.about}>
          <h2>MyStore</h2>
          <p>
            Your online store. Find products, add them to your cart, and order
            in a few simple steps.
          </p>
        </div>

        <nav className={styles.links} aria-label="Shop">
          <h3>Shop</h3>

          <Link to="/">Home</Link>
          <Link to="/products">All products</Link>
          <Link to="/cart">My cart</Link>
        </nav>

        <nav className={styles.links} aria-label="Account">
          <h3>Account</h3>

          {isAuthenticated ? (
            <Link to="/orders">My orders</Link>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Create an account</Link>
            </>
          )}
        </nav>
      </div>

      <div className={styles.bottom}>
        <p>© {new Date().getFullYear()} MyStore. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
