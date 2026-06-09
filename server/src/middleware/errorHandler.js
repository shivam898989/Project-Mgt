const logger = require('../utils/logger');
const env = require('../config/env');

/**
 * Global error handler
 * Catches all errors thrown in the app and returns proper responses
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Sequelize validation errors (model-level validation)
  if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = err.errors.map((e) => e.message).join(', ');
  }

  // Sequelize unique constraint violations
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    message = 'A record with this value already exists.';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token.';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token has expired.';
  }

  // Log the error (full stack in development, just the message in production)
  if (statusCode >= 500) {
    logger.error(`${statusCode} - ${message}`);
    if (env.NODE_ENV === 'development') {
      logger.error(err.stack);
    }
  }

  res.status(statusCode).json({
    status: statusCode >= 500 ? 'error' : 'fail',
    message: env.NODE_ENV === 'production' && statusCode >= 500
      ? 'Something went wrong'
      : message,
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
