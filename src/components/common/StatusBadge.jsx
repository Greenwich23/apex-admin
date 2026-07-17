import styles from "./StatusBadge.module.css";

const SUCCESS_VALUES = [
  "completed",
  "delivered",
  "paid",
  "verified",
  "active",
  "approved",
  "resolved",
];
const WARNING_VALUES = ["pending", "in_progress", "processing", "in progress"];
const DANGER_VALUES = ["cancelled", "rejected", "failed", "inactive"];
const INFO_VALUES = ["shipped", "confirmed"];

export function mapStatusToVariant(status) {
  const normalized = String(status || "").toLowerCase();

  if (SUCCESS_VALUES.includes(normalized)) return "success";
  if (WARNING_VALUES.includes(normalized)) return "warning";
  if (DANGER_VALUES.includes(normalized)) return "danger";
  if (INFO_VALUES.includes(normalized)) return "info";
  return "neutral";
}

function prettify(status) {
  const text = String(status || "").replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function StatusBadge({ status, variant }) {
  const resolvedVariant = variant || mapStatusToVariant(status);

  return (
    <span className={`${styles.badge} ${styles[resolvedVariant]}`}>
      {prettify(status)}
    </span>
  );
}

export default StatusBadge;
