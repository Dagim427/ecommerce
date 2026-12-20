import { Link } from "react-router-dom";

import styles from "./NotFound.module.css";

function NotFound() {
  return (
    <main className={styles.page}>
      <p className={styles.code} aria-hidden="true">
        404
      </p>

      <h1>Page not found</h1>

      <p className={styles.text}>
        Sorry, we could not find this page. The address may be wrong, or the
        page was moved.
      </p>

      <div className={styles.buttons}>
        <Link to="/" className={styles.primaryButton}>
          Go to home
        </Link>

        <Link to="/products" className={styles.secondaryButton}>
          Browse products
        </Link>
      </div>
    </main>
  );
}

export default NotFound;
