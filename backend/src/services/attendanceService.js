/**
 * Attendance Service
 * Business logic for attendance marking and queries
 */
const Attendance = require('../models/Attendance');
const Session = require('../models/Session');
const Student = require('../models/Student');
const RecognitionLog = require('../models/RecognitionLog');
const ApiError = require('../utils/ApiError');
const aiService = require('./aiService');
const studentService = require('./studentService');

class AttendanceService {
  /**
   * Process a video frame for face recognition and mark attendance
   * @param {string} imageBase64 - Base64 encoded frame
   * @param {string} sessionId - Active session ID
   */
  async recognizeAndMark(imageBase64, sessionId) {
    const startTime = Date.now();

    // Verify session exists and is active
    const session = await Session.findById(sessionId);
    if (!session) {
      throw ApiError.notFound('Session not found');
    }
    if (session.status !== 'active') {
      throw ApiError.badRequest('Session is not active');
    }

    // Get all students with embeddings for the session's class
    const students = await studentService.getAllWithEmbeddings(
      session.department,
      session.semester
    );

    if (students.length === 0) {
      return {
        recognized: [],
        unknown: 0,
        message: 'No registered students found for this class',
      };
    }

    // Prepare known faces for AI service
    const knownFaces = students.map((s) => ({
      id: s._id.toString(),
      studentId: s.studentId,
      name: s.name,
      embeddings: s.faceEmbeddings,
    }));

    // Send to AI service for recognition
    const result = await aiService.recognizeFaces(imageBase64, knownFaces);
    const processingTime = Date.now() - startTime;

    const recognized = [];
    let unknownCount = 0;

    // Process each detected face
    for (const face of result.faces || []) {
      const log = {
        session: sessionId,
        faceLocation: face.location,
        processingTimeMs: processingTime,
      };

      if (face.matched && face.student_id) {
        // Face was recognized
        try {
          // Check if already marked for this session (anti-duplicate)
          const existing = await Attendance.findOne({
            student: face.student_id,
            session: sessionId,
          });

          if (!existing) {
            // Mark attendance
            await Attendance.create({
              student: face.student_id,
              session: sessionId,
              status: 'present',
              markedBy: 'ai',
              confidenceScore: face.confidence,
              markedAt: new Date(),
            });

            // Update session count
            await Session.findByIdAndUpdate(sessionId, {
              $inc: { totalPresent: 1 },
            });

            recognized.push({
              studentId: face.student_id_display,
              name: face.name,
              confidence: face.confidence,
              isNew: true,
              location: face.location,
            });
          } else {
            recognized.push({
              studentId: face.student_id_display,
              name: face.name,
              confidence: face.confidence,
              isNew: false, // Already marked
              location: face.location,
            });
          }

          log.student = face.student_id;
          log.recognized = true;
          log.confidenceScore = face.confidence;
        } catch (err) {
          // Handle duplicate key error silently
          if (err.code !== 11000) throw err;
        }
      } else {
        // Unknown face
        unknownCount++;
        log.recognized = false;
      }

      // Save recognition log
      await RecognitionLog.create(log);
    }

    return {
      recognized,
      unknown: unknownCount,
      totalFaces: (result.faces || []).length,
      processingTimeMs: processingTime,
    };
  }

  /**
   * Get attendance for a session
   */
  async getBySession(sessionId, page = 1, limit = 50) {
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      Attendance.find({ session: sessionId })
        .populate('student', 'studentId name department semester section')
        .sort({ markedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Attendance.countDocuments({ session: sessionId }),
    ]);

    return {
      records,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get attendance history for a student
   */
  async getByStudent(studentId, query = {}) {
    const { startDate, endDate, page = 1, limit = 20 } = query;

    const filter = { student: studentId };

    // Date range filter on session
    if (startDate || endDate) {
      const sessionFilter = {};
      if (startDate) sessionFilter.$gte = new Date(startDate);
      if (endDate) sessionFilter.$lte = new Date(endDate);

      const sessions = await Session.find({ date: sessionFilter }).select('_id');
      filter.session = { $in: sessions.map((s) => s._id) };
    }

    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      Attendance.find(filter)
        .populate({
          path: 'session',
          select: 'title department subject date startTime',
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Attendance.countDocuments(filter),
    ]);

    return {
      records,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  /**
   * Manually mark attendance
   */
  async markManual(studentId, sessionId, status = 'present') {
    // Verify student and session exist
    const [student, session] = await Promise.all([
      Student.findById(studentId),
      Session.findById(sessionId),
    ]);

    if (!student) throw ApiError.notFound('Student not found');
    if (!session) throw ApiError.notFound('Session not found');

    // Check for duplicate
    const existing = await Attendance.findOne({
      student: studentId,
      session: sessionId,
    });

    if (existing) {
      // Update existing record
      existing.status = status;
      existing.markedBy = 'manual';
      existing.markedAt = new Date();
      await existing.save();
      return existing;
    }

    // Create new record
    const record = await Attendance.create({
      student: studentId,
      session: sessionId,
      status,
      markedBy: 'manual',
      confidenceScore: 1.0,
    });

    // Update session count
    const incField = status === 'present' ? 'totalPresent' : status === 'late' ? 'totalLate' : 'totalAbsent';
    await Session.findByIdAndUpdate(sessionId, { $inc: { [incField]: 1 } });

    return record;
  }

  /**
   * Update attendance record
   */
  async update(id, updateData) {
    const record = await Attendance.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('student', 'studentId name');

    if (!record) {
      throw ApiError.notFound('Attendance record not found');
    }

    return record;
  }
}

module.exports = new AttendanceService();
