/**
 * Server Entry Point
 * Starts the Express server
 */

require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || 'localhost';

// Start server
const server = app.listen(PORT, () => {
  console.log('\n========================================');
  console.log('🏥 Health Insurance Chatbot API');
  console.log('========================================');
  console.log(`\n✅ Server running on: http://${HOST}:${PORT}`);
  console.log(`\n📋 API Endpoints:`);
  console.log(`   - Health Check: http://${HOST}:${PORT}/health`);
  console.log(`   - API Docs: http://${HOST}:${PORT}/`);
  console.log(`   - Chat Init: POST http://${HOST}:${PORT}/api/chat/init`);
  console.log(`   - Send Message: POST http://${HOST}:${PORT}/api/chat/message`);
  console.log(`   - Get Recommendation: GET http://${HOST}:${PORT}/api/recommendation/:sessionId`);
  console.log(`\n🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('\n⏹️  Press Ctrl+C to stop the server\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n⏹️  SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('✅ HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n⏹️  SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('✅ HTTP server closed');
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Made with Bob
