import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password);
      }
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>🎯</div>
        <h1 style={styles.title}>Internship Tracker</h1>
        <p style={styles.sub}>Track every application, never lose track again</p>

        <div style={styles.tabs}>
          <button style={{ ...styles.tab, ...(mode === "login" ? styles.tabActive : {}) }} onClick={() => setMode("login")}>Login</button>
          <button style={{ ...styles.tab, ...(mode === "register" ? styles.tabActive : {}) }} onClick={() => setMode("register")}>Register</button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {mode === "register" && (
            <div style={styles.field}>
              <label style={styles.label}>Full name</label>
              <input style={styles.input} placeholder="Rahul Sharma" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
          )}
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input style={styles.input} type="email" placeholder="rahul@email.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input style={styles.input} type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          {error && <div style={styles.error}>{error}</div>}
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f5f0", padding: "1rem" },
  card: { background: "#fff", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 400, boxShadow: "0 2px 20px rgba(0,0,0,0.08)" },
  logo: { fontSize: 40, textAlign: "center", marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 600, textAlign: "center", color: "#1a1a1a", margin: 0 },
  sub: { fontSize: 13, color: "#888", textAlign: "center", margin: "6px 0 1.5rem" },
  tabs: { display: "flex", background: "#f5f5f0", borderRadius: 10, padding: 4, marginBottom: "1.5rem" },
  tab: { flex: 1, padding: "8px", border: "none", background: "transparent", borderRadius: 8, fontSize: 14, cursor: "pointer", color: "#666", fontWeight: 500 },
  tabActive: { background: "#fff", color: "#1a1a1a", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" },
  form: { display: "flex", flexDirection: "column", gap: 14 },
  field: { display: "flex", flexDirection: "column", gap: 5 },
  label: { fontSize: 12, color: "#666", fontWeight: 500 },
  input: { padding: "10px 12px", border: "1px solid #e5e5e5", borderRadius: 8, fontSize: 14, outline: "none", color: "#1a1a1a" },
  error: { background: "#fef2f2", color: "#dc2626", padding: "10px 12px", borderRadius: 8, fontSize: 13 },
  btn: { background: "#1a1a1a", color: "#fff", border: "none", padding: "12px", borderRadius: 8, fontSize: 15, fontWeight: 500, cursor: "pointer", marginTop: 4 },
};
