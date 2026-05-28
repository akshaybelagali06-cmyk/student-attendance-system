/**
 * Attendance Controller
 * Handles face recognition and attendance marking
 */
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const attendanceService = require('../services/attendanceService');

// @desc    Recognize faces and mark attendance
// @route   POST /api/attendance/recognize
// @access  Private/Admin
const recognize = asyncHandler(async (req, res) => {
  const { image, sessionId } = req.body;

  if (!image) {
    return new ApiResponse(400, null, 'Image data is required').send(res);
  }

  if (!sessionId) {
    return new ApiResponse(400, null, 'Session ID is required').send(res);
  }

  const result = await attendanceService.recognizeAndMark(image, sessionId);
  ApiResponse.ok(result, 'Recognition completed').send(res);
});

// @desc    Get attendance for a session
// @route   GET /api/attendance/session/:sessionId
// @access  Private
const getSessionAttendance = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await attendanceService.getBySession(
    req.params.sessionId,
    parseInt(page) || 1,
    parseInt(limit) || 50
  );
  ApiResponse.ok(result, 'Session attendance retrieved').send(res);
});

// @desc    Get student attendance history
// @route   GET /api/attendance/student/:studentId
// @access  Private
const getStudentAttendance = asyncHandler(async (req, res) => {
  const result = await attendanceService.getByStudent(
    req.params.studentId,
    req.query
  );
  ApiResponse.ok(result, 'Student attendance retrieved').send(res);
});

// @desc    Manually mark attendance
// @route   POST /api/attendance/mark-manual
// @access  Private/Admin
const markManual = asyncHandler(async (req, res) => {
  const { studentId, sessionId, status } = req.body;

  if (!studentId || !sessionId) {
    return new ApiResponse(400, null, 'Student ID and Session ID are required').send(res);
  }

  const record = await attendanceService.markManual(studentId, sessionId, status);
  ApiResponse.ok(record, 'Attendance marked manually').send(res);
});

// @desc    Update attendance record
// @route   PUT /api/attendance/:id
// @access  Private/Admin
const updateAttendance = asyncHandler(async (req, res) => {
  const record = await attendanceService.update(req.params.id, req.body);
  ApiResponse.ok(record, 'Attendance updated').send(res);
});

module.exports = {
  recognize,
  getSessionAttendance,
  getStudentAttendance,
  markManual,
  updateAttendance,
};
