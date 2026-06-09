const ApiError = require('../utils/ApiError');

/**
 * Role-based authorization middleware
 * Pass in the roles that are allowed to access a route
 * Usage: authorize('admin', 'manager')
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Please log in first.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden(
        `Role '${req.user.role}' is not authorized to access this resource.`
      ));
    }

    next();
  };
};

module.exports = authorize;
