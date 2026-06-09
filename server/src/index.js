const app = require('./app');
const db = require('./models');
const env = require('./config/env');
const logger = require('./utils/logger');

const PORT = env.PORT;

// Start the server
const startServer = async () => {
  try {
    // Test database connection
    await db.sequelize.authenticate();
    logger.info('✅ Database connection established successfully.');

    // Sync models with database
    // In dev, alter: true will adjust tables to match models
    // In production, you'd use proper migrations
    await db.sequelize.sync({ alter: env.NODE_ENV === 'development' });
    logger.info('✅ Database models synchronized.');

    // Fire up the server
    app.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT} in ${env.NODE_ENV} mode`);
      logger.info(`📍 API available at http://localhost:${PORT}/api`);
      logger.info(`❤️  Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! Shutting down...');
  logger.error(err.message);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! Shutting down...');
  logger.error(err.message);
  process.exit(1);
});

startServer();
