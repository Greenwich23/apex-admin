import { Skeleton } from "./Skeleton";
import EmptyState from "./EmptyState";
import styles from "./DataTable.module.css";

const SKELETON_ROWS = 6;

function defaultRowKey(row) {
  return row._id;
}

function DataTable({
  columns,
  data,
  rowKey = defaultRowKey,
  loading = false,
  emptyMessage,
  emptyState,
  onRowClick,
}) {
  const isEmpty = !loading && data.length === 0;

  return (
    <div className={styles.card}>
      <div className={styles.scrollArea}>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={styles.th}
                  style={{ textAlign: column.align || "left", width: column.width }}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: SKELETON_ROWS }).map((_, rowIndex) => (
                <tr key={rowIndex} className={styles.row}>
                  {columns.map((column) => (
                    <td key={column.key} className={styles.td}>
                      <Skeleton height={14} width="80%" />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading &&
              data.map((row) => (
                <tr
                  key={rowKey(row)}
                  className={onRowClick ? `${styles.row} ${styles.clickable}` : styles.row}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={styles.td}
                      style={{ textAlign: column.align || "left" }}
                    >
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {isEmpty && (
        <div className={styles.emptyWrap}>
          {emptyState || <EmptyState title={emptyMessage || "No records found"} />}
        </div>
      )}
    </div>
  );
}

export default DataTable;
