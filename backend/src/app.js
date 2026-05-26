/**
 * Express Application Configuration
 * Sets up middleware, routes, and error handling
 */

const express = require('express');
const cors = require('cors');
const chatRoutes = require('./routes/chatRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');

// Create Express app
const app = express();

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Health Insurance Chatbot API'
  });
});

// API Routes
app.use('/api/chat', chatRoutes);
app.use('/api/recommendation', recommendationRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Health Insurance Chatbot API',
    version: '1.0.0',
    endpoints: {
      chat: {
        init: 'POST /api/chat/init',
        message: 'POST /api/chat/message',
        history: 'GET /api/chat/history/:sessionId',
        profile: 'GET /api/chat/profile/:sessionId',
        reset: 'DELETE /api/chat/session/:sessionId',
        stats: 'GET /api/chat/stats'
      },
      recommendation: {
        get: 'GET /api/recommendation/:sessionId',
        products: 'GET /api/recommendation/products/all',
        compare: 'POST /api/recommendation/compare',
        direct: 'POST /api/recommendation/direct'
      }
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Error]', err);
  
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

module.exports = app;

// Made with Bob
