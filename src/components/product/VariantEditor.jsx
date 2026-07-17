// components/product/VariantEditor.jsx - Updated
import { useState } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import Card from "../common/Card";
import Button from "../common/Button";
import Modal from "../common/Modal";
import ConfirmModal from "../common/ConfirmModal";
import StatusBadge from "../common/StatusBadge";
import { formatCurrency } from "../../utils/formatCurrency";
import {
  useAddVariant,
  useUpdateVariant,
  useDeleteVariant,
} from "../../hooks/useProducts";
import styles from "./VariantEditor.module.css";

const EMPTY_FORM = {
  label: "", // ✅ ADD THIS - the label field
  sku: "",
  price: "",
  stock: "",
  isActive: true,
  attributeRows: [{ key: "", value: "" }],
};

function attributesToEntries(attributes) {
  if (!attributes) return [];
  if (attributes instanceof Map) return Array.from(attributes.entries());
  if (typeof attributes.entries === "function")
    return Array.from(attributes.entries());
  if (typeof attributes === "object") return Object.entries(attributes);
  return [];
}

function VariantEditor({ productId, variants = [] }) {
  const addVariant = useAddVariant();
  const updateVariant = useUpdateVariant();
  const deleteVariant = useDeleteVariant();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const isEditing = Boolean(editingVariant);
  const isSaving = addVariant.isPending || updateVariant.isPending;

  function openAddModal() {
    setEditingVariant(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setErrors({});
    setModalOpen(true);
  }

  function openEditModal(variant) {
    const entries = attributesToEntries(variant.attributes);
    setEditingVariant(variant);
    setForm({
      label: variant.label || "", // ✅ Add label to edit
      sku: variant.sku || "",
      price: variant.price ?? "",
      stock: variant.stock ?? "",
      isActive: variant.isActive !== false,
      attributeRows: entries.length
        ? entries.map(([key, value]) => ({ key, value }))
        : [{ key: "", value: "" }],
    });
    setImageFile(null);
    setErrors({});
    setModalOpen(true);
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateAttributeRow(index, field, value) {
    setForm((prev) => {
      const rows = [...prev.attributeRows];
      rows[index] = { ...rows[index], [field]: value };
      return { ...prev, attributeRows: rows };
    });
  }

  function addAttributeRow() {
    setForm((prev) => ({
      ...prev,
      attributeRows: [...prev.attributeRows, { key: "", value: "" }],
    }));
  }

  function removeAttributeRow(index) {
    setForm((prev) => ({
      ...prev,
      attributeRows: prev.attributeRows.filter((_, i) => i !== index),
    }));
  }

  function validate() {
    const nextErrors = {};
    if (!form.label.trim()) nextErrors.label = "Label is required."; // ✅ Validate label
    if (!form.sku.trim()) nextErrors.sku = "SKU is required.";
    if (form.price === "" || Number(form.price) < 0)
      nextErrors.price = "Enter a valid price.";
    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      nextErrors.stock = "Enter a valid stock quantity.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function buildAttributesObject() {
    const attributes = {};
    form.attributeRows.forEach(({ key, value }) => {
      if (key.trim()) attributes[key.trim()] = value;
    });
    return attributes;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const attributes = buildAttributesObject();

    if (isEditing) {
      updateVariant.mutate(
        {
          id: productId,
          variantId: editingVariant._id,
          body: {
            label: form.label, // ✅ Send label
            sku: form.sku,
            price: Number(form.price),
            stock: Number(form.stock),
            isActive: form.isActive,
            attributes,
          },
        },
        { onSuccess: () => setModalOpen(false) },
      );
      return;
    }

    const formData = new FormData();
    formData.append("label", form.label); // ✅ Send label
    formData.append("sku", form.sku);
    formData.append("price", form.price);
    formData.append("stock", form.stock);
    formData.append("isActive", form.isActive ? "true" : "false");
    formData.append("attributes", JSON.stringify(attributes));
    if (imageFile) formData.append("image", imageFile);

    addVariant.mutate(
      { id: productId, formData },
      { onSuccess: () => setModalOpen(false) },
    );
  }

  function handleDeleteConfirm() {
    deleteVariant.mutate(
      { id: productId, variantId: deleteTarget._id },
      { onSuccess: () => setDeleteTarget(null) },
    );
  }

  return (
    <Card>
      <div className={styles.header}>
        <h2 className={styles.title}>Variants</h2>
        <Button variant="secondary" size="sm" onClick={openAddModal}>
          <Plus size={14} /> Add Variant
        </Button>
      </div>

      {variants.length === 0 ? (
        <p className={styles.muted}>
          No variants yet. Add one to offer size/color options.
        </p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Label</th> {/* ✅ Add Label column */}
                <th>SKU</th>
                <th>Attributes</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {variants.map((variant) => (
                <tr key={variant._id}>
                  <td className={styles.labelCell}>{variant.label || "—"}</td>{" "}
                  {/* ✅ Show label */}
                  <td className={styles.skuCell}>{variant.sku}</td>
                  <td>
                    {attributesToEntries(variant.attributes)
                      .map(([key, value]) => `${key}: ${value}`)
                      .join(", ") || "—"}
                  </td>
                  <td>{formatCurrency(variant.price)}</td>
                  <td>{variant.stock}</td>
                  <td>
                    <StatusBadge
                      status={variant.isActive ? "active" : "inactive"}
                    />
                  </td>
                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => openEditModal(variant)}
                        aria-label="Edit variant"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                        onClick={() => setDeleteTarget(variant)}
                        aria-label="Delete variant"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isEditing ? "Edit Variant" : "Add Variant"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit} loading={isSaving}>
              Save Variant
            </Button>
          </>
        }
      >
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {/* ✅ Add Label Field */}
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="variantLabel">
                Label <span className={styles.required}>*</span>
              </label>
              <input
                id="variantLabel"
                className={styles.input}
                placeholder="e.g., Large, Red, Premium"
                value={form.label}
                onChange={(e) => updateField("label", e.target.value)}
              />
              {errors.label && (
                <span className={styles.fieldError}>{errors.label}</span>
              )}
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="variantSku">
                SKU <span className={styles.required}>*</span>
              </label>
              <input
                id="variantSku"
                className={styles.input}
                placeholder="SKU"
                value={form.sku}
                onChange={(e) => updateField("sku", e.target.value)}
              />
              {errors.sku && (
                <span className={styles.fieldError}>{errors.sku}</span>
              )}
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="variantPrice">
                Price <span className={styles.required}>*</span>
              </label>
              <input
                id="variantPrice"
                type="number"
                min="0"
                className={styles.input}
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
              />
              {errors.price && (
                <span className={styles.fieldError}>{errors.price}</span>
              )}
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="variantStock">
                Stock <span className={styles.required}>*</span>
              </label>
              <input
                id="variantStock"
                type="number"
                min="0"
                className={styles.input}
                value={form.stock}
                onChange={(e) => updateField("stock", e.target.value)}
              />
              {errors.stock && (
                <span className={styles.fieldError}>{errors.stock}</span>
              )}
            </div>
          </div>

          <div className={styles.field}>
            <span className={styles.fieldLabel}>Attributes</span>
            {form.attributeRows.map((row, index) => (
              <div key={index} className={styles.attributeRow}>
                <input
                  className={styles.input}
                  placeholder="Key (e.g. size)"
                  value={row.key}
                  onChange={(e) =>
                    updateAttributeRow(index, "key", e.target.value)
                  }
                />
                <input
                  className={styles.input}
                  placeholder="Value (e.g. Large)"
                  value={row.value}
                  onChange={(e) =>
                    updateAttributeRow(index, "value", e.target.value)
                  }
                />
                <button
                  type="button"
                  className={styles.removeRowButton}
                  onClick={() => removeAttributeRow(index)}
                  aria-label="Remove attribute"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className={styles.addRowButton}
              onClick={addAttributeRow}
            >
              <Plus size={13} /> Add attribute
            </button>
          </div>

          {!isEditing && (
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="variantImage">
                Image <span className={styles.optional}>(optional)</span>
              </label>
              <input
                id="variantImage"
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </div>
          )}

          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => updateField("isActive", e.target.checked)}
            />
            Active
          </label>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete variant?"
        message={`This will permanently delete the "${deleteTarget?.sku}" variant.`}
        confirmLabel="Delete"
        loading={deleteVariant.isPending}
      />
    </Card>
  );
}

export default VariantEditor;
