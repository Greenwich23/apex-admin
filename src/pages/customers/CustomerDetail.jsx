import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Users } from "lucide-react";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import StatusBadge from "../../components/common/StatusBadge";
import DataTable from "../../components/common/DataTable";
import EmptyState from "../../components/common/EmptyState";
import ConfirmModal from "../../components/common/ConfirmModal";
import { Skeleton, SkeletonText } from "../../components/common/Skeleton";
import { useCustomer, useToggleCustomerStatus } from "../../hooks/useCustomers";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import styles from "./CustomerDetail.module.css";

function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useCustomer(id);
  const toggleStatus = useToggleCustomerStatus();

  const [confirmOpen, setConfirmOpen] = useState(false);

  const customer = data?.data?.customer;
  const orders = data?.data?.orders || [];

  if (isLoading) {
    return (
      <div className={styles.page}>
        <Skeleton height={20} width={120} />
        <Card>
          <SkeletonText lines={5} />
        </Card>
      </div>
    );
  }

  if (isError || !customer) {
    return (
      <div className={styles.page}>
        <EmptyState
          icon={<Users size={24} />}
          title="Customer not found"
          description="This customer may have been removed or the link is invalid."
          action={
            <Link to="/customers" className={styles.backLink}>
              <ArrowLeft size={16} /> Back to Customers
            </Link>
          }
        />
      </div>
    );
  }

  function handleToggleConfirm() {
    toggleStatus.mutate(id, { onSuccess: () => setConfirmOpen(false) });
  }

  const orderColumns = [
    {
      key: "ref",
      header: "Order Ref",
      render: (order) => (
        <span className={styles.orderRef}>{order._id.slice(-8).toUpperCase()}</span>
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
      <div className={styles.header}>
        <Link to="/customers" className={styles.backLink}>
          <ArrowLeft size={16} /> Customers
        </Link>
      </div>

      <div className={styles.grid}>
        <Card>
          <h2 className={styles.cardTitle}>Profile</h2>
          <div className={styles.profileRow}>
            <div className={styles.profileInfo}>
              <h1 className={styles.name}>{customer.name}</h1>
              <span className={styles.muted}>{customer.email}</span>
              <span className={styles.muted}>{customer.phone || "—"}</span>
              <span className={styles.muted}>Joined {formatDate(customer.createdAt)}</span>
            </div>
            <div className={styles.badges}>
              <StatusBadge status={customer.isActive ? "active" : "inactive"} />
              {customer.isVerified && <StatusBadge status="Verified" />}
            </div>
          </div>

          <div className={styles.actionRow}>
            <p className={styles.actionHint}>
              {customer.isActive
                ? "Deactivating this customer will block them from logging in."
                : "Reactivating this customer will restore their access."}
            </p>
            <Button
              variant={customer.isActive ? "danger" : "primary"}
              onClick={() => setConfirmOpen(true)}
            >
              {customer.isActive ? "Deactivate" : "Activate"}
            </Button>
          </div>
        </Card>

        <Card>
          <h2 className={styles.cardTitle}>Order history</h2>
          <DataTable
            columns={orderColumns}
            data={orders}
            onRowClick={(order) => navigate(`/orders/${order._id}`)}
            emptyState={<EmptyState title="No orders yet" />}
          />
        </Card>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleToggleConfirm}
        title={customer.isActive ? "Deactivate customer?" : "Activate customer?"}
        message={
          customer.isActive
            ? `${customer.name} will no longer be able to log in.`
            : `${customer.name} will regain access to their account.`
        }
        confirmLabel={customer.isActive ? "Deactivate" : "Activate"}
        variant={customer.isActive ? "danger" : "primary"}
        loading={toggleStatus.isPending}
      />
    </div>
  );
}

export default CustomerDetail;
