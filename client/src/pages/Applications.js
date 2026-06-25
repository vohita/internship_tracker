import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const PLATFORMS = ["LinkedIn", "Naukri", "Internshala", "Company Website", "Google Jobs", "Indeed", "AngelList", "Unstop", "Other"];
const STATUSES = ["Wishlist", "Applied", "Assessment", "Interview", "Offer", "Rejected"];

const STATUS_STYLE = {
  Wishlist:   { bg: "#f1f5f9", color: "#64748b" },
  Applied:    { bg: "#eff6ff", color: "#2563eb" },
  Assessment: { bg: "#fdf4ff", color: "#9333ea" },
  Interview:  { bg: "#fffbeb", color: "#d97706" },
  Offer:      { bg: "#f0fdf4", color: "#16a34a" },
  Rejected:   { bg: "#fef2f2", color: "#dc2626" },
};

const PLATFORM_ICONS = {
  LinkedIn: "🔵", Naukri: "🟠", Internshala: "🟢", "Company Website": "🌐",
  "Google Jobs": "🔴", Indeed: "🟣", AngelList: "⚫", Unstop: "🏆", Other: "🔗"
};

const EMPTY_FORM = { role: "", company: "", platform: "LinkedIn", status: "Applied", date_applied: "", url: "", stipend: "", location: "", note: "" };

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchApps = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (filter !== "All") params.status = filter;
    if (search) params.search = search;
    const r = await axios.get("/api/applications", { params });
    setApps(r.data);
    setLoading(false);
  }, [filter, search]);

  useEffect(() => {
    const t = setTimeout(fetchApps, 300);
    return () => clearTimeout(t);
  }, [fetchApps]);

  function openAdd() { setForm({ ...EMPTY_FORM, date_applied: new Date().toISOString().split("T")[0] }); setEditId(null); setError(""); setModal(true); }
  function openEdit(a) { setForm({ role: a.role, company: a.company, platform: a.platform, status: a.status, date_applied: a.date_applied || "", url: a.url || "", stipend: a.stipend || "", location: a.location || "", note: a.note || "" }); setEditId(a.id); setError(""); setModal(true); }
  function closeModal() { setModal(false); }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.role || !form.company) { setError("Role and company are required"); return; }
    setSaving(true);
    try {
      if (editId) { await axios.put(`/api/applications/${editId}`, form); }
      else { await axios.post("/api/applications", form); }
      closeModal();
      fetchApps();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save");
    } finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!window.confirm("Remove this application?")) return;
    await axios.delete(`/api/applications/${id}`);
    fetchApps();
  }

  async function updateStatus(id, status) {
    const a = apps.find(x => x.id === id);
    await axios.put(`/api/applications/${id}`, { ...a, status });
    fetchApps();
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.heading}>Applications</h2>
          <p style={styles.sub}>{apps.length} application{apps.length !== 1 ? "s" : ""} {filter !== "All" ? `· ${filter}` : ""}</p>
        </div>
        <button style={styles.btnPrimary} onClick={openAdd}>+ Add application</button>
      </div>

      <div style={styles.toolbar}>
        <input style={styles.search} placeholder="Search role, company, platform..." value={search}
          onChange={e => setSearch(e.target.value)} />
        <div style={styles.chips}>
          {["All", ...STATUSES].map(s => (
            <button key={s} style={{ ...styles.chip, ...(filter === s ? styles.chipActive : {}) }}
              onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={styles.empty}>Loading...</div>
      ) : apps.length === 0 ? (
        <div style={styles.emptyBox}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <div style={{ fontWeight: 500, marginBottom: 6 }}>No applications found</div>
          <div style={{ fontSize: 13, color: "#aaa" }}>Try a different filter or add a new one</div>
        </div>
      ) : (
        <div style={styles.list}>
          {apps.map(a => (
            <div key={a.id} style={styles.card}>
              <div style={styles.cardTop}>
                <div style={styles.cardIcon}>{PLATFORM_ICONS[a.platform] || "🔗"}</div>
                <div style={styles.cardInfo}>
                  <div style={styles.cardRole}>{a.role}</div>
                  <div style={styles.cardCompany}>
                    {a.company}
                    {a.location && <span style={styles.location}> · {a.location}</span>}
                    {a.stipend && <span style={styles.stipend}> · {a.stipend}</span>}
                  </div>
                  <div style={styles.cardMeta}>
                    <span style={styles.platformBadge}>{a.platform}</span>
                    <span style={{ ...styles.statusBadge, background: STATUS_STYLE[a.status]?.bg, color: STATUS_STYLE[a.status]?.color }}>{a.status}</span>
                    {a.date_applied && <span style={styles.date}>📅 {a.date_applied}</span>}
                  </div>
                </div>
                <div style={styles.actions}>
                  {a.url && (
                    <a href={a.url} target="_blank" rel="noreferrer" style={styles.iconBtn} title="Open link">🔗</a>
                  )}
                  <button style={styles.iconBtn} onClick={() => openEdit(a)} title="Edit">✏️</button>
                  <button style={{ ...styles.iconBtn, fontSize: 14 }} onClick={() => handleDelete(a.id)} title="Delete">🗑️</button>
                </div>
              </div>
              {a.note && <div style={styles.note}>📝 {a.note}</div>}
              <div style={styles.statusRow}>
                {STATUSES.map(s => (
                  <button key={s}
                    style={{ ...styles.statusBtn, ...(a.status === s ? { background: STATUS_STYLE[s]?.bg, color: STATUS_STYLE[s]?.color, fontWeight: 600 } : {}) }}
                    onClick={() => updateStatus(a.id, s)}>{s}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div style={styles.overlay} onClick={e => e.target === e.currentTarget && closeModal()}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>{editId ? "Edit application" : "Add application"}</h3>
              <button style={styles.closeBtn} onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSave} style={styles.form}>
              <div style={styles.row}>
                <Field label="Role / Position *" value={form.role} onChange={v => setForm({ ...form, role: v })} placeholder="Frontend Developer Intern" />
                <Field label="Company *" value={form.company} onChange={v => setForm({ ...form, company: v })} placeholder="Google" />
              </div>
              <div style={styles.row}>
                <SelectField label="Platform" value={form.platform} onChange={v => setForm({ ...form, platform: v })} options={PLATFORMS} />
                <SelectField label="Status" value={form.status} onChange={v => setForm({ ...form, status: v })} options={STATUSES} />
              </div>
              <div style={styles.row}>
                <Field label="Date applied" value={form.date_applied} onChange={v => setForm({ ...form, date_applied: v })} type="date" />
                <Field label="Location" value={form.location} onChange={v => setForm({ ...form, location: v })} placeholder="Bangalore / Remote" />
              </div>
              <div style={styles.row}>
                <Field label="Stipend / CTC" value={form.stipend} onChange={v => setForm({ ...form, stipend: v })} placeholder="₹20,000/month" />
                <Field label="Application URL" value={form.url} onChange={v => setForm({ ...form, url: v })} placeholder="https://..." />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Notes</label>
                <textarea style={{ ...styles.input, height: 72, resize: "vertical" }} placeholder="Referral, deadline, next steps..."
                  value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
              </div>
              {error && <div style={styles.error}>{error}</div>}
              <div style={styles.modalFooter}>
                <button type="button" style={styles.btnSecondary} onClick={closeModal}>Cancel</button>
                <button type="submit" style={styles.btnPrimary} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div style={styles.fieldGroup}>
      <label style={styles.label}>{label}</label>
      <input style={styles.input} type={type} placeholder={placeholder} value={value}
        onChange={e => onChange(e.target.value)} />
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div style={styles.fieldGroup}>
      <label style={styles.label}>{label}</label>
      <select style={styles.input} value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

const styles = {
  page: { padding: "1.5rem 0" },
  header: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.25rem", flexWrap: "wrap", gap: 12 },
  heading: { fontSize: 22, fontWeight: 600, color: "#1a1a1a", margin: 0 },
  sub: { fontSize: 13, color: "#888", margin: "4px 0 0" },
  btnPrimary: { background: "#1a1a1a", color: "#fff", border: "none", padding: "10px 18px", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer" },
  btnSecondary: { background: "transparent", color: "#555", border: "1px solid #e5e5e5", padding: "9px 16px", borderRadius: 8, fontSize: 14, cursor: "pointer" },
  toolbar: { marginBottom: "1.25rem" },
  search: { width: "100%", padding: "10px 14px", border: "1px solid #e5e5e5", borderRadius: 10, fontSize: 14, marginBottom: 10, outline: "none", color: "#1a1a1a", boxSizing: "border-box" },
  chips: { display: "flex", gap: 6, flexWrap: "wrap" },
  chip: { background: "transparent", border: "1px solid #e5e5e5", color: "#666", padding: "5px 12px", borderRadius: 20, fontSize: 12, cursor: "pointer" },
  chipActive: { background: "#1a1a1a", color: "#fff", border: "1px solid #1a1a1a" },
  list: { display: "flex", flexDirection: "column", gap: 12 },
  card: { background: "#fff", border: "1px solid #f0f0f0", borderRadius: 12, padding: "14px 16px" },
  cardTop: { display: "flex", gap: 12, alignItems: "flex-start" },
  cardIcon: { fontSize: 28, flexShrink: 0, marginTop: 2 },
  cardInfo: { flex: 1 },
  cardRole: { fontSize: 15, fontWeight: 600, color: "#1a1a1a" },
  cardCompany: { fontSize: 13, color: "#555", marginTop: 2 },
  location: { color: "#888" },
  stipend: { color: "#16a34a", fontWeight: 500 },
  cardMeta: { display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8, alignItems: "center" },
  platformBadge: { background: "#f5f5f0", color: "#555", padding: "3px 9px", borderRadius: 20, fontSize: 11 },
  statusBadge: { padding: "3px 9px", borderRadius: 20, fontSize: 11, fontWeight: 500 },
  date: { fontSize: 11, color: "#aaa" },
  actions: { display: "flex", gap: 4, alignItems: "center" },
  iconBtn: { background: "transparent", border: "none", cursor: "pointer", padding: "4px 6px", borderRadius: 6, fontSize: 16, textDecoration: "none" },
  note: { fontSize: 12, color: "#666", marginTop: 10, paddingTop: 10, borderTop: "1px solid #f5f5f5" },
  statusRow: { display: "flex", gap: 4, flexWrap: "wrap", marginTop: 10, paddingTop: 10, borderTop: "1px solid #f5f5f5" },
  statusBtn: { background: "transparent", border: "none", color: "#aaa", padding: "3px 8px", borderRadius: 6, fontSize: 11, cursor: "pointer" },
  empty: { color: "#aaa", padding: "2rem", textAlign: "center" },
  emptyBox: { textAlign: "center", padding: "3rem 1rem", color: "#555" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 16 },
  modal: { background: "#fff", borderRadius: 16, padding: "1.5rem", width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" },
  modalTitle: { fontSize: 17, fontWeight: 600, color: "#1a1a1a", margin: 0 },
  closeBtn: { background: "transparent", border: "none", fontSize: 18, cursor: "pointer", color: "#888", padding: "2px 6px" },
  form: { display: "flex", flexDirection: "column", gap: 12 },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 4 },
  label: { fontSize: 12, color: "#666", fontWeight: 500 },
  input: { padding: "9px 11px", border: "1px solid #e5e5e5", borderRadius: 8, fontSize: 14, outline: "none", color: "#1a1a1a", background: "#fff" },
  error: { background: "#fef2f2", color: "#dc2626", padding: "10px 12px", borderRadius: 8, fontSize: 13 },
  modalFooter: { display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 },
};
