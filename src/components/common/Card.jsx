import styles from "./Card.module.css";

function Card({ children, className = "", padding }) {
  const style = padding !== undefined ? { padding } : undefined;

  return (
    <div className={`${styles.card} ${className}`.trim()} style={style}>
      {children}
    </div>
  );
}

export default Card;
