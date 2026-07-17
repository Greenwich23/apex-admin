import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { getCoupons, createCoupon, updateCoupon, toggleCoupon, deleteCoupon } from "../api/coupon.api";
import { queryKeys } from "../lib/queryKeys";
import { getErrorMessage } from "../utils/getErrorMessage";

export function useCoupons(filters) {
  return useQuery({
    queryKey: queryKeys.coupons(filters),
    queryFn: () => getCoupons(filters),
    placeholderData: keepPreviousData,
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body) => createCoupon(body),
    onSuccess: () => {
      toast.success("Coupon created");
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => updateCoupon(id, body),
    onSuccess: () => {
      toast.success("Coupon updated");
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useToggleCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => toggleCoupon(id),
    onSuccess: () => {
      toast.success("Coupon status updated");
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteCoupon(id),
    onSuccess: () => {
      toast.success("Coupon deleted");
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
