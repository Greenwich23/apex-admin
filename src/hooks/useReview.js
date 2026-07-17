// hooks/useReviews.js
import { useQuery } from "@tanstack/react-query";
import api from "../api/client";

// Get all reviews for admin
export const useAdminReviews = (filters = {}) => {
  return useQuery({
    queryKey: ["adminReviews", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const response = await api.get(`/admin/reviews?${params}`);
      return response.data;
    },
    keepPreviousData: true,
  });
};

// Get product reviews (customer side)
export const useProductReviews = (productId, filters = {}) => {
  return useQuery({
    queryKey: ["productReviews", productId, filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const response = await api.get(
        `/products/${productId}/reviews?${params}`,
      );
      return response.data;
    },
    enabled: !!productId,
  });
};
