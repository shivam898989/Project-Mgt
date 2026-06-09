const jwt = require('jsonwebtoken');
const env = require('../config/env');

/**
 * Generate a short-lived access token (15 min by default)
 * Only stores what the middleware needs to identify the user
 */
const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
};

/**
 * Generate a long-lived refresh token (7 days by default)
 * Used to get a new access token without re-logging in
 */
const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
  );
};

/**
 * Verify and decode a JWT token
 * Returns the decoded payload or throws if invalid/expired
 */
const verifyToken = (token, secret) => {
  return jwt.verify(token, secret);
};

module.exports = { generateAccessToken, generateRefreshToken, verifyToken };
