// hooks/useReturns.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/client";
import { toast } from "react-toastify";

// ─── GET ALL RETURN REQUESTS ──────────────────────────────────────────────────

export const useReturns = (filters = {}) => {
  return useQuery({
    queryKey: ["returnRequests", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const response = await api.get(`/admin/returns?${params}`);

      // ✅ Log to verify order items are populated
      console.log("📦 [useReturns] Response:", response.data);

      return response.data;
    },
    keepPreviousData: true,
  });
};

// ─── GET SINGLE RETURN REQUEST ──────────────────────────────────────────────

export const useReturnRequest = (id) => {
  return useQuery({
    queryKey: ["returnRequest", id],
    queryFn: async () => {
      const response = await api.get(`/admin/returns/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

// ─── RESOLVE RETURN (UPDATE STATUS) ─────────────────────────────────────────

export const useResolveReturn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => api.put(`/admin/returns/${id}/resolve`, body),
    onSuccess: () => {
      toast.success("Return resolved successfully");
      queryClient.invalidateQueries({ queryKey: ["returnRequests"] });
      queryClient.invalidateQueries({ queryKey: ["returnRequest"] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to resolve return");
    },
  });
};

// ─── UPDATE RETURN STATUS ───────────────────────────────────────────────────

export const useUpdateReturnStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => api.put(`/admin/returns/${id}/status`, body),
    onSuccess: () => {
      toast.success("Return status updated successfully");
      queryClient.invalidateQueries({ queryKey: ["returnRequests"] });
      queryClient.invalidateQueries({ queryKey: ["returnRequest"] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update status");
    },
  });
};

// ─── PROCESS REFUND ──────────────────────────────────────────────────────────

export const useProcessRefund = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ returnRequestId, refundAmount, adminNote }) =>
      api.post(`/admin/refund/returns/${returnRequestId}/refund`, {
        refundAmount,
        adminNote,
      }),
    onSuccess: () => {
      toast.success("Refund processed successfully!");
      queryClient.invalidateQueries({ queryKey: ["returnRequest"] });
      queryClient.invalidateQueries({ queryKey: ["returnRequests"] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to process refund");
    },
  });
};

// hooks/useReturns.js - Add this hook

export const useAssignPickupAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ returnRequestId, agentId }) =>
      api.post(`/admin/refund/returns/${returnRequestId}/assign-pickup`, {
        agentId,
      }),
    onSuccess: () => {
      toast.success("Pickup agent assigned successfully");
      queryClient.invalidateQueries({ queryKey: ["returnRequests"] });
      queryClient.invalidateQueries({ queryKey: ["returnRequest"] });
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to assign pickup agent",
      );
    },
  });
};

// hooks/useReturns.js

// Get pending return pickups (returns that have been picked up but not verified)
export const usePendingReturnPickups = (filters = {}) => {
  return useQuery({
    queryKey: ["pendingReturnPickups", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const response = await api.get(
        `/admin/returns/pending-pickups?${params}`,
      );
      return response.data;
    },
    keepPreviousData: true,
  });
};

// Verify return pickup (admin confirms receipt)
export const useVerifyReturnPickup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ returnId, action, adminNote }) =>
      api.put(`/admin/returns/${returnId}/verify-pickup`, {
        action,
        adminNote,
      }),
    onSuccess: () => {
      toast.success("Return pickup verified successfully");
      queryClient.invalidateQueries({ queryKey: ["pendingReturnPickups"] });
      queryClient.invalidateQueries({ queryKey: ["returnRequests"] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to verify pickup");
    },
  });
};
