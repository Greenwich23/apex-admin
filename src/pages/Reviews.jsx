// pages/admin/Reviews.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Star,
  StarHalf,
  MessageSquare,
  // eslint-disable-next-line no-unused-vars
  User,
  Calendar,
  Package,
  // eslint-disable-next-line no-unused-vars
  Filter,
} from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import SearchInput from "../components/common/SearchInput";
import FilterBar from "../components/common/FilterBar";
import Select from "../components/common/Select";
import DataTable from "../components/common/DataTable";
import Pagination from "../components/common/Pagination";
// eslint-disable-next-line no-unused-vars
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
import { useAdminReviews } from "../hooks/useReview";
import { formatDate } from "../utils/formatDate";
import styles from "./reviewsSection.module.css";

const RATING_OPTIONS = [
  { value: "5", label: "5 Stars" },
  { value: "4", label: "4 Stars" },
  { value: "3", label: "3 Stars" },
  { value: "2", label: "2 Stars" },
  { value: "1", label: "1 Star" },
];

const LIMIT = 20;

function Reviews() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("");
  const [page, setPage] = useState(1);

  const filters = { page, limit: LIMIT, search, rating };
  const { data, isLoading } = useAdminReviews(filters);

  const reviews = data?.data?.reviews || [];
  const pagination = data?.data?.pagination || { total: 0, page: 1, pages: 1 };

  function handleDebouncedSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handleRatingChange(value) {
    setRating(value);
    setPage(1);
  }

  const hasActiveFilters = Boolean(search || rating);

  // Render stars
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className={styles.starFilled} size={16} />);
    }
    if (hasHalfStar) {
      stars.push(
        <StarHalf key="half" className={styles.starFilled} size={16} />,
      );
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <Star key={`empty-${i}`} className={styles.starEmpty} size={16} />,
      );
    }
    return stars;
  };

  const columns = [
    {
      key: "product",
      header: "Product",
      render: (review) => (
        <div className={styles.productCell}>
          {review.product?.images?.[0]?.url ? (
            <img
              src={review.product.images[0].url}
              alt={review.product?.name || "Product"}
              className={styles.productImage}
            />
          ) : (
            <div className={styles.productImagePlaceholder}>
              <Package size={20} />
            </div>
          )}
          <div className={styles.productInfo}>
            <span className={styles.productName}>
              {review.product?.name || "Unknown Product"}
            </span>
            <span className={styles.productSku}>
              SKU: {review.product?.sku || "N/A"}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (review) => (
        <div className={styles.customerCell}>
          <div className={styles.customerAvatar}>
            {review.user?.avatar ? (
              <img src={review.user.avatar} alt={review.user.name} />
            ) : (
              <span>{review.user?.name?.charAt(0) || "U"}</span>
            )}
          </div>
          <div>
            <div className={styles.customerName}>
              {review.user?.name || "Unknown"}
            </div>
            <div className={styles.customerEmail}>
              {review.user?.email || ""}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "rating",
      header: "Rating",
      render: (review) => (
        <div className={styles.ratingCell}>
          <div className={styles.ratingStars}>{renderStars(review.rating)}</div>
          <span className={styles.ratingNumber}>
            {review.rating.toFixed(1)}
          </span>
        </div>
      ),
    },
    {
      key: "comment",
      header: "Review",
      render: (review) => (
        <div className={styles.commentCell}>
          <p className={styles.commentText}>
            {review.comment || "No comment provided"}
          </p>
          {review.isVerifiedPurchase && (
            <span className={styles.verifiedBadge}>✅ Verified Purchase</span>
          )}
        </div>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (review) => (
        <div className={styles.dateCell}>
          <Calendar size={14} className={styles.dateIcon} />
          <span>{formatDate(review.createdAt)}</span>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <PageHeader
        title="Customer Reviews"
        subtitle="View all customer product reviews"
        count={`${pagination.total} reviews`}
      />

      <FilterBar>
        <div className={styles.searchWrap}>
          <SearchInput
            value={searchInput}
            onChange={setSearchInput}
            onDebouncedChange={handleDebouncedSearch}
            placeholder="Search by product name or customer..."
          />
        </div>
        <Select
          label="Rating"
          value={rating}
          onChange={handleRatingChange}
          placeholder="All ratings"
          options={RATING_OPTIONS}
        />
      </FilterBar>

      <div className={styles.statsBar}>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>Total Reviews</span>
          <span className={styles.statValue}>{pagination.total}</span>
        </div>
        {reviews.length > 0 && (
          <>
            <div className={styles.statDivider} />
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Average Rating</span>
              <span className={styles.statValue}>
                {(
                  reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
                ).toFixed(1)}{" "}
                ⭐
              </span>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Verified Purchases</span>
              <span className={styles.statValue}>
                {reviews.filter((r) => r.isVerifiedPurchase).length}
              </span>
            </div>
          </>
        )}
      </div>

      <DataTable
        columns={columns}
        data={reviews}
        loading={isLoading}
        onRowClick={(review) =>
          navigate(`/products/${review.product?.slug || review.product?._id}`)
        }
        emptyState={
          <EmptyState
            icon={<MessageSquare size={24} />}
            title="No reviews found"
            description={
              hasActiveFilters
                ? "Try adjusting your search or filters."
                : "Customer reviews will appear here once products are reviewed."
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
    </div>
  );
}

export default Reviews;
