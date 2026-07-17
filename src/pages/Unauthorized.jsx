import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "./Unauthorized.module.css";

function Unauthorized() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleBackToLogin() {
    logout();
    navigate("/login");
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Access Denied</h1>
        <p className={styles.message}>
          You don't have admin access to this dashboard.
        </p>
        <button className={styles.button} onClick={handleBackToLogin}>
          Back to Login
        </button>
      </div>
    </div>
  );
}

export default Unauthorized;
