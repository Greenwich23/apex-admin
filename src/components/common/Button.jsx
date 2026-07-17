import Spinner from "./Spinner";
import styles from "./Button.module.css";

const SPINNER_COLOR = {
  primary: "#ffffff",
  danger: "#ffffff",
  secondary: "var(--navy)",
  ghost: "var(--text-soft)",
};

function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  onClick,
  children,
  fullWidth = false,
  ...rest
}) {
  const classNames = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth ? styles.fullWidth : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classNames}
      onClick={onClick}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <Spinner size={size === "sm" ? 14 : 16} color={SPINNER_COLOR[variant]} />}
      <span>{children}</span>
    </button>
  );
}

export default Button;
