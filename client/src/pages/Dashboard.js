import { useState, useEffect } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useAuth } from "../context/AuthContext";

const STATUS_COLORS = {
  Applied: "#3b82f6", Assessment: "#a855f7", Interview: "#f59e0b",
  Offer: "#22c55e", Rejected: "#ef4444", Wishlist: "#94a3b8"
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    axios.get("/api/applications/stats").then(r => setData(r.data));
  }, []);

  if (!data) return <div style={styles.loading}>Loading dashboard...</div>;

  const { stats, byPlatform, recent } = data;
  const pieData = Object.entries(STATUS_COLORS)
    .map(([name]) => ({ name, value: stats[name.toLowerCase()] || 0 }))
    .filter(d => d.value > 0);

  const metrics = [
    { label: "Total applied", value: stats.total, color: "#1a1a1a" },
    { label: "In progress", value: (stats.applied || 0) + (stats.assessment || 0), color: "#3b82f6" },
    { label: "Interviews", value: stats.interview || 0, color: "#f59e0b" },
    { label: "Offers", value: stats.offer || 0, color: "#22c55e" },
    { label: "Rejected", value: stats.rejected || 0, color: "#ef4444" },
  ];

  return (
    <div style={styles.page}>
      <h2 style={styles.heading}>Welcome back, {user?.name?.split(" ")[0]} 👋</h2>
      <p style={styles.sub}>Here's your application overview</p>

      <div style={styles.metrics}>
        {metrics.map(m => (
          <div key={m.label} style={styles.metricCard}>
            <div style={styles.metricLabel}>{m.label}</div>
            <div style={{ ...styles.metricValue, color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      <div style={styles.charts}>
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Status breakdown</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div style={styles.empty}>No data yet</div>}
          <div style={styles.legend}>
            {pieData.map(d => (
              <div key={d.name} style={styles.legendItem}>
                <span style={{ ...styles.dot, background: STATUS_COLORS[d.name] }} />
                <span style={styles.legendLabel}>{d.name}</span>
                <span style={styles.legendVal}>{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>By platform</h3>
          {byPlatform.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={byPlatform} layout="vertical" margin={{ left: 10, right: 20 }}>
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="platform" tick={{ fontSize: 12 }} width={90} />
                <Tooltip />
                <Bar dataKey="count" fill="#1a1a1a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div style={styles.empty}>No data yet</div>}
        </div>
      </div>

      <div style={styles.recentCard}>
        <h3 style={styles.chartTitle}>Recent applications</h3>
        {recent.length === 0 ? (
          <div style={styles.empty}>No applications yet. Go add some!</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {["Role", "Company", "Platform", "Status", "Date"].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map(a => (
                <tr key={a.id} style={styles.tr}>
                  <td style={styles.td}>{a.role}</td>
                  <td style={styles.td}>{a.company}</td>
                  <td style={styles.td}>{a.platform}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, background: STATUS_COLORS[a.status] + "22", color: STATUS_COLORS[a.status] }}>
                      {a.status}
                    </span>
                  </td>
                  <td style={styles.td}>{a.date_applied || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { padding: "1.5rem 0" },
  loading: { padding: "2rem", color: "#888", textAlign: "center" },
  heading: { fontSize: 22, fontWeight: 600, color: "#1a1a1a", margin: 0 },
  sub: { fontSize: 13, color: "#888", margin: "4px 0 1.5rem" },
  metrics: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12, marginBottom: "1.5rem" },
  metricCard: { background: "#f9f9f7", borderRadius: 12, padding: "14px 16px" },
  metricLabel: { fontSize: 12, color: "#888", marginBottom: 6 },
  metricValue: { fontSize: 28, fontWeight: 600 },
  charts: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: "1.5rem" },
  chartCard: { background: "#fff", border: "1px solid #f0f0f0", borderRadius: 12, padding: "1.25rem" },
  chartTitle: { fontSize: 15, fontWeight: 600, color: "#1a1a1a", marginBottom: "1rem", margin: "0 0 1rem" },
  legend: { display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 },
  legendItem: { display: "flex", alignItems: "center", gap: 5, fontSize: 12 },
  dot: { width: 8, height: 8, borderRadius: "50%", display: "inline-block" },
  legendLabel: { color: "#555" },
  legendVal: { color: "#1a1a1a", fontWeight: 500 },
  recentCard: { background: "#fff", border: "1px solid #f0f0f0", borderRadius: 12, padding: "1.25rem" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: { textAlign: "left", padding: "8px 10px", color: "#888", fontWeight: 500, borderBottom: "1px solid #f0f0f0" },
  tr: { borderBottom: "1px solid #f9f9f7" },
  td: { padding: "10px 10px", color: "#333", verticalAlign: "middle" },
  badge: { padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500 },
  empty: { color: "#aaa", fontSize: 13, padding: "2rem", textAlign: "center" },
};
