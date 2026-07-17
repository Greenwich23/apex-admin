import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import styles from "./AdminLayout.module.css";
// import NotificationBell from "../NotificationBell";

function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className={styles.layout}>
      <div className={styles.sidebarDesktop}>
        <Sidebar />
      </div>

      {drawerOpen && (
        <div className={styles.overlay} onClick={() => setDrawerOpen(false)} />
      )}

      {/* <NotificationBell /> */}

      <div
        className={
          drawerOpen ? `${styles.drawer} ${styles.drawerOpen}` : styles.drawer
        }
      >
        <Sidebar onNavigate={() => setDrawerOpen(false)} />
      </div>

      <div className={styles.main}>
        <Topbar onMenuClick={() => setDrawerOpen((open) => !open)} />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
