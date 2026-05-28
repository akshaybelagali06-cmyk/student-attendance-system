/**
 * Attendance Routes
 */
const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const protect = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { recognitionLimiter } = require('../middleware/rateLimiter');

// Protect all routes
router.use(protect);

router.post('/recognize', roleCheck('admin'), recognitionLimiter, attendanceController.recognize);
router.get('/session/:sessionId', attendanceController.getSessionAttendance);
router.get('/student/:studentId', attendanceController.getStudentAttendance);
router.post('/mark-manual', roleCheck('admin'), attendanceController.markManual);
router.put('/:id', roleCheck('admin'), attendanceController.updateAttendance);

module.exports = router;
