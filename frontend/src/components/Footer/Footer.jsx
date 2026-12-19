import { Link } from "react-router-dom";
import styles from "./Footer.module.css";

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        <div className={styles.about}>
          <h2>MyStore</h2>
          <p>
            Your online shopping destination. Discover products and enjoy a
            simple shopping experience.
          </p>
        </div>

        <div className={styles.links}>
          <h3>Quick Links</h3>

          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <div className={styles.contact}>
          <h3>Customer Support</h3>
          <p>Questions about your order?</p>
          <Link to="/orders">View My Orders</Link>
        </div>
      </div>

      <div className={styles.bottom}>
        <p>© {new Date().getFullYear()} MyStore. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
