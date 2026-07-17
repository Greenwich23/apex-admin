import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { useDebounce } from "../../hooks/useDebounce";
import styles from "./SearchInput.module.css";

function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  onDebouncedChange,
  debounceMs = 400,
}) {
  const debouncedValue = useDebounce(value, debounceMs);
  const isFirstRun = useRef(true);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    if (onDebouncedChange) {
      onDebouncedChange(String(debouncedValue ?? "").trim());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValue]);

  return (
    <div className={styles.wrapper}>
      <Search size={18} className={styles.icon} />
      <input
        type="text"
        className={styles.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

export default SearchInput;
