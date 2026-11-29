const express = require('express');
const cors    = require('cors');
const fs      = require('fs');
const path    = require('path');
const bcrypt  = require('bcrypt');

const app       = express();
const PORT = process.env.PORT || 5000;
const MOCKS_FILE = path.join(__dirname, 'mocks.json');
const USERS_FILE = path.join(__dirname, 'users.json');
const SALT_ROUNDS = 10;

app.use(cors());
app.use(express.json());

// ══════════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════════
function sanitize(str) {
  return String(str || '').trim().replace(/[<>]/g, '');
}

function loadUsers() {
  try {
    if (fs.existsSync(USERS_FILE))
      return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')) || [];
  } catch (err) { console.error('Could not load users.json:', err.message); }
  return [];
}

function saveUsers(users) {
  try { fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2)); }
  catch (err) { console.error('Could not save users.json:', err.message); }
}

// ══════════════════════════════════════════
//  AUTH ROUTES
// ══════════════════════════════════════════

// Register — with bcrypt hashing
app.post('/api/register', async (req, res) => {
  const name     = sanitize(req.body.name);
  const email    = sanitize(req.body.email).toLowerCase();
  const password = String(req.body.password || '');

  // Validation
  if (!name || !email || !password)
    return res.status(400).json({ error: 'All fields are required' });
  if (name.length < 2)
    return res.status(400).json({ error: 'Name must be at least 2 characters' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: 'Please enter a valid email address' });
  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  if (password.length > 100)
    return res.status(400).json({ error: 'Password too long' });

  const users = loadUsers();

  if (users.find(u => u.email === email))
    return res.status(409).json({ error: 'Email already registered' });

  try {
    // Hash password with bcrypt
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser = {
      id:        Date.now(),
      name,
      email,
      password:  hashedPassword,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);
    console.log(`✅ Registered: ${name} (${email})`);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: { id: newUser.id, name: newUser.name, email: newUser.email }
    });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login — with bcrypt compare
app.post('/api/login', async (req, res) => {
  const email    = sanitize(req.body.email).toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' });

  const users = loadUsers();
  const user  = users.find(u => u.email === email);

  if (!user)
    return res.status(401).json({ error: 'Invalid email or password' });

  try {
    // Compare with bcrypt
    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ error: 'Invalid email or password' });

    console.log(`✅ Login: ${user.name}`);
    res.json({
      success: true,
      message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// ══════════════════════════════════════════
//  MOCK API SYSTEM
// ══════════════════════════════════════════
let mockAPIs = [];
const registeredRoutes = {};

function registerRoute(config) {
  const endpoint     = config.endpoint;
  const delay        = typeof config.delay === 'number' ? config.delay : Number(config.delay) || 0;
  const statusCode   = Number(config.statusCode);
  const safeStatus   = (statusCode >= 100 && statusCode <= 599) ? statusCode : 200;
  const responseBody = config.responseBody || { message: 'Mock response' };
  const method       = (config.method || 'GET').toLowerCase();
  const routeKey     = method.toUpperCase() + endpoint;
  const customHeaders = config.customHeaders || {};

  console.log(`✅ Mock: ${method.toUpperCase()} ${endpoint} | delay: ${delay}ms | status: ${safeStatus}`);

  if (!registeredRoutes[routeKey]) {
    registeredRoutes[routeKey] = true;

    const handler = (req, res) => {
      const live = mockAPIs.find(m => m.endpoint === endpoint && m.method.toUpperCase() === method.toUpperCase());
      if (live && live.enabled === false)
        return res.status(503).json({ error: 'This mock endpoint is currently disabled' });

      const liveHeaders = (live && live.customHeaders) ? live.customHeaders : customHeaders;
      if (liveHeaders && typeof liveHeaders === 'object') {
        Object.entries(liveHeaders).forEach(([k, v]) => { if (k && v) res.setHeader(k, v); });
      }

      const liveDelay  = live ? (typeof live.delay === 'number' ? live.delay : Number(live.delay) || 0) : delay;
      const liveStatus = live ? (Number(live.statusCode) || safeStatus) : safeStatus;
      const liveBody   = live ? (live.responseBody || responseBody) : responseBody;

      setTimeout(() => res.status(liveStatus).json(liveBody), liveDelay);
    };

    if      (method === 'get')    app.get(endpoint, handler);
    else if (method === 'post')   app.post(endpoint, handler);
    else if (method === 'put')    app.put(endpoint, handler);
    else if (method === 'delete') app.delete(endpoint, handler);
  }
}

function loadMocksFromDisk() {
  try {
    if (fs.existsSync(MOCKS_FILE)) {
      const saved = JSON.parse(fs.readFileSync(MOCKS_FILE, 'utf8'));
      if (Array.isArray(saved)) {
        saved.forEach(config => {
          if (config.enabled === undefined) config.enabled = true;
          mockAPIs.push(config);
          registerRoute(config);
        });
        console.log(`📂 Loaded ${saved.length} mock(s) from mocks.json`);
      }
    }
  } catch (err) { console.error('Could not load mocks.json:', err.message); }
}

function saveMocksToDisk() {
  try { fs.writeFileSync(MOCKS_FILE, JSON.stringify(mockAPIs, null, 2)); }
  catch (err) { console.error('Could not save mocks.json:', err.message); }
}

// Create mock
app.post('/api/create-mock', (req, res) => {
  const config = req.body;
  if (!config.endpoint || !config.endpoint.startsWith('/'))
    return res.status(400).json({ error: 'Endpoint must start with /' });
  if (mockAPIs.find(m => m.endpoint === config.endpoint && m.method === config.method))
    return res.status(409).json({ error: `Mock already exists: ${config.method} ${config.endpoint}` });
  config.enabled = true;
  mockAPIs.push(config);
  saveMocksToDisk();
  registerRoute(config);
  const delay = typeof config.delay === 'number' ? config.delay : Number(config.delay) || 0;
  res.json({ success: true, message: `Mock created: ${config.endpoint}`, url: `http://localhost:${PORT}${config.endpoint}`, delay });
});

// Toggle
app.patch('/api/mocks/toggle', (req, res) => {
  const { endpoint, method } = req.body;
  const mock = mockAPIs.find(m => m.endpoint === endpoint && m.method === method);
  if (!mock) return res.status(404).json({ error: 'Mock not found' });
  mock.enabled = !mock.enabled;
  saveMocksToDisk();
  console.log(`${mock.enabled ? '✅ Enabled' : '⏸  Disabled'}: ${method} ${endpoint}`);
  res.json({ success: true, enabled: mock.enabled });
});

// Export
app.get('/api/mocks/export', (req, res) => {
  res.setHeader('Content-Disposition', 'attachment; filename="nexshop-mocks.json"');
  res.setHeader('Content-Type', 'application/json');
  res.send(JSON.stringify(mockAPIs, null, 2));
});

// Import
app.post('/api/mocks/import', (req, res) => {
  const { mocks } = req.body;
  if (!Array.isArray(mocks)) return res.status(400).json({ error: 'Expected { mocks: [...] }' });
  let added = 0;
  mocks.forEach(config => {
    if (!mockAPIs.find(m => m.endpoint === config.endpoint && m.method === config.method)) {
      config.enabled = config.enabled !== false;
      mockAPIs.push(config);
      registerRoute(config);
      added++;
    }
  });
  saveMocksToDisk();
  res.json({ success: true, message: `Imported ${added} mock(s)`, total: mockAPIs.length });
});

// Get all mocks
app.get('/api/mocks', (req, res) => res.json(mockAPIs));

// Delete mock
app.delete('/api/mocks', (req, res) => {
  const { endpoint, method } = req.body;
  mockAPIs = mockAPIs.filter(m => !(m.endpoint === endpoint && m.method === method));
  saveMocksToDisk();
  res.json({ success: true });
});

// Live stats
app.get('/api/stats', (req, res) => {
  const enabled  = mockAPIs.filter(m => m.enabled !== false).length;
  const disabled = mockAPIs.filter(m => m.enabled === false).length;
  const users    = loadUsers();
  res.json({
    totalMocks:    mockAPIs.length,
    enabledMocks:  enabled,
    disabledMocks: disabled,
    totalUsers:    users.length,
    uptime:        Math.round(process.uptime()),
    uptimeLabel:   formatUptime(process.uptime()),
    serverTime:    new Date().toLocaleTimeString()
  });
});

function formatUptime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

app.get('/', (req, res) => res.json({
  message: 'API Failure Simulator running',
  mocks:   mockAPIs.length,
  uptime:  formatUptime(process.uptime())
}));

loadMocksFromDisk();

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));