import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  getOrders,
  getOrderStats,
  getOrder,
  updateOrderStatus,
  assignTracking,
} from "../api/order.api";
import { queryKeys } from "../lib/queryKeys";
import { getErrorMessage } from "../utils/getErrorMessage";
import apiClient from "../api/client";

const ORDER_STATS_KEY = ["orders", "stats"];

export const useOrders = (filters = {}) => {
  return useQuery({
    queryKey: ["orders", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, value);
        }
      });
      console.log("🔍 Fetching orders with filters:", filters);
      console.log("🔍 URL params:", params.toString());
      const response = await apiClient.get(`/admin/orders?${params}`);
      return response.data;
    },
    keepPreviousData: true,
  });
};

export function useOrderStats() {
  return useQuery({
    queryKey: ORDER_STATS_KEY,
    queryFn: getOrderStats,
  });
}

export function useOrder(id) {
  return useQuery({
    queryKey: queryKeys.order(id),
    queryFn: () => getOrder(id),
    enabled: !!id,
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, orderStatus }) => updateOrderStatus(id, orderStatus),
    onSuccess: (_data, variables) => {
      toast.success("Order status updated");
      queryClient.invalidateQueries({
        queryKey: queryKeys.order(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ORDER_STATS_KEY });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useAssignTracking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => assignTracking(id, payload),
    onSuccess: (_data, variables) => {
      toast.success("Tracking assigned");
      queryClient.invalidateQueries({
        queryKey: queryKeys.order(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

// hooks/useOrders.js - Add this mutation

// Assign delivery agent to order
export const useAssignDeliveryAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, agentId }) => {
      const response = await apiClient.post("/admin/delivery/assign", {
        orderId,
        agentId,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["orders"]);
      queryClient.invalidateQueries(["order"]);
      toast.success("Delivery agent assigned successfully!");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message || "Failed to assign delivery agent";
      toast.error(message);
      throw error;
    },
  });
};

// hooks/useOrders.js - Add this mutation

// Unassign delivery agent from order
export const useUnassignDeliveryAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orderId) => {
      const response = await apiClient.post(
        `/admin/delivery/unassign/${orderId}`,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["orders"]);
      queryClient.invalidateQueries(["order"]);
      toast.success("Delivery agent unassigned successfully!");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message || "Failed to unassign delivery agent";
      toast.error(message);
      throw error;
    },
  });
};
