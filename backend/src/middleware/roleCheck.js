/**
 * Role-Based Access Control Middleware
 * Restricts routes to specific user roles
 * Usage: roleCheck('admin') or roleCheck('admin', 'viewer')
 */
const ApiError = require('../utils/ApiError');

const roleCheck = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw ApiError.unauthorized('Authentication required');
    }

    if (!roles.includes(req.user.role)) {
      throw ApiError.forbidden(
        `Role '${req.user.role}' is not authorized to access this resource`
      );
    }

    next();
  };
};

module.exports = roleCheck;
