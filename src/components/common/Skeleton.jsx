import styles from "./Skeleton.module.css";

export function Skeleton({ width = "100%", height = 16, radius = "var(--radius-sm)" }) {
  return (
    <span
      className={styles.block}
      style={{ width, height, borderRadius: radius }}
    />
  );
}

export function SkeletonText({ lines = 3 }) {
  return (
    <div className={styles.textGroup}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          height={12}
          width={index === lines - 1 ? "60%" : "100%"}
        />
      ))}
    </div>
  );
}

export default Skeleton;
