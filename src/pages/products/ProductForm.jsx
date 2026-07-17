// pages/admin/products/ProductForm.jsx - Updated with fixes
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Package, Plus, Star, X } from "lucide-react";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Select from "../../components/common/Select";
import EmptyState from "../../components/common/EmptyState";
import ConfirmModal from "../../components/common/ConfirmModal";
import { SkeletonText } from "../../components/common/Skeleton";
import VariantEditor from "../../components/product/VariantEditor";
import {
  useProduct,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProductImage,
} from "../../hooks/useProducts";
import {
  useCategoryOptions,
  useBrandOptions,
  useSportOptions,
  useFitnessGoalOptions,
} from "../../hooks/useCatalogOptions";
import { buildProductFormData } from "../../api/product.api";
import styles from "./ProductForm.module.css";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  discountPrice: "",
  stock: "",
  sku: "",
  category: "",
  brand: "",
  material: "",
  isFeatured: false,
  sportsType: [],
  fitnessGoals: [],
  tags: [],
  specifications: [],
  dimensions: { length: "", width: "", height: "", unit: "cm" },
  weight: { value: "", unit: "kg" },
};

const MAX_IMAGES = 10;

function ProductForm() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const { data, isLoading, isError } = useProduct(id);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteImage = useDeleteProductImage();

  const { data: categoryOptions = [] } = useCategoryOptions();
  const { data: brandOptions = [] } = useBrandOptions();
  const { data: sportOptions = [] } = useSportOptions();
  const { data: fitnessGoalOptions = [] } = useFitnessGoalOptions();

  const product = data?.data?.product;
  const variants = data?.data?.variants || [];

  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [tagInput, setTagInput] = useState("");
  const [newFiles, setNewFiles] = useState([]);
  const [imageToDelete, setImageToDelete] = useState(null);

  const prefilledIdRef = useRef(null);
  const inputRefs = useRef({});
  const formRef = useRef(null);

  useEffect(() => {
    if (!isEditMode || !product) return;
    if (prefilledIdRef.current === id) return;
    prefilledIdRef.current = id;

    setFormValues({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      discountPrice: product.discountPrice ?? "",
      stock: product.stock ?? "",
      sku: product.sku || "",
      category: product.category?._id || "",
      brand: product.brand?._id || "",
      material: product.material || "",
      isFeatured: !!product.isFeatured,
      sportsType: (product.sportsType || []).map((s) => s._id),
      fitnessGoals: (product.fitnessGoals || []).map((f) => f._id),
      tags: product.tags || [],
      specifications: product.specifications || [],
      dimensions: {
        length: product.dimensions?.length ?? "",
        width: product.dimensions?.width ?? "",
        height: product.dimensions?.height ?? "",
        unit: product.dimensions?.unit || "cm",
      },
      weight: {
        value: product.weight?.value ?? "",
        unit: product.weight?.unit || "kg",
      },
    });
  }, [isEditMode, product, id]);

  if (isEditMode && isLoading) {
    return (
      <div className={styles.page}>
        <Card>
          <SkeletonText lines={6} />
        </Card>
      </div>
    );
  }

  if (isEditMode && (isError || !product)) {
    return (
      <div className={styles.page}>
        <EmptyState
          icon={<Package size={24} />}
          title="Product not found"
          description="This product may have been removed or the link is invalid."
          action={
            <Link to="/products" className={styles.backLink}>
              <ArrowLeft size={16} /> Back to Products
            </Link>
          }
        />
      </div>
    );
  }

  function updateField(field, value) {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  }

  function toggleAssociation(field, optionId) {
    setFormValues((prev) => {
      const list = prev[field];
      const next = list.includes(optionId)
        ? list.filter((x) => x !== optionId)
        : [...list, optionId];
      return { ...prev, [field]: next };
    });
  }

  function addTag() {
    const value = tagInput.trim();
    if (!value || formValues.tags.includes(value)) {
      setTagInput("");
      return;
    }
    setFormValues((prev) => ({ ...prev, tags: [...prev.tags, value] }));
    setTagInput("");
  }

  function removeTag(tag) {
    setFormValues((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  }

  function updateSpecRow(index, field, value) {
    setFormValues((prev) => {
      const rows = [...prev.specifications];
      rows[index] = { ...rows[index], [field]: value };
      return { ...prev, specifications: rows };
    });
  }

  function addSpecRow() {
    setFormValues((prev) => ({
      ...prev,
      specifications: [...prev.specifications, { key: "", value: "" }],
    }));
  }

  function removeSpecRow(index) {
    setFormValues((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== index),
    }));
  }

  function updateDimension(field, value) {
    setFormValues((prev) => ({
      ...prev,
      dimensions: { ...prev.dimensions, [field]: value },
    }));
  }

  function updateWeight(field, value) {
    setFormValues((prev) => ({
      ...prev,
      weight: { ...prev.weight, [field]: value },
    }));
  }

  function handleFilesSelected(e) {
    const selected = Array.from(e.target.files || []);
    const existingCount = isEditMode ? product?.images?.length || 0 : 0;
    const room = Math.max(0, MAX_IMAGES - existingCount - newFiles.length);
    const accepted = selected.slice(0, room);

    const withPreviews = accepted.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setNewFiles((prev) => [...prev, ...withPreviews]);
    e.target.value = "";
  }

  function removeNewFile(index) {
    setNewFiles((prev) => {
      URL.revokeObjectURL(prev[index].previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  }

  function validate() {
    const nextErrors = {};
    if (!formValues.name.trim()) nextErrors.name = "Name is required.";
    if (!formValues.description.trim())
      nextErrors.description = "Description is required.";
    if (formValues.price === "" || Number(formValues.price) < 0) {
      nextErrors.price = "Enter a valid price.";
    }
    if (
      formValues.stock === "" ||
      !Number.isInteger(Number(formValues.stock)) ||
      Number(formValues.stock) < 0
    ) {
      nextErrors.stock = "Enter a valid stock quantity.";
    }
    if (!formValues.category) nextErrors.category = "Category is required.";
    return nextErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const formData = buildProductFormData(
      formValues,
      newFiles.map((f) => f.file),
    );

    if (isEditMode) {
      updateProduct.mutate(
        { id, formData },
        { onSuccess: () => navigate("/products") },
      );
    } else {
      createProduct.mutate(formData, {
        onSuccess: () => navigate("/products"),
      });
    }
  }

  // Handle Enter key in tag input
  function handleTagKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      addTag();
    }
  }

  // Prevent Enter key from submitting form in any input
  function handleInputKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  const isSaving = createProduct.isPending || updateProduct.isPending;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/products" className={styles.backLink}>
          <ArrowLeft size={16} /> Products
        </Link>
        <div className={styles.headerRow}>
          <h1 className={styles.title}>
            {isEditMode ? "Edit Product" : "Create Product"}
          </h1>
          <div className={styles.headerActions}>
            <Button
              variant="secondary"
              onClick={() => navigate("/products")}
              type="button"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSubmit}
              loading={isSaving}
              type="button"
            >
              {isEditMode ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </div>
      </div>

      <form ref={formRef} onSubmit={handleSubmit}>
        <div className={styles.grid}>
          <div className={styles.main}>
            <Card>
              <h2 className={styles.cardTitle}>Basic info</h2>

              <div className={styles.field}>
                <label className={styles.fieldLabel} htmlFor="name">
                  Name
                </label>
                <input
                  id="name"
                  className={styles.input}
                  value={formValues.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  onKeyDown={handleInputKeyDown}
                />
                {errors.name && (
                  <span className={styles.fieldError}>{errors.name}</span>
                )}
              </div>

              <div className={styles.field}>
                <label className={styles.fieldLabel} htmlFor="description">
                  Description
                </label>
                <textarea
                  id="description"
                  className={styles.textarea}
                  rows={4}
                  value={formValues.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  onKeyDown={handleInputKeyDown}
                />
                {errors.description && (
                  <span className={styles.fieldError}>
                    {errors.description}
                  </span>
                )}
              </div>

              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label className={styles.fieldLabel} htmlFor="price">
                    Price
                  </label>
                  <input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    className={styles.input}
                    value={formValues.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    onKeyDown={handleInputKeyDown}
                  />
                  {errors.price && (
                    <span className={styles.fieldError}>{errors.price}</span>
                  )}
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel} htmlFor="discountPrice">
                    Discount Price{" "}
                    <span className={styles.optional}>(optional)</span>
                  </label>
                  <input
                    id="discountPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    className={styles.input}
                    value={formValues.discountPrice}
                    onChange={(e) =>
                      updateField("discountPrice", e.target.value)
                    }
                    onKeyDown={handleInputKeyDown}
                  />
                </div>
              </div>

              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label className={styles.fieldLabel} htmlFor="stock">
                    Stock
                  </label>
                  <input
                    id="stock"
                    type="number"
                    min="0"
                    className={styles.input}
                    value={formValues.stock}
                    onChange={(e) => updateField("stock", e.target.value)}
                    onKeyDown={handleInputKeyDown}
                  />
                  {errors.stock && (
                    <span className={styles.fieldError}>{errors.stock}</span>
                  )}
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel} htmlFor="sku">
                    SKU <span className={styles.optional}>(optional)</span>
                  </label>
                  <input
                    id="sku"
                    className={styles.input}
                    value={formValues.sku}
                    onChange={(e) => updateField("sku", e.target.value)}
                    onKeyDown={handleInputKeyDown}
                  />
                </div>
              </div>

              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Category</label>
                  <Select
                    value={formValues.category}
                    onChange={(value) => updateField("category", value)}
                    placeholder="Select category"
                    options={categoryOptions.map((c) => ({
                      value: c._id,
                      label: c.name,
                    }))}
                  />
                  {errors.category && (
                    <span className={styles.fieldError}>{errors.category}</span>
                  )}
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Brand</label>
                  <Select
                    value={formValues.brand}
                    onChange={(value) => updateField("brand", value)}
                    placeholder="Select brand"
                    options={brandOptions.map((b) => ({
                      value: b._id,
                      label: b.name,
                    }))}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.fieldLabel} htmlFor="material">
                  Material <span className={styles.optional}>(optional)</span>
                </label>
                <input
                  id="material"
                  className={styles.input}
                  value={formValues.material}
                  onChange={(e) => updateField("material", e.target.value)}
                  onKeyDown={handleInputKeyDown}
                />
              </div>

              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={formValues.isFeatured}
                  onChange={(e) => updateField("isFeatured", e.target.checked)}
                />
                Featured product
              </label>
            </Card>

            <Card>
              <h2 className={styles.cardTitle}>Associations</h2>
              <span className={styles.optional}>Optional</span>

              <div className={styles.associationGroup}>
                <span className={styles.fieldLabel}>Sports</span>
                <div className={styles.checkboxGrid}>
                  {sportOptions.map((sport) => (
                    <label key={sport._id} className={styles.checkboxRow}>
                      <input
                        type="checkbox"
                        checked={formValues.sportsType.includes(sport._id)}
                        onChange={() =>
                          toggleAssociation("sportsType", sport._id)
                        }
                      />
                      {sport.name}
                    </label>
                  ))}
                  {sportOptions.length === 0 && (
                    <p className={styles.muted}>No sports available.</p>
                  )}
                </div>
              </div>

              <div className={styles.associationGroup}>
                <span className={styles.fieldLabel}>Fitness Goals</span>
                <div className={styles.checkboxGrid}>
                  {fitnessGoalOptions.map((goal) => (
                    <label key={goal._id} className={styles.checkboxRow}>
                      <input
                        type="checkbox"
                        checked={formValues.fitnessGoals.includes(goal._id)}
                        onChange={() =>
                          toggleAssociation("fitnessGoals", goal._id)
                        }
                      />
                      {goal.name}
                    </label>
                  ))}
                  {fitnessGoalOptions.length === 0 && (
                    <p className={styles.muted}>No fitness goals available.</p>
                  )}
                </div>
              </div>
            </Card>

            <Card>
              <h2 className={styles.cardTitle}>Tags</h2>
              <span className={styles.optional}>Optional</span>

              <div className={styles.tagInputRow}>
                <input
                  className={styles.input}
                  placeholder="Add a tag and press Enter"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                />
                <Button type="button" variant="secondary" onClick={addTag}>
                  Add
                </Button>
              </div>

              {formValues.tags.length > 0 && (
                <div className={styles.chipList}>
                  {formValues.tags.map((tag) => (
                    <span key={tag} className={styles.chip}>
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        aria-label={`Remove ${tag}`}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </Card>

            <Card>
              <h2 className={styles.cardTitle}>Specifications</h2>
              <span className={styles.optional}>Optional</span>

              {formValues.specifications.map((row, index) => (
                <div key={index} className={styles.specRow}>
                  <input
                    className={styles.input}
                    placeholder="Key (e.g. Color)"
                    value={row.key}
                    onChange={(e) =>
                      updateSpecRow(index, "key", e.target.value)
                    }
                    onKeyDown={handleInputKeyDown}
                  />
                  <input
                    className={styles.input}
                    placeholder="Value (e.g. Black)"
                    value={row.value}
                    onChange={(e) =>
                      updateSpecRow(index, "value", e.target.value)
                    }
                    onKeyDown={handleInputKeyDown}
                  />
                  <button
                    type="button"
                    className={styles.removeRowButton}
                    onClick={() => removeSpecRow(index)}
                    aria-label="Remove specification"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className={styles.addRowButton}
                onClick={addSpecRow}
              >
                <Plus size={13} /> Add specification
              </button>
            </Card>

            <Card>
              <h2 className={styles.cardTitle}>Dimensions &amp; weight</h2>
              <span className={styles.optional}>Optional</span>

              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Length</label>
                  <input
                    className={styles.input}
                    value={formValues.dimensions.length}
                    onChange={(e) => updateDimension("length", e.target.value)}
                    onKeyDown={handleInputKeyDown}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Width</label>
                  <input
                    className={styles.input}
                    value={formValues.dimensions.width}
                    onChange={(e) => updateDimension("width", e.target.value)}
                    onKeyDown={handleInputKeyDown}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Height</label>
                  <input
                    className={styles.input}
                    value={formValues.dimensions.height}
                    onChange={(e) => updateDimension("height", e.target.value)}
                    onKeyDown={handleInputKeyDown}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Unit</label>
                  <input
                    className={styles.input}
                    value={formValues.dimensions.unit}
                    onChange={(e) => updateDimension("unit", e.target.value)}
                    onKeyDown={handleInputKeyDown}
                  />
                </div>
              </div>

              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Weight</label>
                  <input
                    className={styles.input}
                    value={formValues.weight.value}
                    onChange={(e) => updateWeight("value", e.target.value)}
                    onKeyDown={handleInputKeyDown}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Unit</label>
                  <input
                    className={styles.input}
                    value={formValues.weight.unit}
                    onChange={(e) => updateWeight("unit", e.target.value)}
                    onKeyDown={handleInputKeyDown}
                  />
                </div>
              </div>
            </Card>

            {isEditMode && <VariantEditor productId={id} variants={variants} />}
          </div>

          <div className={styles.sidebar}>
            <Card>
              <h2 className={styles.cardTitle}>Images</h2>

              {isEditMode && product?.images?.length > 0 && (
                <div className={styles.imageGrid}>
                  {product.images.map((img) => (
                    <div key={img._id} className={styles.imageTile}>
                      <img src={img.url} alt={img.altText || ""} />
                      {img.isPrimary && (
                        <span className={styles.primaryBadge}>
                          <Star size={10} /> Primary
                        </span>
                      )}
                      <button
                        type="button"
                        className={styles.removeImageButton}
                        onClick={() => setImageToDelete(img)}
                        aria-label="Remove image"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {newFiles.length > 0 && (
                <div className={styles.imageGrid}>
                  {newFiles.map((entry, index) => (
                    <div key={entry.previewUrl} className={styles.imageTile}>
                      <img src={entry.previewUrl} alt="" />
                      <span className={styles.pendingBadge}>New</span>
                      <button
                        type="button"
                        className={styles.removeImageButton}
                        onClick={() => removeNewFile(index)}
                        aria-label="Remove pending image"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label className={styles.fileInputLabel}>
                {isEditMode ? "Add more images" : "Upload images"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFilesSelected}
                  className={styles.fileInput}
                />
              </label>
              <p className={styles.muted}>
                Up to {MAX_IMAGES} images. First image becomes primary.
              </p>
            </Card>
          </div>
        </div>
      </form>

      <ConfirmModal
        isOpen={!!imageToDelete}
        onClose={() => setImageToDelete(null)}
        onConfirm={() =>
          deleteImage.mutate(
            { id, imageId: imageToDelete._id },
            { onSuccess: () => setImageToDelete(null) },
          )
        }
        title="Remove image?"
        message="This image will be permanently removed from the product."
        confirmLabel="Remove"
        loading={deleteImage.isPending}
      />
    </div>
  );
}

export default ProductForm;
