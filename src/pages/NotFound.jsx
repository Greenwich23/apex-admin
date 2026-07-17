import { Link } from "react-router-dom";
import styles from "./NotFound.module.css";

function NotFound() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>404 — Page not found</h1>
        <Link to="/dashboard" className={styles.link}>
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
