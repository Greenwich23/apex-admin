/* eslint-disable no-unused-vars */
// pages/admin/delivery/PendingDeliveries.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, CheckCircle, XCircle, Clock, Truck, Image } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import {
  usePendingDeliveries,
  useVerifyDelivery,
} from "../../hooks/useDeliveryAgents";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import styles from "./PendingDeliveries.module.css";

const LIMIT = 20;

function PendingDeliveries() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [proofImage, setProofImage] = useState("");
  const [action, setAction] = useState(null);
  const [adminNote, setAdminNote] = useState("");

  const { data, isLoading, refetch } = usePendingDeliveries({
    page,
    limit: LIMIT,
  });
  const verifyDelivery = useVerifyDelivery();

  const orders = data?.data?.orders || [];
  const pagination = data?.data?.pagination || { total: 0, page: 1, pages: 1 };

  const handleVerify = async () => {
    if (!selectedOrder || !action) return;

    await verifyDelivery.mutateAsync({
      orderId: selectedOrder._id,
      action,
      adminNote,
    });

    setVerifyModalOpen(false);
    setSelectedOrder(null);
    setAction(null);
    setAdminNote("");
    refetch();
  };

  const handleViewProof = (proof) => {
    setProofImage(proof);
    setProofModalOpen(true);
  };

  const columns = [
    {
      key: "order",
      header: "Order Ref",
      render: (order) => (
        <strong>#{order.orderId || order._id.slice(-8).toUpperCase()}</strong>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (order) => (
        <div>
          <div>{order.user?.name || "—"}</div>
          <div className={styles.phone}>{order.user?.phone || "—"}</div>
        </div>
      ),
    },
    {
      key: "address",
      header: "Address",
      render: (order) => (
        <div>
          <div>{order.shippingAddress?.address || "N/A"}</div>
          <div className={styles.city}>
            {order.shippingAddress?.city}, {order.shippingAddress?.state}
          </div>
        </div>
      ),
    },
    {
      key: "total",
      header: "Total",
      align: "right",
      render: (order) => <strong>{formatCurrency(order.total)}</strong>,
    },
    {
      key: "driver",
      header: "Driver",
      render: (order) => order.deliveryAgent?.name || "—",
    },
    {
      key: "deliveredAt",
      header: "Delivered At",
      render: (order) => formatDate(order.deliveredAt),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (order) => (
        <div className={styles.actionButtons}>
          {order.deliveryProof && (
            <button
              type="button"
              className={styles.viewProofBtn}
              onClick={(e) => {
                e.stopPropagation();
                handleViewProof(order.deliveryProof);
              }}
            >
              <Image size={16} /> Proof
            </button>
          )}
          <button
            type="button"
            className={`${styles.verifyBtn} ${styles.approveBtn}`}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedOrder(order);
              setAction("approve");
              setVerifyModalOpen(true);
            }}
          >
            <CheckCircle size={16} /> Approve
          </button>
          <button
            type="button"
            className={`${styles.verifyBtn} ${styles.rejectBtn}`}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedOrder(order);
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
        title="Pending Delivery Verification"
        subtitle="Verify deliveries marked as delivered by drivers"
        count={`${pagination.total} pending`}
      />

      <DataTable
        columns={columns}
        data={orders}
        loading={isLoading}
        onRowClick={(order) => navigate(`/orders/${order._id}`)}
        emptyState={
          <EmptyState
            icon={<Truck size={24} />}
            title="No pending deliveries"
            description="All deliveries have been verified. Good job!"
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
        title={`${action === "approve" ? "Approve" : "Reject"} Delivery`}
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
              variant={action === "approve" ? "primary" : "danger"}
              onClick={handleVerify}
              loading={verifyDelivery.isPending}
            >
              {action === "approve" ? "Approve Delivery" : "Reject Delivery"}
            </Button>
          </div>
        }
      >
        <div className={styles.verifyModal}>
          <p>
            Are you sure you want to <strong>{action}</strong> this delivery?
          </p>

          {selectedOrder?.deliveryProof && (
            <div className={styles.proofPreview}>
              <h4>📷 Delivery Proof:</h4>
              <img
                src={selectedOrder.deliveryProof}
                alt="Delivery proof"
                className={styles.proofImage}
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.parentElement.innerHTML +=
                    "<p>⚠️ Image not available</p>";
                }}
              />
            </div>
          )}

          {selectedOrder?.deliveryNotes && (
            <div className={styles.deliveryNotes}>
              <h4>📝 Delivery Notes:</h4>
              <p>{selectedOrder.deliveryNotes}</p>
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Admin Notes</label>
            <textarea
              className={styles.textarea}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder={
                action === "approve"
                  ? "Add any notes about this delivery (optional)"
                  : "Please explain why this delivery is being rejected"
              }
              rows={3}
            />
          </div>
        </div>
      </Modal>

      {/* Proof Modal */}
      <Modal
        isOpen={proofModalOpen}
        onClose={() => setProofModalOpen(false)}
        title="📷 Delivery Proof"
        size="lg"
        footer={
          <div className={styles.modalFooter}>
            <Button
              variant="secondary"
              onClick={() => setProofModalOpen(false)}
            >
              Close
            </Button>
          </div>
        }
      >
        <div className={styles.proofModalContent}>
          {proofImage && (
            <img
              src={proofImage}
              alt="Delivery proof"
              className={styles.fullProofImage}
              onError={(e) => {
                e.target.style.display = "none";
                e.target.parentElement.innerHTML = `
                  <div style="text-align: center; padding: 40px;">
                    <p style="color: #ef4444;">⚠️ Image not available</p>
                    <p style="color: #6b7280; font-size: 14px;">The proof image could not be loaded.</p>
                    <p style="color: #6b7280; font-size: 12px; word-break: break-all;">URL: ${proofImage}</p>
                  </div>
                `;
              }}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}

export default PendingDeliveries;
