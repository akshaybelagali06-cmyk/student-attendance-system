/**
 * Request Validation Middleware
 * Validates request body/params/query against Joi schemas
 */
const ApiError = require('../utils/ApiError');

/**
 * Validate request against a Joi schema
 * @param {Object} schema - Joi schema with optional body, params, query keys
 */
const validate = (schema) => {
  return (req, res, next) => {
    const errors = [];

    // Validate each part of the request
    ['body', 'params', 'query'].forEach((key) => {
      if (schema[key]) {
        const { error, value } = schema[key].validate(req[key], {
          abortEarly: false,
          stripUnknown: true,
        });

        if (error) {
          error.details.forEach((detail) => {
            errors.push(detail.message.replace(/"/g, ''));
          });
        } else {
          // Replace with validated/sanitized values
          req[key] = value;
        }
      }
    });

    if (errors.length > 0) {
      throw ApiError.badRequest('Validation Error', errors);
    }

    next();
  };
};

module.exports = validate;
