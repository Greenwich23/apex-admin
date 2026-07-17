// pages/admin/returns/ReturnsList.jsx
import { useState } from "react";
import {
  RotateCcw,
  Package,
  DollarSign,
  Truck,
  User,
  Phone,
  CheckCircle,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import FilterBar from "../../components/common/FilterBar";
import Select from "../../components/common/Select";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import Drawer from "../../components/common/Drawer";
import Modal from "../../components/common/Modal";
import {
  useReturns,
  useResolveReturn,
  useProcessRefund,
  useAssignPickupAgent,
} from "../../hooks/useReturns";
import { useDeliveryAgents } from "../../hooks/useDeliveryAgents";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import styles from "./ReturnsList.module.css";
import { toast } from "react-toastify";

const FILTER_STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "refunded", label: "Refunded" },
  { value: "completed", label: "Completed" },
];

const RESOLVE_STATUS_OPTIONS = [
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "returned", label: "Returned" },
  { value: "completed", label: "Completed" },
];

const LIMIT = 20;

function getOrderRef(order) {
  const id = typeof order === "string" ? order : order?.orderNumber;
  return id;
}

function ReturnsList() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [activeReturn, setActiveReturn] = useState(null);
  const [resolveStatus, setResolveStatus] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [noteError, setNoteError] = useState("");

  // ✅ Refund Modal State
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState(0);
  const [refundNote, setRefundNote] = useState("");
  const [isProcessingRefund, setIsProcessingRefund] = useState(false);

  // ✅ Assign Driver Modal State
  const [assignDriverModalOpen, setAssignDriverModalOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);

  const filters = { page, limit: LIMIT, status };
  const { data, isLoading, refetch } = useReturns(filters);
  const resolveMutation = useResolveReturn();
  const processRefund = useProcessRefund();
  const assignPickup = useAssignPickupAgent();

  // ✅ Fetch active delivery agents for assignment
  const { data: agentsData, isLoading: agentsLoading } = useDeliveryAgents({
    status: "active",
    limit: 100,
  });
  const agents = agentsData?.data?.agents || [];

  const returns = data?.data?.returns || [];
  const pagination = data?.data?.pagination || { total: 0, page: 1, pages: 1 };

  function handleStatusChange(value) {
    setStatus(value);
    setPage(1);
  }

  function openDrawer(returnRequest) {
    setActiveReturn(returnRequest);
    setResolveStatus(
      ["approved", "rejected", "completed"].includes(returnRequest.status)
        ? returnRequest.status
        : "approved",
    );
    setAdminNote(returnRequest.adminNote || "");
    setNoteError("");
    setSelectedAgent("");

    // ✅ Calculate refund amount from selected items using order prices
    const total = calculateRefundAmount(returnRequest);
    setRefundAmount(total);
  }

  // ✅ Helper to calculate refund amount from selected items ONLY
  function calculateRefundAmount(returnRequest) {
    if (!returnRequest?.items || returnRequest.items.length === 0) return 0;
    if (!returnRequest?.order?.items || returnRequest.order.items.length === 0)
      return 0;

    const orderPriceMap = {};
    returnRequest.order.items.forEach((orderItem) => {
      const productId = orderItem.product?._id || orderItem.product;
      if (productId) {
        orderPriceMap[productId.toString()] = orderItem.price || 0;
      }
    });

    let total = 0;
    returnRequest.items.forEach((item) => {
      const productId = item.product?._id || item.product;
      const itemPrice = orderPriceMap[productId?.toString()] || 0;
      total += itemPrice * (item.quantity || 1);
    });

    return total;
  }

  // ✅ Get the original order total
  function getOrderTotal(returnRequest) {
    return returnRequest?.order?.total || 0;
  }

  // ✅ Get total of selected items with their prices
  function getSelectedItemsTotal(returnRequest) {
    if (!returnRequest?.items) return 0;
    if (!returnRequest?.order?.items) return 0;

    const orderPriceMap = {};
    returnRequest.order.items.forEach((orderItem) => {
      const productId = orderItem.product?._id || orderItem.product;
      if (productId) {
        orderPriceMap[productId.toString()] = orderItem.price || 0;
      }
    });

    let total = 0;
    returnRequest.items.forEach((item) => {
      const productId = item.product?._id || item.product;
      const itemPrice = orderPriceMap[productId?.toString()] || 0;
      total += itemPrice * (item.quantity || 1);
    });

    return total;
  }

  // ✅ Get item price from order
  function getItemPrice(returnItem, order) {
    if (!order?.items || order.items.length === 0) return 0;

    const productId = returnItem.product?._id || returnItem.product;
    const orderItem = order.items.find((oi) => {
      const oiProductId = oi.product?._id || oi.product;
      return oiProductId?.toString() === productId?.toString();
    });

    return orderItem?.price || 0;
  }

  function closeDrawer() {
    setActiveReturn(null);
    setAssignDriverModalOpen(false);
    setSelectedAgent("");
  }

  // ✅ Handle Assign Driver
  const handleAssignDriver = async () => {
    if (!selectedAgent) {
      toast.error("Please select a delivery agent");
      return;
    }

    setIsAssigning(true);
    try {
      await assignPickup.mutateAsync({
        returnRequestId: activeReturn._id,
        agentId: selectedAgent,
      });

      setAssignDriverModalOpen(false);
      setSelectedAgent("");
      setIsAssigning(false);
      refetch();
      toast.success("Pickup agent assigned successfully!");
    } catch (error) {
      console.error("Error assigning driver:", error);
      setIsAssigning(false);
    }
  };

  // ✅ Open Refund Modal
  const handleOpenRefundModal = () => {
    if (!activeReturn) return;

    if (!["approved", "received", "returned"].includes(activeReturn.status)) {
      resolveMutation.mutate(
        {
          id: activeReturn._id,
          body: { status: "approved", adminNote: "Auto-approved for refund" },
        },
        {
          onSuccess: () => {
            const total = calculateRefundAmount(activeReturn);
            setRefundAmount(total);
            setRefundModalOpen(true);
            refetch();
          },
        },
      );
      return;
    }

    const total = calculateRefundAmount(activeReturn);
    setRefundAmount(total);
    setRefundModalOpen(true);
  };

  // ✅ Handle refund processing
  const handleProcessRefund = async () => {
    if (!activeReturn) return;

    setIsProcessingRefund(true);
    try {
      await processRefund.mutateAsync({
        returnRequestId: activeReturn._id,
        refundAmount: refundAmount,
        adminNote: refundNote || adminNote,
      });

      setRefundModalOpen(false);
      setRefundNote("");
      setIsProcessingRefund(false);
      refetch();
      closeDrawer();
    } catch (error) {
      console.error("Refund error:", error);
      setIsProcessingRefund(false);
    }
  };

  // ✅ Resolve submit
  function handleResolveSubmit() {
    if (resolveStatus === "rejected" && !adminNote.trim()) {
      setNoteError("A note is required when rejecting a return.");
      return;
    }
    setNoteError("");

    resolveMutation.mutate(
      {
        id: activeReturn._id,
        body: {
          status: resolveStatus,
          adminNote: adminNote.trim() || undefined,
        },
      },
      { onSuccess: closeDrawer },
    );
  }

  const columns = [
    {
      key: "ref",
      header: "Order Ref",
      render: (returnRequest) => (
        <span className={styles.orderRef}>
          {getOrderRef(returnRequest.order)}
        </span>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (returnRequest) => returnRequest.user?.name || "—",
    },
    {
      key: "reason",
      header: "Reason",
      render: (returnRequest) => (
        <span className={styles.reason}>{returnRequest.reason}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (returnRequest) => <StatusBadge status={returnRequest.status} />,
    },
    {
      key: "requested",
      header: "Requested",
      render: (returnRequest) => formatDate(returnRequest.createdAt),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (returnRequest) => (
        <button
          type="button"
          className={styles.reviewLink}
          onClick={(e) => {
            e.stopPropagation();
            openDrawer(returnRequest);
          }}
        >
          Review
        </button>
      ),
    },
  ];

  // ✅ Get refund amount from selected items
  const refundAmountDisplay = calculateRefundAmount(activeReturn);
  const selectedItemsTotal = getSelectedItemsTotal(activeReturn);
  const orderTotal = getOrderTotal(activeReturn);

  // ✅ Check if return can be refunded
  const canRefund =
    activeReturn &&
    ["approved", "received", "returned"].includes(activeReturn.status);

  // ✅ Check if return has pickup agent assigned
  const hasPickupAgent = activeReturn?.pickupAgent;
  const isPickupAssigned = activeReturn?.status === "pickup_assigned";

  return (
    <div className={styles.page}>
      <PageHeader
        title="Returns"
        subtitle="Review and resolve return requests"
        count={`${pagination.total} returns`}
      />

      <FilterBar>
        <Select
          label="Status"
          value={status}
          onChange={handleStatusChange}
          placeholder="All statuses"
          options={FILTER_STATUS_OPTIONS}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={returns}
        loading={isLoading}
        onRowClick={openDrawer}
        emptyState={
          <EmptyState
            icon={<RotateCcw size={24} />}
            title="No return requests found"
            description="Return requests from customers will appear here."
          />
        }
      />

      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        total={pagination.total}
        onPageChange={setPage}
      />

      {/* ✅ Drawer */}
      <Drawer
        isOpen={!!activeReturn}
        onClose={closeDrawer}
        title="Review Return"
        width={480}
      >
        {activeReturn && (
          <div className={styles.drawerContent}>
            <div className={styles.summaryRow}>
              <div>
                <span className={styles.summaryLabel}>Order</span>
                <p className={styles.summaryValue}>
                  {getOrderRef(activeReturn.order)}
                </p>
              </div>
              <div>
                <span className={styles.summaryLabel}>Customer</span>
                <p className={styles.summaryValue}>
                  {activeReturn.user?.name || "—"}
                </p>
                <p className={styles.muted}>{activeReturn.user?.email || ""}</p>
              </div>
              <StatusBadge status={activeReturn.status} />
            </div>

            {/* ✅ Pickup Agent Info */}
            {(hasPickupAgent || isPickupAssigned) && (
              <div className={styles.pickupInfo}>
                <h4>📦 Pickup Agent</h4>
                <div className={styles.pickupAgentCard}>
                  <div className={styles.pickupAgentAvatar}>
                    {activeReturn.pickupAgent?.photo ? (
                      <img src={activeReturn.pickupAgent.photo} alt="Agent" />
                    ) : (
                      <User size={24} />
                    )}
                  </div>
                  <div>
                    <p className={styles.pickupAgentName}>
                      {activeReturn.pickupAgent?.name || "Assigned"}
                    </p>
                    <p className={styles.pickupAgentPhone}>
                      <Phone size={14} />{" "}
                      {activeReturn.pickupAgent?.phone || "N/A"}
                    </p>
                    <StatusBadge status="assigned" />
                  </div>
                </div>
              </div>
            )}

            {/* ✅ Order and Refund Summary */}
            <div className={styles.orderTotalSection}>
              <div className={styles.orderTotalRow}>
                <span className={styles.orderTotalLabel}>Order Total</span>
                <span className={styles.orderTotalValue}>
                  {formatCurrency(orderTotal)}
                </span>
              </div>
              <div className={styles.orderTotalRow}>
                <span className={styles.orderTotalLabel}>
                  Selected Items Total
                </span>
                <span className={styles.selectedItemsTotal}>
                  {formatCurrency(selectedItemsTotal)}
                </span>
              </div>
              <div className={styles.orderTotalDivider}></div>
              <div className={styles.orderTotalRow}>
                <span className={styles.orderTotalLabel}>Refund Amount</span>
                <span className={styles.refundTotalValue}>
                  {formatCurrency(refundAmountDisplay)}
                </span>
              </div>
              {orderTotal > selectedItemsTotal && (
                <div className={styles.orderTotalNote}>
                  <span>
                    ℹ️ Customer is returning items worth{" "}
                    {formatCurrency(selectedItemsTotal)} out of{" "}
                    {formatCurrency(orderTotal)}
                  </span>
                </div>
              )}
            </div>

            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>Reason</h3>
              <p className={styles.reasonText}>{activeReturn.reason}</p>
            </div>

            {activeReturn.items?.length > 0 && activeReturn.order?.items && (
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Items Being Returned</h3>
                <div className={styles.items}>
                  {activeReturn.items.map((item, index) => {
                    const itemPrice = getItemPrice(item, activeReturn.order);
                    const itemTotal = itemPrice * (item.quantity || 1);
                    const productName =
                      item.product?.name ||
                      activeReturn.order.items.find(
                        (oi) =>
                          (oi.product?._id || oi.product)?.toString() ===
                          (item.product?._id || item.product)?.toString(),
                      )?.product?.name ||
                      "Unknown product";

                    return (
                      <div key={index} className={styles.itemRow}>
                        <div className={styles.itemThumb}>
                          {item.product?.images?.[0]?.url ? (
                            <img
                              src={item.product.images[0].url}
                              alt={productName}
                            />
                          ) : (
                            <Package size={18} />
                          )}
                        </div>
                        <div className={styles.itemDetails}>
                          <span className={styles.itemName}>{productName}</span>
                          <span className={styles.itemMeta}>
                            {formatCurrency(itemPrice)} × {item.quantity}
                          </span>
                        </div>
                        <span className={styles.itemTotal}>
                          {formatCurrency(itemTotal)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeReturn.adminNote && (
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Existing note</h3>
                <p className={styles.reasonText}>{activeReturn.adminNote}</p>
              </div>
            )}

            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>Resolve</h3>

              <div className={styles.field}>
                <label className={styles.fieldLabel}>Status</label>
                <Select
                  value={resolveStatus}
                  onChange={setResolveStatus}
                  options={RESOLVE_STATUS_OPTIONS}
                  placeholder="Select status"
                />
              </div>

              <div className={styles.field}>
                <label className={styles.fieldLabel} htmlFor="adminNote">
                  Admin Note{" "}
                  {resolveStatus === "rejected" ? (
                    <span className={styles.required}>(required)</span>
                  ) : (
                    <span className={styles.optional}>(optional)</span>
                  )}
                </label>
                <textarea
                  id="adminNote"
                  className={styles.textarea}
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                />
                {noteError && (
                  <span className={styles.fieldError}>{noteError}</span>
                )}
              </div>

              <div className={styles.actionButtons}>
                <Button
                  variant="secondary"
                  onClick={handleResolveSubmit}
                  loading={resolveMutation.isPending}
                  fullWidth
                >
                  Update Status
                </Button>

                {/* ✅ Assign Driver Button - Only for approved returns without agent */}
                {activeReturn.status === "approved" && !hasPickupAgent && (
                  <Button
                    variant="primary"
                    onClick={() => setAssignDriverModalOpen(true)}
                    className={styles.assignDriverBtn}
                    fullWidth
                  >
                    <Truck size={16} />
                    Assign Driver for Pickup
                  </Button>
                )}

                {/* ✅ Process Refund Button - Only if not already refunded */}
                {activeReturn.status !== "refunded" && (
                  <Button
                    variant="primary"
                    onClick={handleOpenRefundModal}
                    className={styles.refundButton}
                    fullWidth
                    disabled={!canRefund && activeReturn.status !== "refunded"}
                  >
                    <DollarSign size={16} />
                    {activeReturn.status === "approved" ||
                    activeReturn.status === "received" ||
                    activeReturn.status === "returned"
                      ? "Process Refund"
                      : "Approve & Refund"}
                  </Button>
                )}

                {activeReturn.status === "refunded" && (
                  <div className={styles.refundedBadge}>
                    ✅ Already Refunded
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* ✅ Assign Driver Modal */}
      <Modal
        isOpen={assignDriverModalOpen}
        onClose={() => {
          setAssignDriverModalOpen(false);
          setSelectedAgent("");
        }}
        title="Assign Pickup Driver"
        size="md"
        footer={
          <div className={styles.modalFooter}>
            <Button
              variant="secondary"
              onClick={() => {
                setAssignDriverModalOpen(false);
                setSelectedAgent("");
              }}
              disabled={isAssigning}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAssignDriver}
              loading={isAssigning}
              disabled={isAssigning || !selectedAgent}
            >
              {isAssigning ? "Assigning..." : "Assign Driver"}
            </Button>
          </div>
        }
      >
        <div className={styles.assignDriverModal}>
          <p className={styles.modalSubtitle}>
            Select a delivery agent to pick up the return items from the
            customer.
          </p>

          {agentsLoading ? (
            <div className={styles.loadingState}>
              <div className={styles.spinner}></div>
              <p>Loading available agents...</p>
            </div>
          ) : agents.length === 0 ? (
            <div className={styles.noAgents}>
              <Truck size={48} />
              <h4>No Active Delivery Agents</h4>
              <p>You need to add at least one active delivery agent.</p>
            </div>
          ) : (
            <div className={styles.agentList}>
              {agents.map((agent) => (
                <div
                  key={agent._id}
                  className={`${styles.agentCard} ${
                    selectedAgent === agent._id ? styles.agentSelected : ""
                  }`}
                  onClick={() => setSelectedAgent(agent._id)}
                >
                  <div className={styles.agentInfo}>
                    <div className={styles.agentAvatar}>
                      {agent.photo ? (
                        <img src={agent.photo} alt={agent.name} />
                      ) : (
                        <span>{agent.name?.charAt(0) || "D"}</span>
                      )}
                    </div>
                    <div>
                      <p className={styles.agentName}>{agent.name}</p>
                      <p className={styles.agentDetails}>
                        {agent.vehicleType?.toUpperCase() || "No vehicle"} •{" "}
                        {agent.phone}
                      </p>
                      <p className={styles.agentStats}>
                        📦 {agent.totalDeliveries || 0} deliveries
                      </p>
                    </div>
                  </div>
                  {selectedAgent === agent._id && (
                    <div className={styles.agentCheck}>
                      <CheckCircle size={20} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* ✅ Refund Modal */}
      <Modal
        isOpen={refundModalOpen}
        onClose={() => {
          setRefundModalOpen(false);
          setRefundNote("");
        }}
        title="💰 Process Refund"
        size="md"
        footer={
          <div className={styles.modalFooter}>
            <Button
              variant="secondary"
              onClick={() => {
                setRefundModalOpen(false);
                setRefundNote("");
              }}
              disabled={isProcessingRefund}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleProcessRefund}
              loading={isProcessingRefund}
              disabled={isProcessingRefund}
            >
              {isProcessingRefund ? "Processing..." : "Process Refund"}
            </Button>
          </div>
        }
      >
        <div className={styles.refundModal}>
          <div className={styles.refundInfo}>
            <p>
              <strong>Return ID:</strong> #
              {activeReturn?._id?.slice(-8).toUpperCase()}
            </p>
            <p>
              <strong>Customer:</strong> {activeReturn?.user?.name}
            </p>
            <p>
              <strong>Order:</strong> #{getOrderRef(activeReturn?.order)}
            </p>
          </div>

          <div className={styles.refundSummary}>
            <div className={styles.refundSummaryRow}>
              <span>Items Being Returned</span>
              <span>{formatCurrency(selectedItemsTotal || 0)}</span>
            </div>
            {orderTotal > selectedItemsTotal && (
              <div
                className={styles.refundSummaryRow}
                style={{ color: "#6b7280", fontSize: "13px" }}
              >
                <span>Items Not Returned</span>
                <span>
                  {formatCurrency(
                    (orderTotal || 0) - (selectedItemsTotal || 0),
                  )}
                </span>
              </div>
            )}
            <div className={styles.refundSummaryRow}>
              <span>Previous Refund</span>
              <span>
                {activeReturn?.refundAmount > 0
                  ? formatCurrency(activeReturn.refundAmount)
                  : "—"}
              </span>
            </div>
            <div className={styles.refundSummaryDivider}></div>
            <div
              className={`${styles.refundSummaryRow} ${styles.refundSummaryTotal}`}
            >
              <span>Refund Amount</span>
              <span>{formatCurrency(refundAmount || 0)}</span>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>
              Refund Amount (₦)
              <span className={styles.helperText}>
                Adjust if needed (partial refund, restocking fee, etc.)
              </span>
            </label>
            <input
              type="number"
              className={styles.input}
              value={refundAmount}
              onChange={(e) => setRefundAmount(Number(e.target.value))}
              min={0}
              max={selectedItemsTotal || 0}
              step={100}
            />
            <div className={styles.amountRange}>
              <span>Min: ₦0</span>
              <span>Max: {formatCurrency(selectedItemsTotal || 0)}</span>
            </div>
            {refundAmount < selectedItemsTotal && selectedItemsTotal > 0 && (
              <div className={styles.partialRefundNote}>
                ⚠️ Partial refund:{" "}
                {formatCurrency(selectedItemsTotal - refundAmount)} will not be
                refunded.
              </div>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Refund Note (optional)</label>
            <textarea
              className={styles.textarea}
              value={refundNote}
              onChange={(e) => setRefundNote(e.target.value)}
              placeholder="Add any notes about this refund..."
              rows={3}
            />
          </div>

          <div className={styles.refundWarning}>
            <p>
              ⚠️ This will process a refund of{" "}
              <strong>{formatCurrency(refundAmount)}</strong> to the customer.
            </p>
            <p className={styles.warningNote}>
              The refund will be credited back to their original payment method.
            </p>
            {refundAmount < selectedItemsTotal && selectedItemsTotal > 0 && (
              <p
                className={styles.warningNote}
                style={{ color: "#92400e", marginTop: "8px" }}
              >
                Note: This is a partial refund.{" "}
                {formatCurrency(selectedItemsTotal - refundAmount)} is not being
                refunded.
              </p>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ReturnsList;
