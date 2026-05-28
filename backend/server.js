/**
 * Server Entry Point
 */
const app = require('./src/app');
const connectDB = require('./src/config/db');
const env = require('./src/config/env');

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ UNCAUGHT EXCEPTION! Shutting down server...');
  console.error(err.name, ':', err.message);
  console.error(err.stack);
  process.exit(1);
});

// Connect to Database and start server
const startServer = async () => {
  // Connect to database
  await connectDB();

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    console.log(`   API Endpoint: http://localhost:${env.PORT}/api`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    console.error('❌ UNHANDLED REJECTION! Shutting down server gracefully...');
    console.error(err.name, ':', err.message);
    console.error(err.stack);
    server.close(() => {
      process.exit(1);
    });
  });
};

startServer();
