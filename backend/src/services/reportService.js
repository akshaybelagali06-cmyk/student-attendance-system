/**
 * Report Service
 * Business logic for attendance reports and analytics
 */
const Attendance = require('../models/Attendance');
const Session = require('../models/Session');
const Student = require('../models/Student');
const RecognitionLog = require('../models/RecognitionLog');

class ReportService {
  /**
   * Get dashboard statistics
   */
  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalStudents,
      activeStudents,
      registeredFaces,
      totalSessions,
      todaySessions,
      todayPresent,
      todayTotal,
      recentLogs,
    ] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ isActive: true }),
      Student.countDocuments({ isFaceRegistered: true }),
      Session.countDocuments(),
      Session.countDocuments({ date: { $gte: today, $lt: tomorrow } }),
      Attendance.countDocuments({
        createdAt: { $gte: today, $lt: tomorrow },
        status: 'present',
      }),
      Attendance.countDocuments({
        createdAt: { $gte: today, $lt: tomorrow },
      }),
      RecognitionLog.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('student', 'studentId name')
        .populate('session', 'title')
        .lean(),
    ]);

    const todayAttendanceRate = todayTotal > 0 ? ((todayPresent / todayTotal) * 100).toFixed(1) : 0;

    return {
      totalStudents,
      activeStudents,
      registeredFaces,
      totalSessions,
      todaySessions,
      todayPresent,
      todayAttendanceRate: parseFloat(todayAttendanceRate),
      recentActivity: recentLogs,
    };
  }

  /**
   * Get attendance chart data (last 7 days)
   */
  async getChartData(days = 7) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const chartData = [];

    for (let i = 0; i < days; i++) {
      const dayStart = new Date(startDate);
      dayStart.setDate(dayStart.getDate() + i);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const [present, absent, late] = await Promise.all([
        Attendance.countDocuments({
          createdAt: { $gte: dayStart, $lt: dayEnd },
          status: 'present',
        }),
        Attendance.countDocuments({
          createdAt: { $gte: dayStart, $lt: dayEnd },
          status: 'absent',
        }),
        Attendance.countDocuments({
          createdAt: { $gte: dayStart, $lt: dayEnd },
          status: 'late',
        }),
      ]);

      chartData.push({
        date: dayStart.toISOString().split('T')[0],
        present,
        absent,
        late,
        total: present + absent + late,
      });
    }

    return chartData;
  }

  /**
   * Get daily attendance report
   */
  async getDailyReport(date) {
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const sessions = await Session.find({
      date: { $gte: dayStart, $lt: dayEnd },
    })
      .populate('createdBy', 'name')
      .lean();

    const report = [];

    for (const session of sessions) {
      const attendance = await Attendance.find({ session: session._id })
        .populate('student', 'studentId name department semester section')
        .sort({ markedAt: 1 })
        .lean();

      report.push({
        session,
        attendance,
        summary: {
          total: attendance.length,
          present: attendance.filter((a) => a.status === 'present').length,
          absent: attendance.filter((a) => a.status === 'absent').length,
          late: attendance.filter((a) => a.status === 'late').length,
        },
      });
    }

    return report;
  }

  /**
   * Get monthly report summary
   */
  async getMonthlyReport(year, month) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const sessions = await Session.find({
      date: { $gte: startDate, $lte: endDate },
      status: 'completed',
    }).lean();

    const sessionIds = sessions.map((s) => s._id);

    const attendance = await Attendance.aggregate([
      { $match: { session: { $in: sessionIds } } },
      {
        $group: {
          _id: '$student',
          totalPresent: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          totalAbsent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          totalLate: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
          totalClasses: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'studentInfo',
        },
      },
      { $unwind: '$studentInfo' },
      {
        $project: {
          studentId: '$studentInfo.studentId',
          name: '$studentInfo.name',
          department: '$studentInfo.department',
          semester: '$studentInfo.semester',
          totalPresent: 1,
          totalAbsent: 1,
          totalLate: 1,
          totalClasses: 1,
          attendancePercentage: {
            $multiply: [{ $divide: ['$totalPresent', '$totalClasses'] }, 100],
          },
        },
      },
      { $sort: { attendancePercentage: -1 } },
    ]);

    return {
      month: `${year}-${String(month).padStart(2, '0')}`,
      totalSessions: sessions.length,
      students: attendance,
    };
  }

  /**
   * Get student-wise report
   */
  async getStudentReport(studentId) {
    const student = await Student.findById(studentId).lean();
    if (!student) return null;

    const attendance = await Attendance.find({ student: studentId })
      .populate('session', 'title department subject date')
      .sort({ createdAt: -1 })
      .lean();

    const totalClasses = attendance.length;
    const present = attendance.filter((a) => a.status === 'present').length;
    const absent = attendance.filter((a) => a.status === 'absent').length;
    const late = attendance.filter((a) => a.status === 'late').length;

    return {
      student,
      summary: {
        totalClasses,
        present,
        absent,
        late,
        attendancePercentage: totalClasses > 0 ? ((present / totalClasses) * 100).toFixed(1) : 0,
      },
      records: attendance,
    };
  }

  /**
   * Get department-wise summary
   */
  async getDepartmentReport() {
    const departments = await Student.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$department',
          totalStudents: { $sum: 1 },
          registeredFaces: {
            $sum: { $cond: ['$isFaceRegistered', 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return departments;
  }
}

module.exports = new ReportService();
