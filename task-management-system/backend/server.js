const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const projectRoutes = require('./routes/projectRoutes');
const goalRoutes = require('./routes/goalRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const gamificationRoutes = require('./routes/gamificationRoutes');
const focusRoutes = require('./routes/focusRoutes');
const webhookRoutes = require('./routes/webhookRoutes');
const calendarRoutes = require('./routes/calendarRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const db = require('./config/database');
const { startKeepAlive } = require('./utils/keepAlive');

const app = express();

// Behind Render's proxy: trust the first hop so rate limiting sees real client IPs
app.set('trust proxy', 1);

// Security Middleware
app.use(helmet({ crossOriginResourcePolicy: false })); // Allow cross-origin images
// CLIENT_URL may list several allowed frontend origins, comma-separated
const allowedOrigins = env.clientUrl.split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean);
// maxAge lets browsers cache the preflight (OPTIONS) response for 24h,
// saving a full network round trip on most API calls.
app.use(cors({ origin: allowedOrigins, credentials: true, maxAge: 86400 }));

// Serve static files from uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check — registered before the rate limiter so uptime monitors
// (UptimeRobot, the built-in keep-alive pinger) never use up the API quota.
// It also runs a trivial query so the database connection stays active.
app.get('/api/health', async (req, res) => {
  let database = 'up';
  try {
    await db.query('SELECT 1');
  } catch (err) {
    database = 'down';
  }
  res.status(database === 'up' ? 200 : 503).json({
    status: database === 'up' ? 'ok' : 'degraded',
    database,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Rate limiting
// Render routes traffic through Cloudflare, which sets the real visitor IP in
// CF-Connecting-IP / True-Client-IP (and overwrites any client-supplied value).
// Fall back to req.ip locally. ipKeyGenerator groups IPv6 addresses by subnet.
const clientKey = (req) =>
  ipKeyGenerator(req.headers['cf-connecting-ip'] || req.headers['true-client-ip'] || req.ip);

// JSON body so the frontend can show the real reason instead of a generic error
const limitHandler = (message) => (req, res, next, options) =>
  res.status(options.statusCode).json({ success: false, message });

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  keyGenerator: clientKey,
  handler: limitHandler('Too many requests. Please wait a few minutes and try again.'),
});
app.use('/api', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // strict limit for auth routes
  skipSuccessfulRequests: true, // only failed attempts count toward the limit
  keyGenerator: clientKey,
  handler: limitHandler('Too many failed attempts. Please try again in 15 minutes.'),
});

// Body Parser Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/focus', focusRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/', (req, res) => {
  res.send('Task Management System API is running...');
});

// Ignore favicon requests
app.get('/favicon.ico', (req, res) => res.status(204).end());

// Error Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = env.port || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${env.nodeEnv} mode on port ${PORT}`);
  startKeepAlive();
});
