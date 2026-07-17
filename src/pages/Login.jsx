import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import styles from "./Login.module.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Login() {
  const { login, isLoggingIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  function validate() {
    const nextErrors = {};
    if (!EMAIL_REGEX.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password) {
      nextErrors.password = "Password is required.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    if (!validate()) return;

    const result = await login(email, password);

    if (result.success) {
      navigate("/dashboard");
    } else {
      setFormError(result.message);
      toast.error(result.message);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.left}>
        <div className={styles.formWrap}>
          <div className={styles.wordmark}>
            <span className={styles.wordmarkOrange}>Apex</span>
            <span className={styles.wordmarkNavy}> Admin</span>
          </div>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            {formError && <div className={styles.formError}>{formError}</div>}

            <div className={styles.field}>
              <label className={styles.label} htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              {errors.email && <div className={styles.fieldError}>{errors.email}</div>}
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className={styles.input}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              {errors.password && (
                <div className={styles.fieldError}>{errors.password}</div>
              )}
            </div>

            <button type="submit" className={styles.submit} disabled={isLoggingIn}>
              {isLoggingIn ? "Signing in..." : "Sign In to Dashboard"}
            </button>
          </form>
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.rightContent}>
          <h2 className={styles.headline}>Efficient Store Management</h2>
          <p className={styles.subtext}>
            Monitor orders, manage inventory, and track fulfilment in one
            unified dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
