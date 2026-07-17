import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import FilterBar from "../../components/common/FilterBar";
import Select from "../../components/common/Select";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import { useOrders } from "../../hooks/useOrders";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import styles from "./OrderList.module.css";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const PAYMENT_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const LIMIT = 20;

function OrderList() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);

  const filters = { page, limit: LIMIT, search, status, paymentStatus };
  const { data, isLoading } = useOrders(filters);

  const orders = data?.data?.orders || [];
  const pagination = data?.data?.pagination || { total: 0, page: 1, pages: 1 };

  function handleStatusChange(value) {
    setStatus(value);
    setPage(1);
  }

  function handlePaymentChange(value) {
    setPaymentStatus(value);
    setPage(1);
  }

  function handleDebouncedSearch(value) {
    setSearch(value);
    setPage(1);
  }

  const hasActiveFilters = Boolean(search || status || paymentStatus);

  const columns = [
    {
      key: "ref",
      header: "Order Ref",
      render: (order) => (
        <span className={styles.orderRef}>{order?.orderNumber}</span>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (order) => (
        <strong className={styles.customerName}>
          {order.user?.name || "—"}
        </strong>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (order) => formatDate(order.createdAt),
    },
    {
      key: "status",
      header: "Status",
      render: (order) => <StatusBadge status={order.orderStatus} />,
    },
    {
      key: "payment",
      header: "Payment",
      render: (order) => <StatusBadge status={order.paymentStatus} />,
    },
    {
      key: "items",
      header: "Items",
      render: (order) =>
        `${order.items?.length ?? order.itemCount ?? "—"} items`,
    },
    {
      key: "total",
      header: "Total",
      align: "right",
      render: (order) => <strong>{formatCurrency(order.total)}</strong>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (order) => (
        <button
          type="button"
          className={styles.detailsLink}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/orders/${order._id}`);
          }}
        >
          Details &rarr;
        </button>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <PageHeader
        title="Orders"
        subtitle="Manage and track all customer transactions"
        count={`${pagination.total} orders`}
      />

      <FilterBar>
        <div className={styles.searchWrap}>
          <SearchInput
            value={searchInput}
            onChange={setSearchInput}
            onDebouncedChange={handleDebouncedSearch}
            placeholder="Search by name, email or reference..."
          />
        </div>
        <Select
          label="Status"
          value={status}
          onChange={handleStatusChange}
          placeholder="All statuses"
          options={STATUS_OPTIONS}
        />
        <Select
          label="Payment"
          value={paymentStatus}
          onChange={handlePaymentChange}
          placeholder="All payments"
          options={PAYMENT_OPTIONS}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={orders}
        loading={isLoading}
        onRowClick={(order) => navigate(`/orders/${order._id}`)}
        emptyState={
          <EmptyState
            title="No orders found"
            description={
              hasActiveFilters
                ? "Try adjusting your search or filters."
                : "Orders will appear here once customers start purchasing."
            }
          />
        }
      />

      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        total={pagination.total}
        onPageChange={setPage}
      />
    </div>
  );
}

export default OrderList;
