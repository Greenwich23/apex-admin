import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Pencil, Trash2, Package, Plus } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import FilterBar from "../../components/common/FilterBar";
import Select from "../../components/common/Select";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import ConfirmModal from "../../components/common/ConfirmModal";
import { useProducts, useDeleteProduct } from "../../hooks/useProducts";
import { useCategoryOptions, useBrandOptions } from "../../hooks/useCatalogOptions";
import { formatCurrency } from "../../utils/formatCurrency";
import styles from "./ProductList.module.css";

const STATUS_OPTIONS = [
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

const LIMIT = 20;

function ProductList() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [isActive, setIsActive] = useState("");
  const [page, setPage] = useState(1);
  const [productToDelete, setProductToDelete] = useState(null);

  const filters = { page, limit: LIMIT, search, category, brand, isActive };
  const { data, isLoading } = useProducts(filters);
  const { data: categoryOptions = [] } = useCategoryOptions();
  const { data: brandOptions = [] } = useBrandOptions();
  const deleteProduct = useDeleteProduct();

  const products = data?.data?.products || [];
  const pagination = data?.data?.pagination || { total: 0, page: 1, pages: 1 };

  function resetPageAnd(setter) {
    return (value) => {
      setter(value);
      setPage(1);
    };
  }

  const handleCategoryChange = resetPageAnd(setCategory);
  const handleBrandChange = resetPageAnd(setBrand);
  const handleStatusChange = resetPageAnd(setIsActive);
  const handleDebouncedSearch = resetPageAnd(setSearch);

  const hasActiveFilters = Boolean(search || category || brand || isActive);

  function handleDeleteConfirm() {
    deleteProduct.mutate(productToDelete._id, {
      onSuccess: () => setProductToDelete(null),
    });
  }

  const columns = [
    {
      key: "image",
      header: "Image",
      width: 64,
      render: (product) => {
        const primary =
          product.images?.find((img) => img.isPrimary) || product.images?.[0];
        return (
          <div className={styles.thumb}>
            {primary?.url ? (
              <img src={primary.url} alt={primary.altText || product.name} />
            ) : (
              <Package size={18} />
            )}
          </div>
        );
      },
    },
    {
      key: "name",
      header: "Name",
      render: (product) => (
        <div className={styles.nameCell}>
          <strong>{product.name}</strong>
          <span className={styles.muted}>{product.category?.name || "Uncategorized"}</span>
        </div>
      ),
    },
    {
      key: "price",
      header: "Base Price",
      render: (product) =>
        product.discountPrice ? (
          <span className={styles.priceGroup}>
            <span className={styles.priceStrike}>{formatCurrency(product.price)}</span>
            <span>{formatCurrency(product.discountPrice)}</span>
          </span>
        ) : (
          formatCurrency(product.price)
        ),
    },
    {
      key: "status",
      header: "Status",
      render: (product) => <StatusBadge status={product.isActive ? "active" : "inactive"} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (product) => (
        <div className={styles.actionsCell}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/products/${product._id}`);
            }}
            aria-label="View product"
          >
            <Eye size={16} />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/products/${product._id}/edit`);
            }}
            aria-label="Edit product"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.iconButtonDanger}`}
            onClick={(e) => {
              e.stopPropagation();
              setProductToDelete(product);
            }}
            aria-label="Delete product"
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
        title="Products"
        subtitle="Manage your product catalog"
        count={`${pagination.total} products`}
        actions={
          <Button variant="primary" onClick={() => navigate("/products/new")}>
            <Plus size={16} /> Create Product
          </Button>
        }
      />

      <FilterBar>
        <div className={styles.searchWrap}>
          <SearchInput
            value={searchInput}
            onChange={setSearchInput}
            onDebouncedChange={handleDebouncedSearch}
            placeholder="Search products..."
          />
        </div>
        <Select
          label="Category"
          value={category}
          onChange={handleCategoryChange}
          placeholder="All categories"
          options={categoryOptions.map((c) => ({ value: c._id, label: c.name }))}
        />
        <Select
          label="Brand"
          value={brand}
          onChange={handleBrandChange}
          placeholder="All brands"
          options={brandOptions.map((b) => ({ value: b._id, label: b.name }))}
        />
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
        data={products}
        loading={isLoading}
        onRowClick={(product) => navigate(`/products/${product._id}`)}
        emptyState={
          <EmptyState
            icon={<Package size={24} />}
            title="No products found"
            description={
              hasActiveFilters
                ? "Try adjusting your search or filters."
                : "Get started by creating your first product."
            }
            action={
              !hasActiveFilters && (
                <Button variant="primary" onClick={() => navigate("/products/new")}>
                  <Plus size={16} /> Create Product
                </Button>
              )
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

      <ConfirmModal
        isOpen={!!productToDelete}
        onClose={() => setProductToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete product?"
        message={`This will deactivate "${productToDelete?.name}". It can be reactivated later.`}
        confirmLabel="Delete"
        loading={deleteProduct.isPending}
      />
    </div>
  );
}

export default ProductList;
