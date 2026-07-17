import { useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  ToggleLeft,
  ToggleRight,
  Ticket,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import FilterBar from "../../components/common/FilterBar";
import Select from "../../components/common/Select";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import ConfirmModal from "../../components/common/ConfirmModal";
import {
  useCoupons,
  useCreateCoupon,
  useUpdateCoupon,
  useToggleCoupon,
  useDeleteCoupon,
} from "../../hooks/useCoupons";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import styles from "./CouponList.module.css";

const STATUS_OPTIONS = [
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

const TYPE_OPTIONS = [
  { value: "percentage", label: "Percentage" },
  { value: "fixed", label: "Fixed" },
];

const LIMIT = 20;

const EMPTY_FORM = {
  code: "",
  type: "percentage",
  value: "",
  expiresAt: "",
  isFirstTimeOnly: false,
  isActive: true,
  usageLimit: "",
  perUserLimit: "",
  minPurchase: "",
};

function isExpired(expiresAt) {
  return expiresAt && new Date(expiresAt) < new Date();
}

function validate(form) {
  const errors = {};
  if (!form.code.trim()) errors.code = "Code is required.";

  if (form.value === "" || Number(form.value) < 0) {
    errors.value = "Enter a valid value.";
  } else if (form.type === "percentage" && Number(form.value) > 100) {
    errors.value = "Percentage cannot exceed 100.";
  }

  if (!form.expiresAt) {
    errors.expiresAt = "Expiry date is required.";
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (new Date(form.expiresAt) <= today) {
      errors.expiresAt = "Expiry date must be in the future.";
    }
  }

  if (
    form.usageLimit !== "" &&
    (!Number.isInteger(Number(form.usageLimit)) || Number(form.usageLimit) < 1)
  ) {
    errors.usageLimit = "Enter a valid usage limit.";
  }

  if (
    form.perUserLimit !== "" &&
    (!Number.isInteger(Number(form.perUserLimit)) ||
      Number(form.perUserLimit) < 1)
  ) {
    errors.perUserLimit = "Enter a valid per-user limit.";
  }

  if (form.minPurchase !== "" && Number(form.minPurchase) < 0) {
    errors.minPurchase = "Enter a valid minimum purchase.";
  }

  return errors;
}

function buildPayload(form) {
  const payload = {
    code: form.code.trim().toUpperCase(),
    type: form.type,
    value: Number(form.value),
    expiresAt: form.expiresAt,
    isActive: form.isActive,
    isFirstTimeOnly: form.isFirstTimeOnly,
  };
  if (form.usageLimit !== "") payload.usageLimit = Number(form.usageLimit);
  if (form.perUserLimit !== "")
    payload.perUserLimit = Number(form.perUserLimit);
  if (form.minPurchase !== "") payload.minPurchase = Number(form.minPurchase);
  return payload;
}

function CouponList() {
  const [isActive, setIsActive] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filters = { page, limit: LIMIT, isActive };
  const { data, isLoading } = useCoupons(filters);
  const createMutation = useCreateCoupon();
  const updateMutation = useUpdateCoupon();
  const toggleMutation = useToggleCoupon();
  const deleteMutation = useDeleteCoupon();

  const coupons = data?.data?.coupons || [];
  const pagination = data?.data?.pagination || { total: 0, page: 1, pages: 1 };
  const isEditing = Boolean(editingCoupon);
  const isSaving = createMutation.isPending || updateMutation.isPending;

  function handleStatusChange(value) {
    setIsActive(value);
    setPage(1);
  }

  function openCreateModal() {
    setEditingCoupon(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
  }

  function openEditModal(coupon) {
    setEditingCoupon(coupon);
    setForm({
      code: coupon.code || "",
      type: coupon.type || "percentage",
      value: coupon.value ?? "",
      expiresAt: coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : "",
      isFirstTimeOnly: !!coupon.isFirstTimeOnly,
      isActive: coupon.isActive !== false,
      usageLimit: coupon.usageLimit ?? "",
      perUserLimit: coupon.perUserLimit ?? "",
      minPurchase: coupon.minPurchase ?? "",
    });
    setErrors({});
    setModalOpen(true);
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit() {
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload = buildPayload(form);

    if (isEditing) {
      updateMutation.mutate(
        { id: editingCoupon._id, body: payload },
        { onSuccess: () => setModalOpen(false) },
      );
    } else {
      createMutation.mutate(payload, { onSuccess: () => setModalOpen(false) });
    }
  }

  function handleDeleteConfirm() {
    deleteMutation.mutate(deleteTarget._id, {
      onSuccess: () => setDeleteTarget(null),
    });
  }

  const columns = [
    {
      key: "code",
      header: "Code",
      render: (coupon) => <span className={styles.code}>{coupon.code}</span>,
    },
    {
      key: "type",
      header: "Type",
      render: (coupon) => (
        <StatusBadge
          status={coupon.type === "percentage" ? "Percentage" : "Fixed"}
          variant="neutral"
        />
      ),
    },
    {
      key: "value",
      header: "Value",
      render: (coupon) =>
        coupon.type === "percentage"
          ? `${coupon.value}%`
          : formatCurrency(coupon.value),
    },
    {
      key: "usage",
      header: "Usage",
      render: (coupon) =>
        `${coupon.usedCount ?? 0}/${coupon.usageLimit ?? "∞"}`,
    },
    {
      key: "expires",
      header: "Expires",
      render: (coupon) =>
        isExpired(coupon.expiresAt) ? (
          <span className={styles.expired}>Expired</span>
        ) : (
          formatDate(coupon.expiresAt)
        ),
    },
    {
      key: "status",
      header: "Status",
      render: (coupon) => (
        <StatusBadge status={coupon.isActive ? "active" : "inactive"} />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (coupon) => (
        <div className={styles.actionsCell}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => toggleMutation.mutate(coupon._id)}
            aria-label={
              coupon.isActive ? "Deactivate coupon" : "Activate coupon"
            }
            title={coupon.isActive ? "Deactivate" : "Activate"}
          >
            {coupon.isActive ? (
              <ToggleRight size={16} className={styles.toggleOn} />
            ) : (
              <ToggleLeft size={16} />
            )}
          </button>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => openEditModal(coupon)}
            aria-label="Edit coupon"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.iconButtonDanger}`}
            onClick={() => setDeleteTarget(coupon)}
            aria-label="Delete coupon"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <PageHeader
        title="Coupons"
        subtitle="Create and manage discount codes"
        count={`${pagination.total} coupons`}
        actions={
          <Button variant="primary" onClick={openCreateModal}>
            <Plus size={16} /> Create Coupon
          </Button>
        }
      />

      <FilterBar>
        <Select
          label="Status"
          value={isActive}
          onChange={handleStatusChange}
          placeholder="All statuses"
          options={STATUS_OPTIONS}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={coupons}
        loading={isLoading}
        emptyState={
          <EmptyState
            icon={<Ticket size={24} />}
            title="No coupons found"
            description="Create a coupon to offer discounts to your customers."
            action={
              <Button variant="primary" onClick={openCreateModal}>
                <Plus size={16} /> Create Coupon
              </Button>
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

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isEditing ? "Edit Coupon" : "Create Coupon"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit} loading={isSaving}>
              Save
            </Button>
          </>
        }
      >
        <div className={styles.form}>
          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="code">
              Code
            </label>
            <input
              id="code"
              className={styles.input}
              value={form.code}
              onChange={(e) => updateField("code", e.target.value)}
              placeholder="e.g. SAVE20"
            />
            {errors.code && (
              <span className={styles.fieldError}>{errors.code}</span>
            )}
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Type</label>
              <Select
                value={form.type}
                onChange={(v) => updateField("type", v)}
                options={TYPE_OPTIONS}
                placeholder="Select type"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="value">
                Value {form.type === "percentage" ? "(%)" : "(NGN)"}
              </label>
              <input
                id="value"
                type="number"
                min="0"
                className={styles.input}
                value={form.value}
                onChange={(e) => updateField("value", e.target.value)}
              />
              {errors.value && (
                <span className={styles.fieldError}>{errors.value}</span>
              )}
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="expiresAt">
              Expires
            </label>
            <input
              id="expiresAt"
              type="date"
              className={styles.input}
              value={form.expiresAt}
              onChange={(e) => updateField("expiresAt", e.target.value)}
            />
            {errors.expiresAt && (
              <span className={styles.fieldError}>{errors.expiresAt}</span>
            )}
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="usageLimit">
                Usage Limit <span className={styles.optional}>(optional)</span>
              </label>
              <input
                id="usageLimit"
                type="number"
                min="1"
                className={styles.input}
                value={form.usageLimit}
                onChange={(e) => updateField("usageLimit", e.target.value)}
              />
              {errors.usageLimit && (
                <span className={styles.fieldError}>{errors.usageLimit}</span>
              )}
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="perUserLimit">
                Per-User Limit{" "}
                <span className={styles.optional}>(optional)</span>
              </label>
              <input
                id="perUserLimit"
                type="number"
                min="1"
                className={styles.input}
                value={form.perUserLimit}
                onChange={(e) => updateField("perUserLimit", e.target.value)}
              />
              {errors.perUserLimit && (
                <span className={styles.fieldError}>{errors.perUserLimit}</span>
              )}
            </div>
          </div>

          <div className={styles.field}></div>

          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={form.isFirstTimeOnly}
              onChange={(e) => updateField("isFirstTimeOnly", e.target.checked)}
            />
            First-time customers only
          </label>

          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => updateField("isActive", e.target.checked)}
            />
            Active
          </label>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete coupon?"
        message={`This will permanently delete the code "${deleteTarget?.code}". This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}

export default CouponList;
