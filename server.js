// ============================================================
//  JAKARIYA PORTFOLIO — NODE.JS / EXPRESS BACKEND SERVER
// ============================================================
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.set('trust proxy', true);
const PORT = process.env.PORT || 5000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'cyberjk';
const DB_PATH = path.join(__dirname, 'database', 'db.json');

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// ---- Optional MongoDB Connection ----
let useMongo = false;
let MessageModel = null;

if (process.env.MONGODB_URI) {
  const mongoose = require('mongoose');
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => {
      useMongo = true;
      const msgSchema = new mongoose.Schema({
        name: { type: String, required: true },
        email: { type: String, required: true },
        subject: { type: String, required: true },
        message: { type: String, required: true },
        read: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now }
      });
      MessageModel = mongoose.model('Message', msgSchema);
      console.log('[DB] Connected to MongoDB');
    })
    .catch((err) => {
      console.warn('[DB] MongoDB failed, falling back to local JSON DB:', err.message);
    });
}

// ---- Local JSON DB Helpers ----
function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify({ profile: {}, projects: [], messages: [], analytics: { views: 0 } }, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function requireAdmin(req, res, next) {
  const key = req.headers['x-admin-key'] || req.query.key;
  if (key !== ADMIN_KEY) {
    return res.status(401).json({ success: false, error: 'Unauthorized: Invalid admin key' });
  }
  next();
}

// ---- ROUTES ----
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'online',
    database: useMongo ? 'MongoDB' : 'Local JSON (database/db.json)',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/portfolio', (req, res) => {
  const db = readDB();
  res.json({
    success: true,
    profile: db.profile,
    projects: db.projects,
    analytics: db.analytics
  });
});

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  let ip = fwd ? String(fwd).split(',')[0].trim() : (req.headers['x-real-ip'] || req.ip || req.socket?.remoteAddress || 'Unknown');
  ip = String(ip).replace(/^::ffff:/, '');
  if (ip === '::1') ip = '127.0.0.1';
  return ip;
}

function parseDeviceInfo(ua) {
  const s = String(ua || '');
  let os = 'Unknown OS';
  let device = 'Desktop / Unknown';
  let browser = 'Unknown Browser';

  if (/android/i.test(s)) {
    os = 'Android';
    const m = s.match(/Android[^;)]*;\s*([^;)]+)/i);
    device = m && m[1] && !/wv|build/i.test(m[1]) ? m[1].trim() : 'Android Phone';
  } else if (/iPhone/i.test(s)) {
    os = 'iOS';
    device = 'iPhone';
  } else if (/iPad/i.test(s)) {
    os = 'iPadOS';
    device = 'iPad';
  } else if (/Windows NT 10\.0/i.test(s)) {
    os = 'Windows 10/11';
    device = 'Windows PC';
  } else if (/Windows/i.test(s)) {
    os = 'Windows';
    device = 'Windows PC';
  } else if (/Macintosh|Mac OS X/i.test(s)) {
    os = 'macOS';
    device = 'Mac';
  } else if (/Linux/i.test(s)) {
    os = 'Linux';
    device = 'Linux PC';
  } else if (/bot|crawler|spider|curl|wget|python/i.test(s)) {
    os = 'Script / Bot';
    device = 'Automated Client';
  }

  if (/Edg\//i.test(s)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(s)) browser = 'Opera';
  else if (/Chrome\//i.test(s) && !/Edg\//i.test(s)) browser = 'Chrome';
  else if (/Firefox\//i.test(s)) browser = 'Firefox';
  else if (/Safari\//i.test(s) && !/Chrome\//i.test(s)) browser = 'Safari';
  else if (/curl/i.test(s)) browser = 'cURL';

  return { device, os, browser };
}

// Track visitor
app.post('/api/analytics/visit', (req, res) => {
  const db = readDB();
  if (!db.analytics) db.analytics = { views: 0 };
  db.analytics.views = (db.analytics.views || 0) + 1;
  db.analytics.lastVisited = new Date().toISOString();

  const ua = req.headers['user-agent'] || '';
  const { device, os, browser } = parseDeviceInfo(ua);
  const { page, screen } = req.body || {};

  if (!Array.isArray(db.visitors)) db.visitors = [];
  db.visitors.unshift({
    id: 'vis-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    ip: getClientIp(req),
    device,
    os,
    browser,
    screen: screen ? String(screen).slice(0, 30) : '-',
    page: page ? String(page).slice(0, 100) : '/',
    userAgent: ua.slice(0, 250),
    visitedAt: new Date().toISOString()
  });
  if (db.visitors.length > 200) db.visitors = db.visitors.slice(0, 200);

  writeDB(db);
  res.json({ success: true, views: db.analytics.views });
});

// Admin: Get visitor logs
app.get('/api/visitors', requireAdmin, (req, res) => {
  const db = readDB();
  res.json({
    success: true,
    visitors: db.visitors || [],
    totalViews: db.analytics?.views || 0
  });
});

// Admin: Clear visitor logs
app.delete('/api/visitors', requireAdmin, (req, res) => {
  const db = readDB();
  db.visitors = [];
  writeDB(db);
  res.json({ success: true });
});

// Contact form submission
app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, error: 'All fields (name, email, subject, message) are required.' });
  }

  const newMsg = {
    id: 'msg-' + Date.now(),
    name: String(name).trim(),
    email: String(email).trim(),
    subject: String(subject).trim(),
    message: String(message).trim(),
    read: false,
    createdAt: new Date().toISOString()
  };

  if (useMongo && MessageModel) {
    const saved = await MessageModel.create(newMsg);
    return res.status(201).json({ success: true, message: 'Message saved to MongoDB!', data: saved });
  }

  const db = readDB();
  db.messages.unshift(newMsg);
  writeDB(db);
  res.status(201).json({ success: true, message: 'Message saved to database!', data: newMsg });
});

// Admin: Get all messages
app.get('/api/messages', requireAdmin, async (req, res) => {
  if (useMongo && MessageModel) {
    const msgs = await MessageModel.find().sort({ createdAt: -1 });
    return res.json({ success: true, messages: msgs });
  }
  const db = readDB();
  res.json({ success: true, messages: db.messages || [], analytics: db.analytics });
});

// Admin: Mark message as read
app.patch('/api/messages/:id/read', requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (useMongo && MessageModel) {
    await MessageModel.findByIdAndUpdate(id, { read: true });
    return res.json({ success: true });
  }
  const db = readDB();
  const msg = db.messages.find((m) => m.id === id);
  if (!msg) return res.status(404).json({ success: false, error: 'Message not found' });
  msg.read = true;
  writeDB(db);
  res.json({ success: true, data: msg });
});

// Admin: Delete message
app.delete('/api/messages/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (useMongo && MessageModel) {
    await MessageModel.findByIdAndDelete(id);
    return res.json({ success: true });
  }
  const db = readDB();
  db.messages = db.messages.filter((m) => m.id !== id);
  writeDB(db);
  res.json({ success: true });
});

// Admin: Add project
app.post('/api/projects', requireAdmin, (req, res) => {
  const { title, period, stack, description, url } = req.body || {};
  if (!title || !description) {
    return res.status(400).json({ success: false, error: 'Title and description are required.' });
  }
  const db = readDB();
  const proj = {
    id: 'proj-' + Date.now(),
    title: String(title).trim(),
    period: String(period || '2026').trim(),
    stack: Array.isArray(stack) ? stack : String(stack || 'Web').split(',').map((s) => s.trim()).filter(Boolean),
    description: String(description).trim(),
    url: String(url || '#').trim()
  };
  db.projects.push(proj);
  writeDB(db);
  res.status(201).json({ success: true, data: proj });
});

// Admin: Delete project
app.delete('/api/projects/:id', requireAdmin, (req, res) => {
  const db = readDB();
  db.projects = db.projects.filter((p) => p.id !== req.params.id);
  writeDB(db);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`\n[SERVER] Portfolio Backend running at http://localhost:${PORT}`);
  console.log(`[ADMIN]  Admin Dashboard at http://localhost:${PORT}/admin.html`);
});
