/**
 * Student Validators
 * Joi schemas for student-related request validation
 */
const Joi = require('joi');

const createStudent = {
  body: Joi.object({
    studentId: Joi.string().trim().uppercase().required().messages({
      'any.required': 'Student ID is required',
    }),
    name: Joi.string().min(2).max(100).required().messages({
      'string.min': 'Name must be at least 2 characters',
      'any.required': 'Name is required',
    }),
    email: Joi.string().email().allow('').default(''),
    phone: Joi.string().allow('').default(''),
    department: Joi.string().required().messages({
      'any.required': 'Department is required',
    }),
    semester: Joi.number().integer().min(1).max(8).required().messages({
      'number.min': 'Semester must be between 1 and 8',
      'number.max': 'Semester must be between 1 and 8',
      'any.required': 'Semester is required',
    }),
    section: Joi.string().uppercase().default('A'),
  }),
};

const updateStudent = {
  body: Joi.object({
    name: Joi.string().min(2).max(100),
    email: Joi.string().email().allow(''),
    phone: Joi.string().allow(''),
    department: Joi.string(),
    semester: Joi.number().integer().min(1).max(8),
    section: Joi.string().uppercase(),
    isActive: Joi.boolean(),
  }),
  params: Joi.object({
    id: Joi.string().required(),
  }),
};

const listStudents = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    search: Joi.string().allow('').default(''),
    department: Joi.string().allow(''),
    semester: Joi.number().integer().min(1).max(8),
    section: Joi.string().uppercase(),
    isActive: Joi.boolean(),
    sortBy: Joi.string().valid('name', 'studentId', 'department', 'createdAt').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

module.exports = { createStudent, updateStudent, listStudents };
