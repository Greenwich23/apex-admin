import styles from "./Spinner.module.css";

function Spinner({ size = 18, color = "var(--orange)" }) {
  return (
    <span
      className={styles.spinner}
      style={{ width: size, height: size, borderColor: `${color}33`, borderTopColor: color }}
      role="status"
      aria-label="Loading"
    />
  );
}

export default Spinner;
