require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_change_in_production";
const DB_PATH = path.join(__dirname, "db.json");

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());

// ─── Simple JSON file database ───────────────────────────────────────────────
function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    const init = { users: [], applications: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(init, null, 2));
    return init;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function nextId(arr) {
  return arr.length === 0 ? 1 : Math.max(...arr.map(x => x.id)) + 1;
}

// ─── Auth middleware ─────────────────────────────────────────────────────────
function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

// ─── AUTH ROUTES ─────────────────────────────────────────────────────────────

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: "All fields required" });

  const db = readDB();
  if (db.users.find(u => u.email === email))
    return res.status(400).json({ error: "Email already registered" });

  const hashed = await bcrypt.hash(password, 10);
  const user = { id: nextId(db.users), name, email, password: hashed, created_at: new Date().toISOString() };
  db.users.push(user);
  writeDB(db);

  const token = jwt.sign({ id: user.id, name, email }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, name, email } });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: "Invalid credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: "Invalid credentials" });

  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.get("/api/auth/me", auth, (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ id: user.id, name: user.name, email: user.email, created_at: user.created_at });
});

// ─── APPLICATION ROUTES ──────────────────────────────────────────────────────

app.get("/api/applications", auth, (req, res) => {
  const { status, platform, search } = req.query;
  const db = readDB();
  let apps = db.applications.filter(a => a.user_id === req.user.id);

  if (status && status !== "All") apps = apps.filter(a => a.status === status);
  if (platform && platform !== "All") apps = apps.filter(a => a.platform === platform);
  if (search) {
    const q = search.toLowerCase();
    apps = apps.filter(a =>
      a.role.toLowerCase().includes(q) ||
      a.company.toLowerCase().includes(q) ||
      a.platform.toLowerCase().includes(q)
    );
  }

  apps.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(apps);
});

app.get("/api/applications/stats", auth, (req, res) => {
  const db = readDB();
  const apps = db.applications.filter(a => a.user_id === req.user.id);

  const stats = {
    total: apps.length,
    applied: apps.filter(a => a.status === "Applied").length,
    assessment: apps.filter(a => a.status === "Assessment").length,
    interview: apps.filter(a => a.status === "Interview").length,
    offer: apps.filter(a => a.status === "Offer").length,
    rejected: apps.filter(a => a.status === "Rejected").length,
    wishlist: apps.filter(a => a.status === "Wishlist").length,
  };

  const platformMap = {};
  apps.forEach(a => { platformMap[a.platform] = (platformMap[a.platform] || 0) + 1; });
  const byPlatform = Object.entries(platformMap)
    .map(([platform, count]) => ({ platform, count }))
    .sort((a, b) => b.count - a.count);

  const recent = [...apps].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);

  res.json({ stats, byPlatform, recent });
});

app.post("/api/applications", auth, (req, res) => {
  const { role, company, platform, status, date_applied, url, stipend, location, note } = req.body;
  if (!role || !company || !platform)
    return res.status(400).json({ error: "Role, company and platform are required" });

  const db = readDB();
  const newApp = {
    id: nextId(db.applications),
    user_id: req.user.id,
    role, company, platform,
    status: status || "Applied",
    date_applied: date_applied || null,
    url: url || null,
    stipend: stipend || null,
    location: location || null,
    note: note || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.applications.push(newApp);
  writeDB(db);
  res.json(newApp);
});

app.put("/api/applications/:id", auth, (req, res) => {
  const db = readDB();
  const idx = db.applications.findIndex(a => a.id === parseInt(req.params.id) && a.user_id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  const { role, company, platform, status, date_applied, url, stipend, location, note } = req.body;
  db.applications[idx] = {
    ...db.applications[idx],
    role, company, platform, status,
    date_applied: date_applied || null,
    url: url || null,
    stipend: stipend || null,
    location: location || null,
    note: note || null,
    updated_at: new Date().toISOString(),
  };
  writeDB(db);
  res.json(db.applications[idx]);
});

app.delete("/api/applications/:id", auth, (req, res) => {
  const db = readDB();
  const idx = db.applications.findIndex(a => a.id === parseInt(req.params.id) && a.user_id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  db.applications.splice(idx, 1);
  writeDB(db);
  res.json({ success: true });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
