/* eslint-disable no-unused-vars */
// pages/admin/returns/PendingReturnPickups.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  CheckCircle,
  XCircle,
  Truck,
  Image,
  User,
  Calendar,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import {
  usePendingReturnPickups,
  useVerifyReturnPickup,
} from "../../hooks/useReturns";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import styles from "./PendingReturnPickups.module.css";

const LIMIT = 20;

function PendingReturnPickups() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [action, setAction] = useState(null);
  const [adminNote, setAdminNote] = useState("");

  const { data, isLoading, refetch } = usePendingReturnPickups({
    page,
    limit: LIMIT,
  });
  const verifyPickup = useVerifyReturnPickup();

  const returns = data?.data?.returns || [];
  const pagination = data?.data?.pagination || { total: 0, page: 1, pages: 1 };

  const handleVerify = async () => {
    if (!selectedReturn || !action) return;

    await verifyPickup.mutateAsync({
      returnId: selectedReturn._id,
      action,
      adminNote,
    });

    setVerifyModalOpen(false);
    setSelectedReturn(null);
    setAction(null);
    setAdminNote("");
    refetch();
  };

  const columns = [
    {
      key: "returnId",
      header: "Return ID",
      render: (returnItem) => (
        <strong>#{returnItem._id.slice(-8).toUpperCase()}</strong>
      ),
    },
    {
      key: "order",
      header: "Order",
      render: (returnItem) => (
        <span>
          #
          {returnItem.order?.orderId ||
            returnItem.order?._id.slice(-8).toUpperCase()}
        </span>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (returnItem) => (
        <div>
          <div>{returnItem.user?.name || "—"}</div>
          <div className={styles.phone}>{returnItem.user?.phone || "—"}</div>
        </div>
      ),
    },
    {
      key: "driver",
      header: "Driver",
      render: (returnItem) => (
        <div>
          <div>{returnItem.pickupAgent?.name || "—"}</div>
          <div className={styles.phone}>
            {returnItem.pickupAgent?.phone || "—"}
          </div>
        </div>
      ),
    },
    {
      key: "items",
      header: "Items",
      render: (returnItem) => (
        <span>{returnItem.items?.length || 0} item(s)</span>
      ),
    },
    {
      key: "pickedUpAt",
      header: "Picked Up At",
      render: (returnItem) => formatDate(returnItem.pickedUpAt),
    },
    {
      key: "status",
      header: "Status",
      render: (returnItem) => <StatusBadge status={returnItem.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (returnItem) => (
        <div className={styles.actionButtons}>
          <button
            type="button"
            className={`${styles.verifyBtn} ${styles.approveBtn}`}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedReturn(returnItem);
              setAction("received");
              setVerifyModalOpen(true);
            }}
          >
            <CheckCircle size={16} /> Confirm Received
          </button>
          <button
            type="button"
            className={`${styles.verifyBtn} ${styles.rejectBtn}`}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedReturn(returnItem);
              setAction("reject");
              setVerifyModalOpen(true);
            }}
          >
            <XCircle size={16} /> Reject
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <PageHeader
        title="Pending Return Pickups"
        subtitle="Verify returns that have been picked up by drivers"
        count={`${pagination.total} pending`}
      />

      <DataTable
        columns={columns}
        data={returns}
        loading={isLoading}
        onRowClick={(returnItem) => navigate(`/returns/${returnItem._id}`)}
        emptyState={
          <EmptyState
            icon={<Package size={24} />}
            title="No pending return pickups"
            description="All return pickups have been verified."
          />
        }
      />

      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        total={pagination.total}
        onPageChange={setPage}
      />

      {/* Verify Modal */}
      <Modal
        isOpen={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        title={
          action === "received"
            ? "Confirm Return Received"
            : "Reject Return Pickup"
        }
        size="md"
        footer={
          <div className={styles.modalFooter}>
            <Button
              variant="secondary"
              onClick={() => setVerifyModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant={action === "received" ? "primary" : "danger"}
              onClick={handleVerify}
              loading={verifyPickup.isPending}
            >
              {action === "received" ? "Confirm Received" : "Reject Pickup"}
            </Button>
          </div>
        }
      >
        <div className={styles.verifyModal}>
          <p>
            Are you sure you want to{" "}
            <strong>
              {action === "received" ? "confirm receipt" : "reject"}
            </strong>{" "}
            of these items?
          </p>

          {selectedReturn?.items && selectedReturn.items.length > 0 && (
            <div className={styles.itemsPreview}>
              <h4>📦 Items:</h4>
              <ul>
                {selectedReturn.items.map((item, index) => (
                  <li key={index}>
                    {item.product?.name || "Unknown product"} × {item.quantity}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {selectedReturn?.adminNote && (
            <div className={styles.deliveryNotes}>
              <h4>📝 Driver Notes:</h4>
              <p>{selectedReturn.adminNote}</p>
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Admin Notes</label>
            <textarea
              className={styles.textarea}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder={
                action === "received"
                  ? "Add any notes about this return (optional)"
                  : "Please explain why this return is being rejected"
              }
              rows={3}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default PendingReturnPickups;
