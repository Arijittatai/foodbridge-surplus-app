import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

const API_URL = (import.meta.env.VITE_API_URL || "https://foodbridge-surplus-app.onrender.com/api").replace(/\/+$/, "");

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/auth/reset-password/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      setMessage(data.message || "Updated.");
      if (res.ok) {
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch {
      setMessage("Unable to reach server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Reset Password</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="password"
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            style={styles.input}
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={6}
            required
            style={styles.input}
          />
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Updating..." : "Reset Password"}
          </button>
        </form>

        {message && <p style={styles.message}>{message}</p>}

        <p style={styles.footer}>
          <Link to="/login" style={styles.link}>
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "calc(100vh - 56px)",
    backgroundColor: "#18191c",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1.5rem",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    backgroundColor: "#222428",
    border: "1px solid #32353b",
    borderRadius: "10px",
    padding: "2rem",
    color: "#f3f4f6",
  },
  title: { textAlign: "center", marginBottom: "1.5rem", fontSize: "1.75rem" },
  form: { display: "flex", flexDirection: "column", gap: "0.9rem" },
  input: {
    padding: "0.85rem 1rem",
    borderRadius: "8px",
    border: "1px solid #3f434b",
    backgroundColor: "#2b2e33",
    color: "#fff",
    fontSize: "1rem",
  },
  button: {
    padding: "0.85rem 1rem",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#16a34a",
    color: "#fff",
    fontSize: "1rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  message: { marginTop: "1rem", fontSize: "0.92rem", color: "#d1d5db", textAlign: "center" },
  footer: { marginTop: "1.25rem", textAlign: "center", color: "#cbd5e1", fontSize: "0.95rem" },
  link: { color: "#60a5fa", textDecoration: "underline" },
};