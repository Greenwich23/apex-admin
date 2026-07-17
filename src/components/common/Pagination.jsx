import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./Pagination.module.css";

function getPageRange(page, pages) {
  const range = [];
  const delta = 1;
  const left = Math.max(2, page - delta);
  const right = Math.min(pages - 1, page + delta);

  range.push(1);
  if (left > 2) range.push("ellipsis-left");
  for (let i = left; i <= right; i++) range.push(i);
  if (right < pages - 1) range.push("ellipsis-right");
  if (pages > 1) range.push(pages);

  return range;
}

function Pagination({ page, pages, total, onPageChange }) {
  if (!pages || pages <= 1) return null;

  const range = getPageRange(page, pages);

  return (
    <div className={styles.wrapper}>
      {total !== undefined && (
        <span className={styles.summary}>
          Page {page} of {pages} &middot; {total} total
        </span>
      )}

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.navButton}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>

        {range.map((item, index) =>
          typeof item === "number" ? (
            <button
              key={item}
              type="button"
              className={
                item === page
                  ? `${styles.pageButton} ${styles.pageButtonActive}`
                  : styles.pageButton
              }
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          ) : (
            <span key={item + index} className={styles.ellipsis}>
              &hellip;
            </span>
          )
        )}

        <button
          type="button"
          className={styles.navButton}
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default Pagination;
