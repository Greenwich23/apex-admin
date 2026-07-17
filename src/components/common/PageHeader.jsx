import styles from "./PageHeader.module.css";

function PageHeader({ title, subtitle, count, actions }) {
  return (
    <div className={styles.header}>
      <div className={styles.text}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>{title}</h1>
          {count !== undefined && count !== null && (
            <span className={styles.countPill}>{count}</span>
          )}
        </div>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>

      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}

export default PageHeader;
