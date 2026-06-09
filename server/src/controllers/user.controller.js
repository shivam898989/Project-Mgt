const { User } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Get all users (admin only)
 * GET /api/users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      order: [['createdAt', 'DESC']],
    });

    res.json({
      status: 'success',
      results: users.length,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single user by ID
 * GET /api/users/:id
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      throw ApiError.notFound('User not found.');
    }

    res.json({
      status: 'success',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 * PUT /api/users/:id
 */
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Users can only update themselves, unless they're an admin
    if (req.user.id !== id && req.user.role !== 'admin') {
      throw ApiError.forbidden('You can only update your own profile.');
    }

    const user = await User.findByPk(id);
    if (!user) {
      throw ApiError.notFound('User not found.');
    }

    const { name, email, avatar, role } = req.body;

    // Regular users can update name, email, avatar
    if (name) user.name = name;
    if (email) user.email = email;
    if (avatar !== undefined) user.avatar = avatar;

    // Only admins can change roles
    if (role && req.user.role === 'admin') {
      user.role = role;
    }

    await user.save();

    res.json({
      status: 'success',
      message: 'Profile updated successfully.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete user (admin only)
 * DELETE /api/users/:id
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      throw ApiError.notFound('User not found.');
    }

    // Don't let admins delete themselves
    if (req.user.id === user.id) {
      throw ApiError.badRequest("You can't delete your own account from here.");
    }

    await user.destroy();

    res.json({
      status: 'success',
      message: 'User deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
