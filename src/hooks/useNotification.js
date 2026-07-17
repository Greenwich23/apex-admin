// hooks/useNotification.js
import { useCallback } from "react";
import api from "../api/client";
import { toast } from "react-toastify";

export const useNotifications = () => {
  const fetchNotifications = useCallback(async (filters = {}) => {
    try {
      console.log("🔔 [fetchNotifications] Filters:", filters);

      const params = new URLSearchParams();

      // Only add filters that have values
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, value);
        }
      });

      const url = `/admin/notifications?${params.toString()}`;
      console.log("🔔 [fetchNotifications] URL:", url);

      const response = await api.get(url);
      console.log("🔔 [fetchNotifications] Response:", response.data);

      return { success: true, data: response.data.data };
    } catch (error) {
      console.error("❌ [fetchNotifications] Error:", error);
      console.error("❌ [fetchNotifications] Response:", error.response?.data);
      return {
        success: false,
        message:
          error.response?.data?.message || "Failed to fetch notifications",
      };
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      console.log("🔔 [fetchUnreadCount] Fetching...");
      const response = await api.get("/admin/notifications/unread-count");
      console.log("🔔 [fetchUnreadCount] Response:", response.data);
      return { success: true, data: response.data.data };
    } catch (error) {
      console.error("❌ [fetchUnreadCount] Error:", error);
      return {
        success: false,
        message:
          error.response?.data?.message || "Failed to fetch unread count",
      };
    }
  }, []);

  const markAsRead = useCallback(async (id) => {
    try {
      console.log("🔔 [markAsRead] ID:", id);
      const response = await api.put(`/admin/notifications/${id}/read`);
      toast.success("Notification marked as read");
      return { success: true, data: response.data.data };
    } catch (error) {
      console.error("❌ [markAsRead] Error:", error);
      toast.error(error.response?.data?.message || "Failed to mark as read");
      return {
        success: false,
        message: error.response?.data?.message || "Failed to mark as read",
      };
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      console.log("🔔 [markAllAsRead] Marking all...");
      const response = await api.put("/admin/notifications/mark-all-read");
      toast.success("All notifications marked as read");
      return { success: true, data: response.data.data };
    } catch (error) {
      console.error("❌ [markAllAsRead] Error:", error);
      toast.error(
        error.response?.data?.message || "Failed to mark all as read",
      );
      return {
        success: false,
        message: error.response?.data?.message || "Failed to mark all as read",
      };
    }
  }, []);

  const deleteNotification = useCallback(async (id) => {
    try {
      console.log("🔔 [deleteNotification] ID:", id);
      const response = await api.delete(`/admin/notifications/${id}`);
      toast.success("Notification deleted");
      return { success: true, data: response.data.data };
    } catch (error) {
      console.error("❌ [deleteNotification] Error:", error);
      toast.error(
        error.response?.data?.message || "Failed to delete notification",
      );
      return {
        success: false,
        message:
          error.response?.data?.message || "Failed to delete notification",
      };
    }
  }, []);

  const clearRead = useCallback(async () => {
    try {
      console.log("🔔 [clearRead] Clearing read...");
      const response = await api.delete("/admin/notifications/clear-read");
      toast.success("Read notifications cleared");
      return { success: true, data: response.data.data };
    } catch (error) {
      console.error("❌ [clearRead] Error:", error);
      toast.error(
        error.response?.data?.message || "Failed to clear read notifications",
      );
      return {
        success: false,
        message:
          error.response?.data?.message || "Failed to clear read notifications",
      };
    }
  }, []);

  return {
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearRead,
  };
};
