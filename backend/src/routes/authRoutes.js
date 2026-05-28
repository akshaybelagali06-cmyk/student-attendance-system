/**
 * Authentication Routes
 */
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const protect = require('../middleware/auth');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');
const authValidator = require('../validators/authValidator');

// Public routes
router.post('/register', authLimiter, validate(authValidator.register), authController.register);
router.post('/login', authLimiter, validate(authValidator.login), authController.login);

// Protected routes
router.use(protect);
router.get('/me', authController.getMe);
router.put('/profile', validate(authValidator.updateProfile), authController.updateProfile);
router.post('/change-password', validate(authValidator.changePassword), authController.changePassword);
router.post('/logout', authController.logout);

module.exports = router;
