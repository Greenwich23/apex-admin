// components/admin/NotificationBell.jsx
import { useState, useEffect, useRef } from "react";
import { FaBell, FaCheck, FaTrash, FaTimes } from "react-icons/fa";
import { useNotifications } from "../hooks/useNotification.js";
import styles from "./notificationBell.module.css";
import { useNavigate } from "react-router-dom";

const formatDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const dropdownRef = useRef(null);

  const {
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearRead,
  } = useNotifications();

  // Load notifications and unread count
  useEffect(() => {
    console.log("🔔 [NotificationBell] Component mounted");
    // eslint-disable-next-line react-hooks/immutability
    loadNotifications();
    // eslint-disable-next-line react-hooks/immutability
    loadUnreadCount();

    // Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      console.log("🔔 [NotificationBell] Polling for new notifications...");
      loadUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("🔔 [NotificationBell] Loading notifications...");

      const result = await fetchNotifications({ limit: 20 });
      console.log("🔔 [NotificationBell] Notifications result:", result);

      if (result.success) {
        setNotifications(result.data.notifications || []);
        console.log(
          `✅ [NotificationBell] Loaded ${result.data.notifications?.length || 0} notifications`,
        );
      } else {
        console.error(
          "❌ [NotificationBell] Failed to load notifications:",
          result.message,
        );
        setError(result.message || "Failed to load notifications");
      }
    } catch (err) {
      console.error("❌ [NotificationBell] Error loading notifications:", err);
      setError("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  const loadUnreadCount = async () => {
    try {
      console.log("🔔 [NotificationBell] Loading unread count...");
      const result = await fetchUnreadCount();
      console.log("🔔 [NotificationBell] Unread count result:", result);

      if (result.success) {
        setUnreadCount(result.data.count || 0);
      }
    } catch (err) {
      console.error("❌ [NotificationBell] Error loading unread count:", err);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      console.log("🔔 [NotificationBell] Marking notification as read:", id);
      const result = await markAsRead(id);
      if (result.success) {
        setNotifications((prev) =>
          prev.map((n) =>
            n._id === id ? { ...n, isRead: true, readAt: new Date() } : n,
          ),
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
        console.log("✅ [NotificationBell] Marked as read successfully");
      }
    } catch (err) {
      console.error("❌ [NotificationBell] Error marking as read:", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      console.log("🔔 [NotificationBell] Marking all as read...");
      const result = await markAllAsRead();
      if (result.success) {
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, isRead: true, readAt: new Date() })),
        );
        setUnreadCount(0);
        console.log("✅ [NotificationBell] Marked all as read successfully");
      }
    } catch (err) {
      console.error("❌ [NotificationBell] Error marking all as read:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      console.log("🔔 [NotificationBell] Deleting notification:", id);
      const result = await deleteNotification(id);
      if (result.success) {
        setNotifications((prev) => prev.filter((n) => n._id !== id));
        console.log("✅ [NotificationBell] Deleted successfully");
      }
    } catch (err) {
      console.error("❌ [NotificationBell] Error deleting notification:", err);
    }
  };

  const handleClearRead = async () => {
    try {
      console.log("🔔 [NotificationBell] Clearing read notifications...");
      const result = await clearRead();
      if (result.success) {
        setNotifications((prev) => prev.filter((n) => !n.isRead));
        console.log(
          "✅ [NotificationBell] Cleared read notifications successfully",
        );
      }
    } catch (err) {
      console.error(
        "❌ [NotificationBell] Error clearing read notifications:",
        err,
      );
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getNotificationIcon = (type) => {
    const icons = {
      order_placed: "🛒",
      order_confirmed: "✅",
      order_shipped: "🚚",
      order_delivered: "📦",
      order_cancelled: "❌",
      payment_success: "💰",
      payment_failed: "⚠️",
      inventory_low: "📊",
      promotion: "🎉",
      system: "🔔",
      customer: "👤",
      return: "↩️",
      support: "🎫",
      refund: "↩️",
    };
    return icons[type] || "🔔";
  };

  const getNotificationColor = (type) => {
    const colors = {
      order_placed: "#3B82F6",
      order_confirmed: "#10B981",
      order_shipped: "#06B6D4",
      order_delivered: "#10B981",
      order_cancelled: "#EF4444",
      payment_success: "#10B981",
      payment_failed: "#EF4444",
      inventory_low: "#F59E0B",
      promotion: "#8B5CF6",
      system: "#6B7280",
    };
    return colors[type] || "#6B7280";
  };

  const navigate = useNavigate();

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button
        className={styles.bellButton}
        onClick={() => {
          console.log("🔔 [NotificationBell] Bell clicked");
          setIsOpen(!isOpen);
          if (!isOpen) {
            // Refresh when opening
            loadNotifications();
            loadUnreadCount();
          }
        }}
        aria-label="Notifications"
      >
        <FaBell className={styles.bellIcon} />
        {unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.header}>
            <h3>Notifications</h3>
            <div className={styles.headerActions}>
              {unreadCount > 0 && (
                <button
                  className={styles.headerActionBtn}
                  onClick={handleMarkAllRead}
                >
                  <FaCheck size={12} /> Mark all read
                </button>
              )}
              <button
                className={styles.headerActionBtn}
                onClick={handleClearRead}
              >
                <FaTrash size={12} /> Clear read
              </button>
            </div>
          </div>

          <div className={styles.notificationList}>
            {loading ? (
              <div className={styles.loading}>Loading...</div>
            ) : error ? (
              <div className={styles.error}>
                <p>⚠️ {error}</p>
                <button onClick={loadNotifications} className={styles.retryBtn}>
                  Retry
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className={styles.empty}>
                <span className={styles.emptyIcon}>🔔</span>
                <p>No notifications</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`${styles.notificationItem} ${
                    !notification.isRead ? styles.unread : ""
                  }`}
                >
                  <div
                    className={styles.notificationIcon}
                    style={{
                      backgroundColor: getNotificationColor(notification.type),
                    }}
                  >
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className={styles.notificationContent}>
                    <div className={styles.notificationHeader}>
                      <span className={styles.notificationTitle}>
                        {notification.title}
                      </span>
                      {!notification.isRead && (
                        <span className={styles.unreadDot}></span>
                      )}
                    </div>
                    <p className={styles.notificationMessage}>
                      {notification.message}
                    </p>
                    <span className={styles.notificationTime}>
                      {formatDate(notification.createdAt)}
                    </span>
                  </div>
                  <div className={styles.notificationActions}>
                    {!notification.isRead && (
                      <button
                        className={styles.actionBtn}
                        onClick={() => handleMarkAsRead(notification._id)}
                        title="Mark as read"
                      >
                        <FaCheck size={12} />
                      </button>
                    )}
                    <button
                      className={`${styles.actionBtn} ${styles.deleteBtn}`}
                      onClick={() => handleDelete(notification._id)}
                      title="Delete"
                    >
                      <FaTimes size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className={styles.footer}>
              <button
                className={styles.viewAllBtn}
                onClick={() => {
                  setIsOpen(false);
                  // Navigate to notifications page if you have one
                  navigate("/notifications");
                  console.log("🔔 [NotificationBell] View all clicked");
                }}
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
