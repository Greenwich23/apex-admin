import styles from "./StatCard.module.css";

function StatCard({ label, value, icon, iconTint = "orange", footer }) {
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        {icon && (
          <span className={`${styles.iconChip} ${styles[iconTint]}`}>{icon}</span>
        )}
      </div>
      <div className={styles.value}>{value}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}

export default StatCard;
