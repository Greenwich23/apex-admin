import { useNavigate, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import styles from "./Topbar.module.css";
import NotificationBell from "../NotificationBell";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/orders": "Orders",
  "/products": "Products",
  "/categories": "Categories",
  "/brands": "Brands",
  "/sports": "Sports",
  "/fitness-goals": "Fitness Goals",
  "/coupons": "Coupons",
  "/customers": "Customers",
  "/returns": "Returns",
  "/support": "Support",
};

function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const title = PAGE_TITLES[location.pathname] || "";

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuButton}
          onClick={onMenuClick}
          aria-label="Toggle menu"
        >
          <Menu size={22} />
        </button>
        <h1 className={styles.title}>{title}</h1>
      </div>

      <div className={styles.right}>
        <span className={styles.userName}>{user?.name}</span>
        <NotificationBell />
        <button
          type="button"
          className={styles.logoutButton}
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Topbar;
