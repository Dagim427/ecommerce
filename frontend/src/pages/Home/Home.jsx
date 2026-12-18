import { Link } from "react-router-dom";
import styles from "./Home.module.css";

function Home() {
  return (
    <main className={styles.home}>
      <h1>Welcome to MyStore</h1>

      <p>Discover quality products at great prices.</p>

      <Link to="/products" className={styles.shopButton}>
        Shop Now
      </Link>
    </main>
  );
}

export default Home;
