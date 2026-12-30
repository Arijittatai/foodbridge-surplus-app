import { useState } from "react";
import { Link } from "react-router-dom";

const API_URL = (import.meta.env.VITE_API_URL || "https://foodbridge-surplus-app.onrender.com/api").replace(/\/+$/, "");

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setResetUrl("");

    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMessage(data.message || "Request processed.");
      if (data.resetUrl) setResetUrl(data.resetUrl);
    } catch {
      setMessage("Unable to reach server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Forgot Password</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        {message && <p style={styles.message}>{message}</p>}
        {resetUrl && (
          <p style={styles.devLink}>
            Dev reset link: <a href={resetUrl} style={styles.link}>{resetUrl}</a>
          </p>
        )}

        <p style={styles.footer}>
          Remembered your password?{" "}
          <Link to="/login" style={styles.link}>
            Login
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
  devLink: { marginTop: "0.5rem", fontSize: "0.85rem", wordBreak: "break-all" },
  footer: { marginTop: "1.25rem", textAlign: "center", color: "#cbd5e1", fontSize: "0.95rem" },
  link: { color: "#60a5fa", textDecoration: "underline" },
};