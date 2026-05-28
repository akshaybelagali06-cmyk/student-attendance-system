/**
 * Dashboard Routes
 */
const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const protect = require('../middleware/auth');

// Protect all routes
router.use(protect);

router.get('/stats', reportController.getDashboardStats);
router.get('/charts', reportController.getChartData);

module.exports = router;
