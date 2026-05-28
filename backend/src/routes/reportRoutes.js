/**
 * Report Routes
 */
const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const protect = require('../middleware/auth');

// Protect all routes
router.use(protect);

router.get('/daily', reportController.getDailyReport);
router.get('/monthly', reportController.getMonthlyReport);
router.get('/student/:id', reportController.getStudentReport);
router.get('/department', reportController.getDepartmentReport);
router.get('/export/csv', reportController.exportCSV);

module.exports = router;
