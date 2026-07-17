// pages/admin/delivery/DeliveryAgentDetails.jsx
import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Truck, Plus, X, Check, Clock } from "lucide-react";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import StatusBadge from "../../components/common/StatusBadge";
import DataTable from "../../components/common/DataTable";
import EmptyState from "../../components/common/EmptyState";
import ConfirmModal from "../../components/common/ConfirmModal";
import { Skeleton, SkeletonText } from "../../components/common/Skeleton";
import Select from "../../components/common/Select";
import {
  useDeliveryAgent,
  useToggleAgentStatus,
} from "../../hooks/useDeliveryAgents";
import { useOrders } from "../../hooks/useOrders";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import api from "../../api/client.js";
import { toast } from "react-toastify";
import styles from "./deliveryAgentDetails.module.css";

// eslint-disable-next-line no-unused-vars
const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "busy", label: "Busy" },
];

function DeliveryAgentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useDeliveryAgent(id);
  const toggleStatus = useToggleAgentStatus();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState("");
  const [assignLoading, setAssignLoading] = useState(false);
  const [agentOrders, setAgentOrders] = useState([]);
  const [availableOrders, setAvailableOrders] = useState([]);

  const agent = data?.data?.agent;
  const orders = data?.data?.orders || [];

  // Fetch available orders for assignment
  useEffect(() => {
    if (showAssignModal) {
      fetchAvailableOrders();
    }
  }, [showAssignModal]);

  const fetchAvailableOrders = async () => {
    try {
      const response = await api.get("/orders/available-for-delivery");
      if (response.data.success) {
        setAvailableOrders(response.data.data.orders || []);
      }
    } catch (error) {
      console.error("Error fetching available orders:", error);
      toast.error("Failed to fetch available orders");
    }
  };

  if (isLoading) {
    return (
      <div className={styles.page}>
        <Skeleton height={20} width={120} />
        <Card>
          <SkeletonText lines={6} />
        </Card>
      </div>
    );
  }

  if (isError || !agent) {
    return (
      <div className={styles.page}>
        <EmptyState
          icon={<Truck size={24} />}
          title="Delivery agent not found"
          description="This agent may have been removed or the link is invalid."
          action={
            <Link to="/delivery" className={styles.backLink}>
              <ArrowLeft size={16} /> Back to Delivery Agents
            </Link>
          }
        />
      </div>
    );
  }

  function handleToggleConfirm() {
    toggleStatus.mutate(id, { onSuccess: () => setConfirmOpen(false) });
  }

  const handleAssignOrder = async () => {
    if (!selectedOrder) {
      toast.error("Please select an order");
      return;
    }

    setAssignLoading(true);
    try {
      const response = await api.post("/delivery/assign", {
        orderId: selectedOrder,
        agentId: id,
      });

      if (response.data.success) {
        toast.success("Order assigned successfully!");
        setShowAssignModal(false);
        setSelectedOrder("");
        refetch();

        // Show the delivery link
        if (response.data.data.deliveryLink) {
          toast.info(`Delivery link: ${response.data.data.deliveryLink}`);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to assign order");
    } finally {
      setAssignLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const response = await api.put(`/delivery/update/${orderId}`, { status });
      if (response.data.success) {
        toast.success(`Order ${status.replace("_", " ")} updated`);
        refetch();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update order status",
      );
    }
  };

  const orderColumns = [
    {
      key: "ref",
      header: "Order Ref",
      render: (order) => (
        <span className={styles.orderRef}>
          #{order.orderId || order._id.slice(-8).toUpperCase()}
        </span>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (order) => (
        <div>
          <div className={styles.customerName}>
            {order.shippingAddress?.fullName || "N/A"}
          </div>
          <div className={styles.customerPhone}>
            {order.shippingAddress?.phone || "N/A"}
          </div>
        </div>
      ),
    },
    {
      key: "address",
      header: "Address",
      render: (order) => (
        <div className={styles.addressCell}>
          {order.shippingAddress?.address || "N/A"}
          <span className={styles.cityState}>
            {order.shippingAddress?.city}, {order.shippingAddress?.state}
          </span>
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
      key: "deliveryStatus",
      header: "Delivery Status",
      render: (order) => {
        const statusMap = {
          pending: { label: "Pending", color: "#F59E0B" },
          assigned: { label: "Assigned", color: "#3B82F6" },
          picked_up: { label: "Picked Up", color: "#8B5CF6" },
          in_transit: { label: "In Transit", color: "#06B6D4" },
          delivered: { label: "Delivered", color: "#10B981" },
          failed: { label: "Failed", color: "#EF4444" },
        };
        const status = statusMap[order.deliveryStatus] || statusMap.pending;
        return (
          <span
            className={styles.deliveryStatusBadge}
            style={{ background: status.color }}
          >
            {status.label}
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (order) => {
        const canUpdate =
          order.deliveryStatus !== "delivered" &&
          order.deliveryStatus !== "failed";
        const statusOptions = [
          { value: "picked_up", label: "Picked Up" },
          { value: "in_transit", label: "In Transit" },
          { value: "delivered", label: "Delivered" },
          { value: "failed", label: "Failed" },
        ];

        return (
          <div className={styles.actionButtons}>
            {canUpdate ? (
              <Select
                value=""
                onChange={(e) => {
                  if (e) handleUpdateOrderStatus(order._id, e);
                }}
                placeholder="Update status"
                options={statusOptions}
                className={styles.statusSelect}
              />
            ) : (
              <span className={styles.completedLabel}>
                {order.deliveryStatus === "delivered"
                  ? "✅ Delivered"
                  : "❌ Failed"}
              </span>
            )}
          </div>
        );
      },
    },
  ];

  // Filter orders by status
  const assignedOrders = orders.filter(
    (order) =>
      order.deliveryStatus &&
      order.deliveryStatus !== "delivered" &&
      order.deliveryStatus !== "failed",
  );
  const completedOrders = orders.filter(
    (order) =>
      order.deliveryStatus === "delivered" || order.deliveryStatus === "failed",
  );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/delivery" className={styles.backLink}>
          <ArrowLeft size={16} /> Delivery Agents
        </Link>
      </div>

      <div className={styles.grid}>
        {/* Profile Card */}
        <Card>
          <div className={styles.profileHeader}>
            <div className={styles.avatarSection}>
              {agent.photo ? (
                <img
                  src={agent.photo}
                  alt={agent.name}
                  className={styles.avatarLarge}
                />
              ) : (
                <div className={styles.avatarPlaceholderLarge}>
                  {agent.name?.charAt(0) || "D"}
                </div>
              )}
            </div>
            <div className={styles.profileInfo}>
              <h1 className={styles.name}>{agent.name}</h1>
              <div className={styles.contactInfo}>
                <span>{agent.email}</span>
                <span>{agent.phone || "—"}</span>
              </div>
              <div className={styles.metaInfo}>
                <span className={styles.metaItem}>
                  <Truck size={14} />
                  {agent.vehicleType?.toUpperCase() || "No vehicle"}
                </span>
                {agent.vehicleNumber && (
                  <span className={styles.metaItem}>{agent.vehicleNumber}</span>
                )}
                <span className={styles.metaItem}>
                  📦 {agent.totalDeliveries || 0} deliveries
                </span>
                <span className={styles.metaItem}>
                  🕐 Joined {formatDate(agent.createdAt)}
                </span>
              </div>
            </div>
            <div className={styles.profileActions}>
              <StatusBadge status={agent.status || "inactive"} />
              <Button
                variant={agent.status === "active" ? "danger" : "primary"}
                onClick={() => setConfirmOpen(true)}
                size="sm"
              >
                {agent.status === "active" ? "Deactivate" : "Activate"}
              </Button>
            </div>
          </div>

          {agent.rating > 0 && (
            <div className={styles.ratingSection}>
              <span className={styles.ratingLabel}>⭐ Rating</span>
              <div className={styles.ratingStars}>
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className={
                      i < agent.rating ? styles.starFilled : styles.starEmpty
                    }
                  >
                    ★
                  </span>
                ))}
                <span className={styles.ratingValue}>
                  {agent.rating.toFixed(1)}
                </span>
              </div>
            </div>
          )}
        </Card>

        {/* Assign Order Card */}
        <Card>
          <div className={styles.sectionHeader}>
            <h2 className={styles.cardTitle}>Assigned Deliveries</h2>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowAssignModal(true)}
              disabled={agent.status !== "active"}
            >
              <Plus size={16} />
              Assign Order
            </Button>
          </div>

          {agent.status !== "active" && (
            <div className={styles.inactiveWarning}>
              <Clock size={16} />
              Agent is {agent.status}. Activate to assign orders.
            </div>
          )}

          {assignedOrders.length > 0 ? (
            <DataTable
              columns={orderColumns}
              data={assignedOrders}
              onRowClick={(order) => navigate(`/orders/${order._id}`)}
            />
          ) : (
            <EmptyState
              icon={<Truck size={24} />}
              title="No active deliveries"
              description={
                agent.status === "active"
                  ? "Assign an order to this agent to get started."
                  : "Activate this agent to assign deliveries."
              }
            />
          )}
        </Card>

        {/* Completed Orders */}
        {completedOrders.length > 0 && (
          <Card>
            <h2 className={styles.cardTitle}>Completed Deliveries</h2>
            <div className={styles.completedList}>
              {completedOrders.map((order) => (
                <div key={order._id} className={styles.completedItem}>
                  <div className={styles.completedOrderInfo}>
                    <span className={styles.orderRef}>
                      #{order.orderId || order._id.slice(-8).toUpperCase()}
                    </span>
                    <span className={styles.completedCustomer}>
                      {order.shippingAddress?.fullName || "N/A"}
                    </span>
                    <span className={styles.completedTotal}>
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                  <div className={styles.completedStatus}>
                    {order.deliveryStatus === "delivered" ? (
                      <span className={styles.deliveredBadge}>
                        ✅ Delivered
                      </span>
                    ) : (
                      <span className={styles.failedBadge}>❌ Failed</span>
                    )}
                    <span className={styles.completedDate}>
                      {formatDate(order.deliveredAt || order.updatedAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Toggle Status Modal */}
      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleToggleConfirm}
        title={
          agent.status === "active" ? "Deactivate agent?" : "Activate agent?"
        }
        message={
          agent.status === "active"
            ? `${agent.name} will no longer be able to receive delivery assignments.`
            : `${agent.name} will be able to receive delivery assignments.`
        }
        confirmLabel={agent.status === "active" ? "Deactivate" : "Activate"}
        variant={agent.status === "active" ? "danger" : "primary"}
        loading={toggleStatus.isPending}
      />

      {/* Assign Order Modal */}
      {showAssignModal && (
        <div
          className={styles.modalOverlay}
          onClick={() => setShowAssignModal(false)}
        >
          <div
            className={styles.modalContent}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h3>Assign Order to {agent.name}</h3>
              <button
                className={styles.modalClose}
                onClick={() => setShowAssignModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <p className={styles.modalSubtitle}>
                Select an order to assign to this delivery agent.
              </p>

              {availableOrders.length === 0 ? (
                <EmptyState
                  icon={<Truck size={24} />}
                  title="No orders available"
                  description="All orders have been assigned or are not ready for delivery."
                />
              ) : (
                <div className={styles.orderSelect}>
                  <Select
                    label="Select Order"
                    value={selectedOrder}
                    onChange={setSelectedOrder}
                    placeholder="Choose an order..."
                    options={availableOrders.map((order) => ({
                      value: order._id,
                      label: `#${order.orderId || order._id.slice(-8).toUpperCase()} - ${order.shippingAddress?.fullName || "N/A"} - ${formatCurrency(order.total)}`,
                    }))}
                  />
                </div>
              )}

              {selectedOrder && (
                <div className={styles.selectedOrderPreview}>
                  <p className={styles.previewLabel}>Order Preview:</p>
                  <div className={styles.previewCard}>
                    {availableOrders
                      .filter((o) => o._id === selectedOrder)
                      .map((order) => (
                        <div key={order._id}>
                          <p>
                            <strong>Customer:</strong>{" "}
                            {order.shippingAddress?.fullName || "N/A"}
                          </p>
                          <p>
                            <strong>Address:</strong>{" "}
                            {order.shippingAddress?.address || "N/A"}
                          </p>
                          <p>
                            <strong>Total:</strong>{" "}
                            {formatCurrency(order.total)}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            <div className={styles.modalFooter}>
              <Button
                variant="secondary"
                onClick={() => setShowAssignModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleAssignOrder}
                disabled={!selectedOrder || assignLoading}
              >
                {assignLoading ? "Assigning..." : "Assign Order"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeliveryAgentDetails;
