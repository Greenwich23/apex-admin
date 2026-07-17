import { useState, useEffect } from "react";
import { LifeBuoy, Send } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import FilterBar from "../../components/common/FilterBar";
import Select from "../../components/common/Select";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import Drawer from "../../components/common/Drawer";
import { SkeletonText } from "../../components/common/Skeleton";
import {
  useTickets,
  useTicket,
  useReplyTicket,
  useUpdateTicketStatus,
} from "../../hooks/useTickets";
import { formatDate } from "../../utils/formatDate";
import styles from "./TicketList.module.css";

const FILTER_STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const LIMIT = 20;

function priorityVariant(priority) {
  if (priority === "urgent") return "danger";
  if (priority === "high") return "warning";
  if (priority === "medium") return "info";
  return "neutral";
}

function isAdminMessage(message) {
  if (typeof message.sender === "string") return message.sender === "admin";
  return message.sender?.role === "admin";
}

function TicketThread({ ticketId, onClose }) {
  const { data, isLoading } = useTicket(ticketId);
  const replyMutation = useReplyTicket();
  const updateStatusMutation = useUpdateTicketStatus();

  const [statusValue, setStatusValue] = useState("");
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState("");

  const ticket = data?.data?.ticket;

  if (isLoading || !ticket) {
    return <SkeletonText lines={6} />;
  }

  const currentStatus = statusValue || ticket.status;

  function handleStatusChange(value) {
    setStatusValue(value);
    updateStatusMutation.mutate({ id: ticketId, body: { status: value } });
  }

  function handleReplySubmit() {
    if (!message.trim()) {
      setMessageError("Reply message cannot be empty.");
      return;
    }
    setMessageError("");
    replyMutation.mutate(
      { id: ticketId, body: { message: message.trim() } },
      { onSuccess: () => setMessage("") },
    );
  }

  return (
    <div className={styles.thread}>
      <div className={styles.threadHeader}>
        <h3 className={styles.subject}>{ticket.subject}</h3>
        <div className={styles.threadBadges}>
          <StatusBadge status={ticket.status} />
          <StatusBadge
            status={ticket.priority}
            variant={priorityVariant(ticket.priority)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.fieldLabel}>Status</label>
          <Select
            value={currentStatus}
            onChange={handleStatusChange}
            options={FILTER_STATUS_OPTIONS}
            placeholder="Select status"
          />
        </div>
      </div>

      <div className={styles.messages}>
        {(ticket.messages || []).length === 0 && (
          <p className={styles.muted}>No messages yet.</p>
        )}
        {(ticket.messages || []).map((msg, index) => {
          const admin = isAdminMessage(msg);
          return (
            <div
              key={index}
              className={
                admin
                  ? `${styles.message} ${styles.messageAdmin}`
                  : styles.message
              }
            >
              <div className={styles.messageBubble}>
                <p className={styles.messageText}>{msg.message}</p>
              </div>
              <span className={styles.messageMeta}>
                {msg.senderName ||
                  (admin ? "Support" : ticket.user?.name || "Customer")}{" "}
                &middot; {formatDate(msg.createdAt)}
              </span>
            </div>
          );
        })}
      </div>

      <div className={styles.replyBox}>
        <textarea
          className={styles.textarea}
          rows={3}
          placeholder="Type a reply..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        {messageError && (
          <span className={styles.fieldError}>{messageError}</span>
        )}
        <Button
          variant="primary"
          onClick={handleReplySubmit}
          loading={replyMutation.isPending}
          fullWidth
        >
          <Send size={14} /> Send Reply
        </Button>
        <p className={styles.actionHint}>
          Sending a reply sets the ticket status to In Progress.
        </p>
      </div>
    </div>
  );
}

function TicketList() {
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);
  const [activeTicketId, setActiveTicketId] = useState(null);

  const filters = { page, limit: LIMIT, status, priority };
  const { data, isLoading } = useTickets(filters);

  // ✅ DEBUG: Log everything about the data

  // ✅ Check loading state
  useEffect(() => {
    console.log("📋 [TicketList] Loading state:", isLoading);
  }, [isLoading]);

  // ✅ Destructure with safety checks

  const tickets = data?.data?.tickets || [];
  const pagination = data?.data?.pagination || { total: 0, page: 1, pages: 1 };

  console.log("📋 [TicketList] Final tickets array:", tickets);
  console.log("📋 [TicketList] Final tickets length:", tickets.length);
  console.log("📋 [TicketList] Final pagination:", pagination);

  useEffect(() => {
    console.log("🔄 [TicketList] Data changed!");
    console.log("📋 [TicketList] Full data object:", data);
    console.log("📋 [TicketList] data.success:", data?.success);
    console.log("📋 [TicketList] data.data:", data?.data);
    console.log("📋 [TicketList] data.data.tickets:", data?.data?.tickets);
    console.log("📋 [TicketList] Tickets length:", data?.data?.tickets?.length);

    // ✅ Check if tickets is an array
    const tickets = data?.data?.tickets;
    console.log("📋 [TicketList] Is tickets an array?", Array.isArray(tickets));
    console.log("📋 [TicketList] First ticket:", tickets?.[0]);

    // ✅ Check pagination
    console.log("📋 [TicketList] Pagination:", data?.data?.pagination);
  }, [data]);

  function handleStatusChange(value) {
    setStatus(value);
    setPage(1);
  }

  function handlePriorityChange(value) {
    setPriority(value);
    setPage(1);
  }

  const columns = [
    {
      key: "subject",
      header: "Subject",
      render: (ticket) => <strong>{ticket.subject}</strong>,
    },
    {
      key: "customer",
      header: "Customer",
      render: (ticket) => ticket.user?.name || "—",
    },
    {
      key: "status",
      header: "Status",
      render: (ticket) => <StatusBadge status={ticket.status} />,
    },
    {
      key: "priority",
      header: "Priority",
      render: (ticket) => (
        <StatusBadge
          status={ticket.priority}
          variant={priorityVariant(ticket.priority)}
        />
      ),
    },
    {
      key: "updated",
      header: "Updated",
      render: (ticket) => formatDate(ticket.updatedAt),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (ticket) => (
        <button
          type="button"
          className={styles.openLink}
          onClick={(e) => {
            e.stopPropagation();
            setActiveTicketId(ticket._id);
          }}
        >
          Open
        </button>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <PageHeader
        title="Support"
        subtitle="Customer support tickets"
        count={`${pagination.total} tickets`}
      />

      <FilterBar>
        <Select
          label="Status"
          value={status}
          onChange={handleStatusChange}
          placeholder="All statuses"
          options={FILTER_STATUS_OPTIONS}
        />
        <Select
          label="Priority"
          value={priority}
          onChange={handlePriorityChange}
          placeholder="All priorities"
          options={PRIORITY_OPTIONS}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={tickets}
        loading={isLoading}
        onRowClick={(ticket) => setActiveTicketId(ticket._id)}
        emptyState={
          <EmptyState
            icon={<LifeBuoy size={24} />}
            title="No support tickets found"
            description="Customer support requests will appear here."
          />
        }
      />

      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        total={pagination.total}
        onPageChange={setPage}
      />

      <Drawer
        isOpen={!!activeTicketId}
        onClose={() => setActiveTicketId(null)}
        title="Ticket"
        width={480}
      >
        {activeTicketId && (
          <TicketThread
            key={activeTicketId}
            ticketId={activeTicketId}
            onClose={() => setActiveTicketId(null)}
          />
        )}
      </Drawer>
    </div>
  );
}

export default TicketList;
