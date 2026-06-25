import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/auth");
  }

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        <div style={styles.brand}>🎯 <span style={styles.brandText}>InternTrack</span></div>
        <div style={styles.links}>
          <NavLink to="/" end style={({ isActive }) => ({ ...styles.link, ...(isActive ? styles.linkActive : {}) })}>Dashboard</NavLink>
          <NavLink to="/applications" style={({ isActive }) => ({ ...styles.link, ...(isActive ? styles.linkActive : {}) })}>Applications</NavLink>
        </div>
        <div style={styles.user}>
          <span style={styles.userName}>{user?.name}</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: { background: "#fff", borderBottom: "1px solid #f0f0f0", position: "sticky", top: 0, zIndex: 50 },
  inner: { maxWidth: 960, margin: "0 auto", padding: "0 1.5rem", height: 56, display: "flex", alignItems: "center", gap: 24 },
  brand: { fontSize: 18, fontWeight: 600, color: "#1a1a1a", display: "flex", alignItems: "center", gap: 6, marginRight: 8 },
  brandText: { letterSpacing: "-0.3px" },
  links: { display: "flex", gap: 4, flex: 1 },
  link: { padding: "6px 12px", borderRadius: 8, fontSize: 14, color: "#666", textDecoration: "none", fontWeight: 500 },
  linkActive: { background: "#f5f5f0", color: "#1a1a1a" },
  user: { display: "flex", alignItems: "center", gap: 12 },
  userName: { fontSize: 13, color: "#888", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  logoutBtn: { background: "transparent", border: "1px solid #e5e5e5", color: "#555", padding: "5px 12px", borderRadius: 8, fontSize: 13, cursor: "pointer" },
};
