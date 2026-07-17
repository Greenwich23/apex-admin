import { useState } from "react";
import { Pencil, Trash2, Plus, ImageOff } from "lucide-react";
import PageHeader from "../common/PageHeader";
import SearchInput from "../common/SearchInput";
import DataTable from "../common/DataTable";
import EmptyState from "../common/EmptyState";
import Button from "../common/Button";
import Modal from "../common/Modal";
import ConfirmModal from "../common/ConfirmModal";
import { formatDate } from "../../utils/formatDate";
import styles from "./TaxonomyManager.module.css";

const EMPTY_FORM = { name: "", description: "" };

function TaxonomyManager({
  title,
  subtitle,
  singular,
  plural,
  useList,
  useCreate,
  useUpdate,
  useDelete,
  hasImage = false,
  imageField,
  imageLabel = "Image",
  buildPayload,
}) {
  const { data: items = [], isLoading } = useList();
  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const deleteMutation = useDelete();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const isEditing = Boolean(editingItem);
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const filteredItems = search
    ? items.filter((item) => item.name?.toLowerCase().includes(search.toLowerCase()))
    : items;

  function openCreateModal() {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setFile(null);
    setPreviewUrl(null);
    setErrors({});
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({ name: item.name || "", description: item.description || "" });
    setFile(null);
    setPreviewUrl(null);
    setErrors({});
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }

  function handleFileChange(e) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  function validate() {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Name is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;

    const payload = buildPayload(form, file);

    if (isEditing) {
      updateMutation.mutate(
        { id: editingItem._id, payload },
        { onSuccess: closeModal }
      );
    } else {
      createMutation.mutate(payload, { onSuccess: closeModal });
    }
  }

  function handleDeleteConfirm() {
    deleteMutation.mutate(deleteTarget._id, {
      onSuccess: () => setDeleteTarget(null),
    });
  }

  const columns = [];

  if (hasImage) {
    columns.push({
      key: "image",
      header: imageLabel,
      width: 56,
      render: (item) => (
        <div className={styles.thumb}>
          {item[imageField] ? (
            <img src={item[imageField]} alt={item.name} />
          ) : (
            <ImageOff size={16} />
          )}
        </div>
      ),
    });
  }

  columns.push(
    {
      key: "name",
      header: "Name",
      render: (item) => <strong>{item.name}</strong>,
    },
    {
      key: "description",
      header: "Description",
      render: (item) => (
        <span className={styles.description}>{item.description || "—"}</span>
      ),
    },
    {
      key: "createdAt",
      header: "Created",
      render: (item) => formatDate(item.createdAt),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (item) => (
        <div className={styles.actionsCell}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => openEditModal(item)}
            aria-label={`Edit ${item.name}`}
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.iconButtonDanger}`}
            onClick={() => setDeleteTarget(item)}
            aria-label={`Delete ${item.name}`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    }
  );

  return (
    <div className={styles.page}>
      <PageHeader
        title={title}
        subtitle={subtitle}
        count={`${items.length} ${plural}`}
        actions={
          <Button variant="primary" onClick={openCreateModal}>
            <Plus size={16} /> Add {singular}
          </Button>
        }
      />

      <div className={styles.searchWrap}>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={`Search ${plural}...`}
        />
      </div>

      <DataTable
        columns={columns}
        data={filteredItems}
        loading={isLoading}
        emptyState={
          <EmptyState
            title={search ? `No ${plural} match your search` : `No ${plural} yet`}
            description={!search && `Get started by adding your first ${singular.toLowerCase()}.`}
            action={
              !search && (
                <Button variant="primary" onClick={openCreateModal}>
                  <Plus size={16} /> Add {singular}
                </Button>
              )
            }
          />
        }
      />

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={isEditing ? `Edit ${singular}` : `Add ${singular}`}
        footer={
          <>
            <Button variant="secondary" onClick={closeModal}>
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
            <label className={styles.fieldLabel} htmlFor="taxonomyName">
              Name
            </label>
            <input
              id="taxonomyName"
              className={styles.input}
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            />
            {errors.name && <span className={styles.fieldError}>{errors.name}</span>}
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="taxonomyDescription">
              Description <span className={styles.optional}>(optional)</span>
            </label>
            <textarea
              id="taxonomyDescription"
              className={styles.textarea}
              rows={3}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            />
          </div>

          {hasImage && (
            <div className={styles.field}>
              <label className={styles.fieldLabel}>
                {imageLabel} <span className={styles.optional}>(optional)</span>
              </label>

              {(previewUrl || (isEditing && editingItem?.[imageField])) && (
                <div className={styles.imagePreview}>
                  <img src={previewUrl || editingItem[imageField]} alt="" />
                </div>
              )}

              <label className={styles.fileInputLabel}>
                {previewUrl ? "Change file" : `Upload ${imageLabel.toLowerCase()}`}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className={styles.fileInput}
                />
              </label>
            </div>
          )}
        </div>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title={`Delete ${singular.toLowerCase()}?`}
        message={`This will permanently delete "${deleteTarget?.name}". This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}

export default TaxonomyManager;
