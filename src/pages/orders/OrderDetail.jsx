// pages/admin/orders/OrderDetail.jsx
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Package, Truck } from "lucide-react";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Select from "../../components/common/Select";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import Modal from "../../components/common/Modal";
import { Skeleton, SkeletonText } from "../../components/common/Skeleton";
import {
  useOrder,
  useUpdateOrderStatus,
  useAssignTracking,
  useUnassignDeliveryAgent,
} from "../../hooks/useOrders";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import AssignDriverModal from "./AssignDriverModal";
import UnassignConfirmModal from "./UnassignDriverModal";
import styles from "./OrderDetail.module.css";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const EMPTY_TRACKING_FORM = {
  trackingNumber: "",
  courierProvider: "",
  courierTrackingUrl: "",
  estimatedDelivery: "",
};

function OrderDetail() {
  const { id } = useParams();
  const { data, isLoading, isError, refetch } = useOrder(id);
  const updateStatus = useUpdateOrderStatus();
  const assignTracking = useAssignTracking();
  const unassignAgent = useUnassignDeliveryAgent();

  const order = data?.data?.order;
  const tracking = data?.data?.tracking;

  const [statusValue, setStatusValue] = useState("");
  const [trackingModalOpen, setTrackingModalOpen] = useState(false);
  const [assignDriverModalOpen, setAssignDriverModalOpen] = useState(false);
  const [unassignModalOpen, setUnassignModalOpen] = useState(false);
  const [trackingForm, setTrackingForm] = useState(EMPTY_TRACKING_FORM);
  const [trackingErrors, setTrackingErrors] = useState({});

  useEffect(() => {
    if (order?.orderStatus) {
      setStatusValue(order.orderStatus);
    }
  }, [order?.orderStatus]);

  // Check if order already has a delivery agent assigned
  const hasDeliveryAgent =
    order?.deliveryAgent !== null && order?.deliveryAgent !== undefined;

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

  if (isError || !order) {
    return (
      <div className={styles.page}>
        <EmptyState
          icon={<Package size={24} />}
          title="Order not found"
          description="This order may have been removed or the link is invalid."
          action={
            <Link to="/orders" className={styles.backLink}>
              <ArrowLeft size={16} /> Back to Orders
            </Link>
          }
        />
      </div>
    );
  }

  function handleUpdateStatus() {
    updateStatus.mutate({ id, orderStatus: statusValue });
  }

  function openTrackingModal() {
    setTrackingForm({
      trackingNumber: tracking?.trackingNumber || "",
      courierProvider: tracking?.courierProvider || "",
      courierTrackingUrl: tracking?.courierTrackingUrl || "",
      estimatedDelivery: order.estimatedDelivery
        ? order.estimatedDelivery.slice(0, 10)
        : "",
    });
    setTrackingErrors({});
    setTrackingModalOpen(true);
  }

  function handleTrackingFieldChange(field, value) {
    setTrackingForm((prev) => ({ ...prev, [field]: value }));
  }

  function validateTrackingForm() {
    const errors = {};
    if (!trackingForm.trackingNumber.trim()) {
      errors.trackingNumber = "Tracking number is required.";
    }
    if (!trackingForm.courierProvider.trim()) {
      errors.courierProvider = "Courier provider is required.";
    }
    setTrackingErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function handleTrackingSubmit(e) {
    e.preventDefault();
    if (!validateTrackingForm()) return;

    assignTracking.mutate(
      { id, payload: trackingForm },
      {
        onSuccess: () => setTrackingModalOpen(false),
      },
    );
  }

  // Handle unassign driver
  function handleUnassignClick() {
    setUnassignModalOpen(true);
  }

  function handleConfirmUnassign() {
    unassignAgent.mutate(id, {
      onSuccess: () => {
        setUnassignModalOpen(false);
        refetch();
      },
    });
  }

  const subtotal = order.subtotal ?? order.total;
  const discount = order.discount || 0;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/orders" className={styles.backLink}>
          <ArrowLeft size={16} /> Orders
        </Link>
        <div className={styles.headerRow}>
          <div>
            <h1 className={styles.orderRef}>
              #{order._id.slice(-8).toUpperCase()}
            </h1>
            <p className={styles.orderDate}>{formatDate(order.createdAt)}</p>
          </div>
          <div className={styles.badges}>
            <StatusBadge status={order.orderStatus} />
            <StatusBadge status={order.paymentStatus} />
          </div>
        </div>
      </div>

      <div className={styles.grid}>
        <div className={styles.main}>
          <Card>
            <h2 className={styles.cardTitle}>Items</h2>
            <div className={styles.items}>
              {(order.items || []).length === 0 && (
                <p className={styles.muted}>No items on this order.</p>
              )}
              {(order.items || []).map((item, index) => (
                <div key={item._id || index} className={styles.itemRow}>
                  <div className={styles.itemThumb}>
                    {item.product?.images?.[0]?.url ? (
                      <img
                        src={item.product.images[0].url}
                        alt={item.product?.name || ""}
                      />
                    ) : (
                      <Package size={20} />
                    )}
                  </div>
                  <div className={styles.itemInfo}>
                    <span className={styles.itemName}>
                      {item.product?.name || "Unknown product"}
                    </span>
                    {item.product?.sku && (
                      <span className={styles.itemSku}>
                        SKU: {item.product.sku}
                      </span>
                    )}
                  </div>
                  <div className={styles.itemQty}>
                    {item.quantity} &times; {formatCurrency(item.price)}
                  </div>
                  <div className={styles.itemTotal}>
                    {formatCurrency(item.quantity * item.price)}
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.totals}>
              <div className={styles.totalRow}>
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className={styles.totalRow}>
                  <span>Discount</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className={`${styles.totalRow} ${styles.totalRowFinal}`}>
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </Card>

          <Card>
            <h2 className={styles.cardTitle}>Shipment tracking</h2>
            {tracking ? (
              <div className={styles.tracking}>
                <div className={styles.trackingSummary}>
                  <StatusBadge status={tracking.currentStatus} />
                  <span className={styles.trackingMeta}>
                    {tracking.trackingNumber} &middot;{" "}
                    {tracking.courierProvider}
                  </span>
                  {tracking.courierTrackingUrl && (
                    <a
                      href={tracking.courierTrackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.trackingLink}
                    >
                      Track with courier &rarr;
                    </a>
                  )}
                  {tracking.estimatedDelivery && (
                    <span className={styles.trackingMeta}>
                      Estimated delivery:{" "}
                      {formatDate(tracking.estimatedDelivery)}
                    </span>
                  )}
                </div>

                {tracking.events?.length > 0 && (
                  <ul className={styles.timeline}>
                    {tracking.events.map((event, index) => (
                      <li key={index} className={styles.timelineItem}>
                        <span className={styles.timelineDot} />
                        <div>
                          <p className={styles.timelineStatus}>
                            {event.status}
                          </p>
                          {event.description && (
                            <p className={styles.timelineDescription}>
                              {event.description}
                            </p>
                          )}
                          <p className={styles.timelineDate}>
                            {formatDate(event.timestamp)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <p className={styles.muted}>No tracking yet.</p>
            )}
          </Card>
        </div>

        <div className={styles.sidebar}>
          <Card>
            <h2 className={styles.cardTitle}>Customer</h2>
            <div className={styles.infoList}>
              <span>{order.user?.name || "—"}</span>
              <span className={styles.muted}>{order.user?.email || "—"}</span>
              <span className={styles.muted}>{order.user?.phone || "—"}</span>
            </div>
          </Card>

          <Card>
            <h2 className={styles.cardTitle}>Shipping address</h2>
            {order.shippingAddress ? (
              <div className={styles.infoList}>
                <span>{order.shippingAddress.fullName}</span>
                <span className={styles.muted}>
                  {order.shippingAddress.street}
                </span>
                <span className={styles.muted}>
                  {[
                    order.shippingAddress.city,
                    order.shippingAddress.state,
                    order.shippingAddress.zipCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
                <span className={styles.muted}>
                  {order.shippingAddress.country}
                </span>
                {order.shippingAddress.phone && (
                  <span className={styles.muted}>
                    {order.shippingAddress.phone}
                  </span>
                )}
              </div>
            ) : (
              <p className={styles.muted}>—</p>
            )}
          </Card>

          <Card>
            <h2 className={styles.cardTitle}>Payment</h2>
            <div className={styles.infoList}>
              <span className={styles.muted}>{order.paymentMethod || "—"}</span>
              <StatusBadge status={order.paymentStatus} />
              <span className={styles.paymentTotal}>
                {formatCurrency(order.total)}
              </span>
            </div>
          </Card>

          <Card>
            <h2 className={styles.cardTitle}>Delivery Agent</h2>
            {hasDeliveryAgent ? (
              <div className={styles.infoList}>
                <div className={styles.deliveryAgentInfo}>
                  <Truck size={16} />
                  <span>Assigned to driver</span>
                </div>
                {order.deliveryAgent?.name && (
                  <span className={styles.agentNameDisplay}>
                    {order.deliveryAgent.name}
                  </span>
                )}
                {order.deliveryStatus && (
                  <StatusBadge status={order.deliveryStatus} />
                )}
                <div className={styles.agentActions}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setAssignDriverModalOpen(true)}
                    className={styles.reassignBtn}
                  >
                    Reassign Driver
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={handleUnassignClick}
                    loading={unassignAgent.isPending}
                    className={styles.unassignBtn}
                  >
                    Unassign Driver
                  </Button>
                </div>
              </div>
            ) : (
              <div className={styles.infoList}>
                <p className={styles.muted}>No driver assigned</p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setAssignDriverModalOpen(true)}
                  className={styles.assignBtn}
                >
                  <Truck size={16} />
                  Assign Driver
                </Button>
              </div>
            )}
          </Card>

          <Card>
            <h2 className={styles.cardTitle}>Actions</h2>

            <div className={styles.actionBlock}>
              <span className={styles.actionLabel}>Update status</span>
              <Select
                value={statusValue}
                onChange={setStatusValue}
                options={STATUS_OPTIONS}
                placeholder="Select status"
              />
              <p className={styles.actionHint}>
                Marking as Delivered also marks the order as Paid.
              </p>
              <Button
                variant="primary"
                onClick={handleUpdateStatus}
                loading={updateStatus.isPending}
                disabled={!statusValue || statusValue === order.orderStatus}
                fullWidth
              >
                Update Status
              </Button>
            </div>

            <div className={styles.actionBlock}>
              <span className={styles.actionLabel}>Tracking</span>
              <p className={styles.actionHint}>
                Assigning tracking sets the order status to Shipped.
              </p>
              <Button variant="secondary" onClick={openTrackingModal} fullWidth>
                Assign / Update Tracking
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Tracking Modal */}
      <Modal
        isOpen={trackingModalOpen}
        onClose={() => setTrackingModalOpen(false)}
        title="Assign Tracking"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setTrackingModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleTrackingSubmit}
              loading={assignTracking.isPending}
            >
              Save Tracking
            </Button>
          </>
        }
      >
        <form
          className={styles.form}
          onSubmit={handleTrackingSubmit}
          noValidate
        >
          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="trackingNumber">
              Tracking Number
            </label>
            <input
              id="trackingNumber"
              className={styles.input}
              value={trackingForm.trackingNumber}
              onChange={(e) =>
                handleTrackingFieldChange("trackingNumber", e.target.value)
              }
            />
            {trackingErrors.trackingNumber && (
              <span className={styles.fieldError}>
                {trackingErrors.trackingNumber}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="courierProvider">
              Courier Provider
            </label>
            <input
              id="courierProvider"
              className={styles.input}
              value={trackingForm.courierProvider}
              onChange={(e) =>
                handleTrackingFieldChange("courierProvider", e.target.value)
              }
            />
            {trackingErrors.courierProvider && (
              <span className={styles.fieldError}>
                {trackingErrors.courierProvider}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="courierTrackingUrl">
              Courier Tracking URL{" "}
              <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="courierTrackingUrl"
              type="url"
              className={styles.input}
              value={trackingForm.courierTrackingUrl}
              onChange={(e) =>
                handleTrackingFieldChange("courierTrackingUrl", e.target.value)
              }
            />
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="estimatedDelivery">
              Estimated Delivery{" "}
              <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="estimatedDelivery"
              type="date"
              className={styles.input}
              value={trackingForm.estimatedDelivery}
              onChange={(e) =>
                handleTrackingFieldChange("estimatedDelivery", e.target.value)
              }
            />
          </div>
        </form>
      </Modal>

      {/* Assign Driver Modal */}
      <AssignDriverModal
        isOpen={assignDriverModalOpen}
        onClose={() => setAssignDriverModalOpen(false)}
        orderId={id}
        onSuccess={() => {
          refetch();
        }}
      />

      {/* Unassign Driver Confirmation Modal */}
      <UnassignConfirmModal
        isOpen={unassignModalOpen}
        onClose={() => setUnassignModalOpen(false)}
        onConfirm={handleConfirmUnassign}
        agentName={order?.deliveryAgent?.name || "Driver"}
        loading={unassignAgent.isPending}
      />
    </div>
  );
}

export default OrderDetail;
