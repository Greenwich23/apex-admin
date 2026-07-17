import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { getCustomers, getCustomer, toggleCustomerStatus } from "../api/customer.api";
import { queryKeys } from "../lib/queryKeys";
import { getErrorMessage } from "../utils/getErrorMessage";

export function useCustomers(filters) {
  return useQuery({
    queryKey: queryKeys.customers(filters),
    queryFn: () => getCustomers(filters),
    placeholderData: keepPreviousData,
  });
}

export function useCustomer(id) {
  return useQuery({
    queryKey: queryKeys.customer(id),
    queryFn: () => getCustomer(id),
    enabled: !!id,
  });
}

export function useToggleCustomerStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => toggleCustomerStatus(id),
    onSuccess: (_data, id) => {
      toast.success("Customer status updated");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.customer(id) });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
