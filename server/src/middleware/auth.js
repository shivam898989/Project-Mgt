const { verifyToken } = require('../utils/jwt');
const { User } = require('../models');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');

/**
 * Authentication middleware
 * Checks for a valid JWT in the Authorization header
 * and attaches the user to the request object
 */
const authenticate = async (req, res, next) => {
  try {
    // Grab the token from the Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('No token provided. Please log in.');
    }

    const token = authHeader.split(' ')[1];

    // Verify it's legit
    const decoded = verifyToken(token, env.JWT_SECRET);

    // Make sure the user still exists in the DB
    const user = await User.findByPk(decoded.id);
    if (!user) {
      throw ApiError.unauthorized('User no longer exists.');
    }

    // Attach user to the request so controllers can use it
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(ApiError.unauthorized('Invalid token.'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(ApiError.unauthorized('Token expired. Please refresh.'));
    }
    next(error);
  }
};

module.exports = authenticate;
