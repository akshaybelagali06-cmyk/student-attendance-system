/**
 * Report Controller
 * Handles report generation and export
 */
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const reportService = require('../services/reportService');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await reportService.getDashboardStats();
  ApiResponse.ok(stats, 'Dashboard stats retrieved').send(res);
});

// @desc    Get chart data
// @route   GET /api/dashboard/charts
// @access  Private
const getChartData = asyncHandler(async (req, res) => {
  const days = parseInt(req.query.days) || 7;
  const data = await reportService.getChartData(days);
  ApiResponse.ok(data, 'Chart data retrieved').send(res);
});

// @desc    Get daily report
// @route   GET /api/reports/daily
// @access  Private
const getDailyReport = asyncHandler(async (req, res) => {
  const date = req.query.date || new Date().toISOString().split('T')[0];
  const report = await reportService.getDailyReport(date);
  ApiResponse.ok(report, 'Daily report retrieved').send(res);
});

// @desc    Get monthly report
// @route   GET /api/reports/monthly
// @access  Private
const getMonthlyReport = asyncHandler(async (req, res) => {
  const now = new Date();
  const year = parseInt(req.query.year) || now.getFullYear();
  const month = parseInt(req.query.month) || now.getMonth() + 1;

  const report = await reportService.getMonthlyReport(year, month);
  ApiResponse.ok(report, 'Monthly report retrieved').send(res);
});

// @desc    Get student report
// @route   GET /api/reports/student/:id
// @access  Private
const getStudentReport = asyncHandler(async (req, res) => {
  const report = await reportService.getStudentReport(req.params.id);
  if (!report) {
    return new ApiResponse(404, null, 'Student not found').send(res);
  }
  ApiResponse.ok(report, 'Student report retrieved').send(res);
});

// @desc    Get department report
// @route   GET /api/reports/department
// @access  Private
const getDepartmentReport = asyncHandler(async (req, res) => {
  const report = await reportService.getDepartmentReport();
  ApiResponse.ok(report, 'Department report retrieved').send(res);
});

// @desc    Export attendance as CSV
// @route   GET /api/reports/export/csv
// @access  Private
const exportCSV = asyncHandler(async (req, res) => {
  const date = req.query.date || new Date().toISOString().split('T')[0];
  const report = await reportService.getDailyReport(date);

  // Build CSV
  let csv = 'Student ID,Name,Department,Semester,Section,Status,Time,Method\n';

  for (const session of report) {
    for (const record of session.attendance) {
      csv += `${record.student?.studentId || 'N/A'},`;
      csv += `${record.student?.name || 'N/A'},`;
      csv += `${record.student?.department || 'N/A'},`;
      csv += `${record.student?.semester || 'N/A'},`;
      csv += `${record.student?.section || 'N/A'},`;
      csv += `${record.status},`;
      csv += `${new Date(record.markedAt).toLocaleTimeString()},`;
      csv += `${record.markedBy}\n`;
    }
  }

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=attendance-${date}.csv`);
  res.send(csv);
});

module.exports = {
  getDashboardStats,
  getChartData,
  getDailyReport,
  getMonthlyReport,
  getStudentReport,
  getDepartmentReport,
  exportCSV,
};
