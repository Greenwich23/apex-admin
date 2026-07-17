// api/ticket.api.js
import api from "./client";

// ─── Admin Ticket APIs ──────────────────────────────────────────────────────

// Get all tickets (admin)
export const getAdminTickets = (filters = {}) => {
  console.log("🚀 [getAdminTickets] Called with filters:", filters);

  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  const url = `/admin/tickets?${params}`;
  console.log("📋 [getAdminTickets] Request URL:", url);
  console.log(
    "📋 [getAdminTickets] Token exists?",
    !!localStorage.getItem("apex_token"),
  );

  return api
    .get(url)
    .then((response) => {
      console.log("✅ [getAdminTickets] Response received!");
      console.log("✅ [getAdminTickets] Status:", response.status);
      console.log("✅ [getAdminTickets] Data:", response.data);
      console.log(
        "✅ [getAdminTickets] Tickets count:",
        response.data?.data?.tickets?.length || 0,
      );
      return response;
    })
    .catch((error) => {
      console.error("❌ [getAdminTickets] Error!");
      console.error("❌ [getAdminTickets] Status:", error.response?.status);
      console.error(
        "❌ [getAdminTickets] Message:",
        error.response?.data?.message,
      );
      console.error("❌ [getAdminTickets] Full error:", error);
      throw error;
    });
};

// Get single ticket (admin)
export const getAdminTicket = (id) => {
  console.log("🚀 [getAdminTicket] Called with ID:", id);
  const url = `/admin/tickets/${id}`;
  console.log("📋 [getAdminTicket] Request URL:", url);

  return api
    .get(url)
    .then((response) => {
      console.log("✅ [getAdminTicket] Response received:", response.data);
      return response;
    })
    .catch((error) => {
      console.error(
        "❌ [getAdminTicket] Error:",
        error.response?.data?.message || error.message,
      );
      throw error;
    });
};

// Reply to ticket (admin)
export const replyAdminTicket = (id, body) => {
  console.log("🚀 [replyAdminTicket] Called with ID:", id);
  console.log("📋 [replyAdminTicket] Body:", body);
  const url = `/admin/tickets/${id}/reply`;
  console.log("📋 [replyAdminTicket] Request URL:", url);

  return api
    .post(url, body)
    .then((response) => {
      console.log("✅ [replyAdminTicket] Response received:", response.data);
      return response;
    })
    .catch((error) => {
      console.error(
        "❌ [replyAdminTicket] Error:",
        error.response?.data?.message || error.message,
      );
      throw error;
    });
};

// Update ticket status (admin)
export const updateAdminTicketStatus = (id, body) => {
  console.log("🚀 [updateAdminTicketStatus] Called with ID:", id);
  console.log("📋 [updateAdminTicketStatus] Body:", body);
  const url = `/admin/tickets/${id}/status`;
  console.log("📋 [updateAdminTicketStatus] Request URL:", url);

  return api
    .patch(url, body)
    .then((response) => {
      console.log(
        "✅ [updateAdminTicketStatus] Response received:",
        response.data,
      );
      return response;
    })
    .catch((error) => {
      console.error(
        "❌ [updateAdminTicketStatus] Error:",
        error.response?.data?.message || error.message,
      );
      throw error;
    });
};

// Update ticket priority (admin)
export const updateAdminTicketPriority = (id, body) => {
  console.log("🚀 [updateAdminTicketPriority] Called with ID:", id);
  console.log("📋 [updateAdminTicketPriority] Body:", body);
  const url = `/admin/tickets/${id}/priority`;
  console.log("📋 [updateAdminTicketPriority] Request URL:", url);

  return api
    .patch(url, body)
    .then((response) => {
      console.log(
        "✅ [updateAdminTicketPriority] Response received:",
        response.data,
      );
      return response;
    })
    .catch((error) => {
      console.error(
        "❌ [updateAdminTicketPriority] Error:",
        error.response?.data?.message || error.message,
      );
      throw error;
    });
};
