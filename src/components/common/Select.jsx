import { ChevronDown } from "lucide-react";
import styles from "./Select.module.css";

function Select({ label, value, onChange, options, placeholder = "All" }) {
  return (
    <label className={styles.wrapper}>
      {label && <span className={styles.label}>{label}</span>}
      <span className={styles.selectShell}>
        <select
          className={styles.select}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className={styles.chevron} />
      </span>
    </label>
  );
}

export default Select;
