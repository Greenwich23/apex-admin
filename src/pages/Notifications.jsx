// pages/admin/Notifications.jsx
import { useState, useEffect } from "react";
import {
  FaBell,
  FaCheck,
  FaTrash,
  FaTimes,
  // eslint-disable-next-line no-unused-vars
  FaFilter,
  FaSearch,
  // eslint-disable-next-line no-unused-vars
  FaEyeSlash,
} from "react-icons/fa";
import { useNotifications } from "../hooks/useNotification";
import { formatDate } from ".././utils/formatDate";
import styles from "./Notifications.module.css";

const NotificationPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    type: "",
    priority: "",
    isRead: "",
    search: "",
    page: 1,
    limit: 20,
  });
  const [totalCount, setTotalCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  const {
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearRead,
  } = useNotifications();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    loadNotifications();
    // eslint-disable-next-line react-hooks/immutability
    loadUnreadCount();
  }, [filters]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        ...filters,
        page: filters.page,
        limit: filters.limit,
      };

      const result = await fetchNotifications(params);
      if (result.success) {
        setNotifications(result.data.notifications || []);
        setTotalCount(result.data.pagination?.total || 0);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError("Failed to load notifications");
      console.error("Error loading notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadUnreadCount = async () => {
    const result = await fetchUnreadCount();
    if (result.success) {
      setUnreadCount(result.data.count || 0);
    }
  };

  const handleMarkAsRead = async (id) => {
    const result = await markAsRead(id);
    if (result.success) {
      setNotifications((prev) =>
        prev.map((n) =>
          n._id === id ? { ...n, isRead: true, readAt: new Date() } : n,
        ),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  };

  const handleMarkAllRead = async () => {
    const result = await markAllAsRead();
    if (result.success) {
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, isRead: true, readAt: new Date() })),
      );
      setUnreadCount(0);
      loadNotifications();
    }
  };

  const handleDelete = async (id) => {
    const result = await deleteNotification(id);
    if (result.success) {
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      setTotalCount((prev) => prev - 1);
    }
  };

  const handleClearRead = async () => {
    const result = await clearRead();
    if (result.success) {
      setNotifications((prev) => prev.filter((n) => !n.isRead));
      loadUnreadCount();
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
  };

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

  const getTypeLabel = (type) => {
    const labels = {
      order_placed: "New Order",
      order_confirmed: "Confirmed",
      order_shipped: "Shipped",
      order_delivered: "Delivered",
      order_cancelled: "Cancelled",
      payment_success: "Payment",
      payment_failed: "Payment Failed",
      inventory_low: "Low Stock",
      promotion: "Promotion",
      system: "System",
    };
    return labels[type] || type;
  };

  const totalPages = Math.ceil(totalCount / filters.limit);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>
            <FaBell className={styles.titleIcon} />
            Notifications
          </h1>
          {unreadCount > 0 && (
            <span className={styles.unreadBadge}>{unreadCount} unread</span>
          )}
        </div>
        <div className={styles.headerActions}>
          {unreadCount > 0 && (
            <button className={styles.actionBtn} onClick={handleMarkAllRead}>
              <FaCheck /> Mark All Read
            </button>
          )}
          <button className={styles.actionBtn} onClick={handleClearRead}>
            <FaTrash /> Clear Read
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filtersBar}>
        <div className={styles.searchBox}>
          <FaSearch className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search notifications..."
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            className={styles.searchInput}
          />
        </div>

        {/* <div className={styles.filterGroup}>
          <select
            value={filters.type}
            onChange={(e) => handleFilterChange("type", e.target.value)}
            className={styles.filterSelect}
          >
            <option value="">All Types</option>
            <option value="order_placed">New Orders</option>
            <option value="order_confirmed">Confirmed</option>
            <option value="order_shipped">Shipped</option>
            <option value="order_delivered">Delivered</option>
            <option value="order_cancelled">Cancelled</option>
            <option value="payment_success">Payments</option>
            <option value="payment_failed">Payment Failed</option>
            <option value="inventory_low">Low Stock</option>
            <option value="system">System</option>
            <option value="promotion">Promotions</option>
          </select>

          <select
            value={filters.priority}
            onChange={(e) => handleFilterChange("priority", e.target.value)}
            className={styles.filterSelect}
          >
            <option value="">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={filters.isRead}
            onChange={(e) => handleFilterChange("isRead", e.target.value)}
            className={styles.filterSelect}
          >
            <option value="">All Status</option>
            <option value="false">Unread</option>
            <option value="true">Read</option>
          </select>
        </div> */}
      </div>

      {/* Results count */}
      <div className={styles.resultsInfo}>
        <span>
          Showing {notifications.length} of {totalCount} notifications
        </span>
      </div>

      {/* Notification List */}
      <div className={styles.notificationList}>
        {loading ? (
          <div className={styles.loading}>Loading notifications...</div>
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
            <h3>No notifications</h3>
            <p>When you receive notifications, they'll appear here</p>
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
                  <div className={styles.notificationTitleRow}>
                    <span className={styles.notificationTitle}>
                      {notification.title}
                    </span>
                    {!notification.isRead && (
                      <span className={styles.unreadDot}></span>
                    )}
                    <span
                      className={`${styles.priorityBadge} ${
                        styles[notification.priority]
                      }`}
                    >
                      {notification.priority}
                    </span>
                    <span className={styles.typeBadge}>
                      {getTypeLabel(notification.type)}
                    </span>
                  </div>
                  <span className={styles.notificationTime}>
                    {formatDate(notification.createdAt)}
                  </span>
                </div>

                <p className={styles.notificationMessage}>
                  {notification.message}
                </p>

                {notification.actionUrl && (
                  <a
                    href={notification.actionUrl}
                    className={styles.actionLink}
                    onClick={(e) => {
                      e.preventDefault();
                      // Navigate to the action URL
                      window.location.href = notification.actionUrl;
                    }}
                  >
                    View Details →
                  </a>
                )}
              </div>

              <div className={styles.notificationActions}>
                {!notification.isRead && (
                  <button
                    className={styles.actionBtn}
                    onClick={() => handleMarkAsRead(notification._id)}
                    title="Mark as read"
                  >
                    <FaCheck size={14} />
                  </button>
                )}
                <button
                  className={`${styles.actionBtn} ${styles.deleteBtn}`}
                  onClick={() => handleDelete(notification._id)}
                  title="Delete"
                >
                  <FaTimes size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            className={styles.pageBtn}
            onClick={() => handlePageChange(filters.page - 1)}
            disabled={filters.page <= 1}
          >
            Previous
          </button>

          <div className={styles.pageInfo}>
            Page {filters.page} of {totalPages}
          </div>

          <button
            className={styles.pageBtn}
            onClick={() => handlePageChange(filters.page + 1)}
            disabled={filters.page >= totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationPage;
