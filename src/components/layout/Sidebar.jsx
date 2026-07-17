import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Layers,
  Tag,
  Dumbbell,
  Target,
  Ticket,
  Users,
  RotateCcw,
  LifeBuoy,
  TruckIcon,
  MailIcon,
  StarIcon,
  CheckCircle,
} from "lucide-react";
import styles from "./Sidebar.module.css";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Orders", to: "/orders", icon: ShoppingCart },
  { label: "Products", to: "/products", icon: Package },
  { label: "Categories", to: "/categories", icon: Layers },
  { label: "Brands", to: "/brands", icon: Tag },
  { label: "Sports", to: "/sports", icon: Dumbbell },
  { label: "Fitness Goals", to: "/fitness-goals", icon: Target },
  { label: "Coupons", to: "/coupons", icon: Ticket },
  { label: "Customers", to: "/customers", icon: Users },
  { label: "Returns", to: "/returns", icon: RotateCcw },
  { label: "Support", to: "/support", icon: LifeBuoy },
  { label: "Reviews", to: "/reviews", icon: StarIcon },
  { label: "Delivery", to: "/delivery", icon: TruckIcon },
  { label: "Pending Verification", to: "/delivery/pending", icon: TruckIcon },
  {
    label: "Pending Pickup Verification",
    to: "/pending-verification",
    icon: CheckCircle,
  },
  { label: "Notifications", to: "/notifications", icon: MailIcon },
];

function Sidebar({ onNavigate }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.wordmark}>
        <span className={styles.wordmarkOrange}>Apex</span> Admin
      </div>

      <nav className={styles.nav}>
        {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              isActive
                ? `${styles.navLink} ${styles.navLinkActive}`
                : styles.navLink
            }
          >
            <Icon size={18} className={styles.navIcon} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
