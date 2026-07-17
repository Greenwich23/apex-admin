import styles from "./FilterBar.module.css";

function FilterBar({ children }) {
  return <div className={styles.bar}>{children}</div>;
}

export default FilterBar;
