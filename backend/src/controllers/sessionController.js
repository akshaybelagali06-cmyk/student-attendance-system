/**
 * Session Controller
 * Handles attendance session management
 */
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const Session = require('../models/Session');
const ApiError = require('../utils/ApiError');

// @desc    Create new attendance session
// @route   POST /api/sessions
// @access  Private/Admin
const createSession = asyncHandler(async (req, res) => {
  // Check for existing active session for same class
  const existingActive = await Session.findOne({
    department: req.body.department,
    semester: req.body.semester,
    section: req.body.section || 'A',
    status: 'active',
  });

  if (existingActive) {
    throw ApiError.conflict(
      'An active session already exists for this class. End it before starting a new one.'
    );
  }

  const session = await Session.create({
    ...req.body,
    createdBy: req.user._id,
    startTime: new Date(),
  });

  new ApiResponse(201, session, 'Session created').send(res);
});

// @desc    Get all sessions
// @route   GET /api/sessions
// @access  Private
const getSessions = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    status,
    department,
    semester,
    startDate,
    endDate,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (department) filter.department = department;
  if (semester) filter.semester = parseInt(semester);

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [sessions, total] = await Promise.all([
    Session.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'name email')
      .lean(),
    Session.countDocuments(filter),
  ]);

  ApiResponse.ok(
    {
      sessions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    },
    'Sessions retrieved'
  ).send(res);
});

// @desc    Get session by ID
// @route   GET /api/sessions/:id
// @access  Private
const getSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id)
    .populate('createdBy', 'name email');

  if (!session) {
    throw ApiError.notFound('Session not found');
  }

  ApiResponse.ok(session, 'Session retrieved').send(res);
});

// @desc    End active session
// @route   PUT /api/sessions/:id/end
// @access  Private/Admin
const endSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);

  if (!session) {
    throw ApiError.notFound('Session not found');
  }

  if (session.status !== 'active') {
    throw ApiError.badRequest('Session is not active');
  }

  session.status = 'completed';
  session.endTime = new Date();
  await session.save();

  ApiResponse.ok(session, 'Session ended').send(res);
});

// @desc    Cancel session
// @route   DELETE /api/sessions/:id
// @access  Private/Admin
const cancelSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);

  if (!session) {
    throw ApiError.notFound('Session not found');
  }

  session.status = 'cancelled';
  session.endTime = new Date();
  await session.save();

  ApiResponse.ok(session, 'Session cancelled').send(res);
});

module.exports = { createSession, getSessions, getSession, endSession, cancelSession };
