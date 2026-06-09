const { User, RefreshToken } = require('../models');
const { generateAccessToken, generateRefreshToken, verifyToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if email is already taken
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw ApiError.conflict('Email is already registered.');
    }

    // Only allow 'member' and 'manager' roles during registration
    // Admin accounts should be created manually or through seeding
    const allowedRole = ['member', 'manager'].includes(role) ? role : 'member';

    // Create the user (password gets hashed via the beforeCreate hook)
    const user = await User.scope('withPassword').create({
      name,
      email,
      password,
      role: allowedRole,
    });

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token to DB
    await RefreshToken.create({
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    // Don't send back the password
    const userResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      createdAt: user.createdAt,
    };

    res.status(201).json({
      status: 'success',
      message: 'Registration successful!',
      data: {
        user: userResponse,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login with email and password
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Need the password scope to actually check credentials
    const user = await User.scope('withPassword').findOne({ where: { email } });
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password.');
    }

    // Check password
    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid email or password.');
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token
    await RefreshToken.create({
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const userResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      createdAt: user.createdAt,
    };

    res.json({
      status: 'success',
      message: 'Login successful!',
      data: {
        user: userResponse,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh access token using a valid refresh token
 * POST /api/auth/refresh
 */
const refreshTokenHandler = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw ApiError.badRequest('Refresh token is required.');
    }

    // Verify the refresh token signature
    const decoded = verifyToken(refreshToken, env.JWT_REFRESH_SECRET);

    // Check it exists in the DB (hasn't been revoked)
    const storedToken = await RefreshToken.findOne({
      where: { token: refreshToken, userId: decoded.id },
    });

    if (!storedToken) {
      throw ApiError.unauthorized('Invalid refresh token.');
    }

    // Check it hasn't expired in our DB
    if (new Date() > storedToken.expiresAt) {
      await storedToken.destroy();
      throw ApiError.unauthorized('Refresh token has expired.');
    }

    // Get the user and issue a new access token
    const user = await User.findByPk(decoded.id);
    if (!user) {
      throw ApiError.unauthorized('User not found.');
    }

    const newAccessToken = generateAccessToken(user);

    res.json({
      status: 'success',
      data: { accessToken: newAccessToken },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Logout — invalidate the refresh token
 * POST /api/auth/logout
 */
const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      // Remove this specific refresh token from DB
      await RefreshToken.destroy({ where: { token: refreshToken } });
    }

    res.json({
      status: 'success',
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * GET /api/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    res.json({
      status: 'success',
      data: { user: req.user },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, refreshToken: refreshTokenHandler, logout, getMe };
