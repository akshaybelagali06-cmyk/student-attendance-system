/**
 * Session Validators
 * Joi schemas for session-related request validation
 */
const Joi = require('joi');

const createSession = {
  body: Joi.object({
    title: Joi.string().required().messages({
      'any.required': 'Session title is required',
    }),
    department: Joi.string().required().messages({
      'any.required': 'Department is required',
    }),
    semester: Joi.number().integer().min(1).max(8).required().messages({
      'any.required': 'Semester is required',
    }),
    section: Joi.string().uppercase().default('A'),
    subject: Joi.string().allow('').default(''),
    date: Joi.date().default(() => new Date()),
  }),
};

const listSessions = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    status: Joi.string().valid('active', 'completed', 'cancelled'),
    department: Joi.string(),
    semester: Joi.number().integer().min(1).max(8),
    startDate: Joi.date(),
    endDate: Joi.date(),
    sortBy: Joi.string().valid('date', 'createdAt', 'title').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

module.exports = { createSession, listSessions };
