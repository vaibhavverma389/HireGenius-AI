const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const { Server } = require('socket.io');

const config = require('./config/env');
const { connectDB, getDbStatus } = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/error');
const { apiLimiter } = require('./middleware/rateLimiter');
const { sendSuccess } = require('./utils/responseHandler');
const logger = require('./utils/logger');

// Initialize Express App
const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: [config.frontendUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  },
});

// Attach io to request object for use inside controllers
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Security & Utility Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or Postman)
      if (!origin) return callback(null, true);
      const allowedOrigins = [
        config.frontendUrl,
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:3000',
      ];
      if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (config.env === 'development') {
  app.use(morgan('dev'));
}

// Serve uploaded static files if stored locally
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Apply rate limiting to all /api/ routes
app.use('/api', apiLimiter);

// System Health & Diagnostics Endpoint
app.get('/api/health', (req, res) => {
  const dbStatus = getDbStatus();
  return sendSuccess(res, 200, 'AI-Powered Job Portal API is live and operational.', {
    status: 'online',
    timestamp: new Date().toISOString(),
    environment: config.env,
    database: dbStatus,
    version: '1.0.0',
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

// Root friendly welcome endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the AI-Powered Job Portal and Intelligent Recruitment Platform API',
    documentation: '/api/docs',
    health: '/api/health',
  });
});

// Mount API Routes
const authRoutes = require('./routes/authRoutes');
const candidateRoutes = require('./routes/candidateRoutes');
const jobRoutes = require('./routes/jobRoutes');
const recruiterRoutes = require('./routes/recruiterRoutes');
const adminRoutes = require('./routes/adminRoutes');
const aiRoutes = require('./routes/aiRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/candidate', candidateRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/recruiter', recruiterRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);

// 404 & Centralized Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Socket.IO Connection Event Listener
io.on('connection', (socket) => {
  logger.info(`Socket client connected: ${socket.id}`);

  // User joins their personal room for direct notifications
  socket.on('join_user_room', (userId) => {
    if (userId) {
      socket.join(`user_${userId}`);
      logger.debug(`User joined private socket room: user_${userId}`);
    }
  });

  socket.on('disconnect', () => {
    logger.info(`Socket client disconnected: ${socket.id}`);
  });
});

// Start Server & Connect to DB
const startServer = async () => {
  await connectDB();
  server.listen(config.port, () => {
    logger.info(`🚀 Server running in [${config.env}] mode on port: ${config.port}`);
    logger.info(`📡 Healthcheck available at: http://localhost:${config.port}/api/health`);
  });
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = { app, server, io };
