/**
 * EpiWatch BD — Express Server
 * API gateway, WebSocket push, MongoDB + optional Redis
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
const { Server: SocketServer } = require('socket.io');
const mongoose = require('mongoose');
const { createCache } = require('./services/cache');

// Routes
const authRoutes = require('./routes/auth');
const districtRoutes = require('./routes/districts');
const alertRoutes = require('./routes/alerts');
const reportRoutes = require('./routes/reports');
const hospitalRoutes = require('./routes/hospitals');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const server = http.createServer(app);

// ── Socket.io (live alert push) ───────────────────────────────────────────
const io = new SocketServer(server, {
  cors: { origin: '*' }
});
app.set('io', io);
io.on('connection', (socket) => {
  console.log(`[WS] client connected: ${socket.id}`);
  socket.on('disconnect', () => {
    console.log(`[WS] client disconnected: ${socket.id}`);
  });
});

// ── Core Middleware ───────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

// ── Cache (Redis-optional) ────────────────────────────────────────────────
const cache = createCache(process.env.REDIS_URL);
app.set('cache', cache);

// ── Routes ────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to EpiWatch BD API Server',
    status: 'online',
    frontend: 'http://localhost:5173',
    endpoints: {
      health: '/api/health',
      districts: '/api/districts',
      alerts: '/api/alerts/active',
      hospitals: '/api/hospitals'
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/districts', districtRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/hospitals', hospitalRoutes);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'EpiWatch BD API',
    version: '1.0.0',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    cache: process.env.REDIS_URL ? 'redis' : 'in-memory'
  });
});

// ── Error Handler ─────────────────────────────────────────────────────────
app.use(errorHandler);

// ── MongoDB + Server Start ────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/epiwatchbd';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log(`[DB] Connected to MongoDB`);
    server.listen(PORT, () => {
      console.log(`[API] EpiWatch BD server running on port ${PORT}`);
      console.log(`[AI]  Expecting AI microservice at ${process.env.AI_SERVICE_URL || 'http://localhost:5001'}`);
    });
  })
  .catch((err) => {
    console.error('[DB] MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = { app, io };
