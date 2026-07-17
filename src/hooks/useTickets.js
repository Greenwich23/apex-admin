// hooks/useTickets.js
import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  getAdminTicket,
  getAdminTickets,
  replyAdminTicket,
  updateAdminTicketStatus,
} from "../api/ticket.api";
import { queryKeys } from "../lib/queryKeys";
import { getErrorMessage } from "../utils/getErrorMessage";

export function useTickets(filters) {
  console.log("🚀 [useTickets] Called with filters:", filters);

  return useQuery({
    queryKey: queryKeys.tickets(filters),
    queryFn: async () => {
      console.log("🚀 [useTickets] queryFn called");
      const response = await getAdminTickets(filters);
      console.log("✅ [useTickets] Response:", response);
      console.log("✅ [useTickets] Response.data:", response.data);

      // ✅ IMPORTANT: Return response.data (the API data), not the whole Axios response
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useTicket(id) {
  return useQuery({
    queryKey: queryKeys.ticket(id),
    queryFn: async () => {
      const response = await getAdminTicket(id);
      // ✅ Return response.data (the API data)
      return response.data;
    },
    enabled: !!id,
  });
}

export function useReplyTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => replyAdminTicket(id, body),
    onSuccess: (_data, variables) => {
      toast.success("Reply sent");
      queryClient.invalidateQueries({
        queryKey: queryKeys.ticket(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateTicketStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => updateAdminTicketStatus(id, body),
    onSuccess: (_data, variables) => {
      toast.success("Ticket status updated");
      queryClient.invalidateQueries({
        queryKey: queryKeys.ticket(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
