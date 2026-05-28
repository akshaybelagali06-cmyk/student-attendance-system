/**
 * Student Controller
 * Handles HTTP requests for student management
 */
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const studentService = require('../services/studentService');
const uploadService = require('../services/uploadService');
const aiService = require('../services/aiService');
const fs = require('fs');

// @desc    Get all students
// @route   GET /api/students
// @access  Private
const getStudents = asyncHandler(async (req, res) => {
  const result = await studentService.getAll(req.query);
  ApiResponse.ok(result, 'Students retrieved').send(res);
});

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Private
const getStudent = asyncHandler(async (req, res) => {
  const student = await studentService.getById(req.params.id);
  ApiResponse.ok(student, 'Student retrieved').send(res);
});

// @desc    Create new student
// @route   POST /api/students
// @access  Private/Admin
const createStudent = asyncHandler(async (req, res) => {
  const student = await studentService.create(req.body, req.user._id);
  new ApiResponse(201, student, 'Student created successfully').send(res);
});

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private/Admin
const updateStudent = asyncHandler(async (req, res) => {
  const student = await studentService.update(req.params.id, req.body);
  ApiResponse.ok(student, 'Student updated').send(res);
});

// @desc    Delete student (soft delete)
// @route   DELETE /api/students/:id
// @access  Private/Admin
const deleteStudent = asyncHandler(async (req, res) => {
  await studentService.delete(req.params.id);
  ApiResponse.ok(null, 'Student deactivated').send(res);
});

// @desc    Upload face images for a student
// @route   POST /api/students/:id/face
// @access  Private/Admin
const uploadFaceImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return new ApiResponse(400, null, 'Please upload at least one image').send(res);
  }

  // Upload files
  const imageUrls = await uploadService.uploadFaceImages(req.files);

  // Add images to student
  const student = await studentService.addFaceImages(req.params.id, imageUrls);

  ApiResponse.ok(student, `${req.files.length} face image(s) uploaded`).send(res);
});

// @desc    Register face (generate embeddings)
// @route   POST /api/students/:id/register-face
// @access  Private/Admin
const registerFace = asyncHandler(async (req, res) => {
  const student = await studentService.getById(req.params.id);

  if (student.faceImages.length === 0) {
    return new ApiResponse(400, null, 'No face images uploaded. Upload images first.').send(res);
  }

  // Convert face images to base64 for AI service
  const images = [];
  for (const img of student.faceImages) {
    let imageData;
    if (img.url.startsWith('/uploads')) {
      // Local file - read and convert to base64
      const filePath = require('path').join(__dirname, '../..', img.url);
      if (fs.existsSync(filePath)) {
        const buffer = fs.readFileSync(filePath);
        imageData = buffer.toString('base64');
      }
    } else {
      // Remote URL - send the URL to AI service
      imageData = img.url;
    }
    if (imageData) images.push(imageData);
  }

  if (images.length === 0) {
    return new ApiResponse(400, null, 'Could not process face images').send(res);
  }

  // Generate embeddings via AI service
  const result = await aiService.generateEmbeddings(images);

  // Save embeddings to student
  const updatedStudent = await studentService.updateEmbeddings(
    req.params.id,
    result.embeddings || []
  );

  ApiResponse.ok(
    {
      student: updatedStudent,
      embeddingsCount: (result.embeddings || []).length,
    },
    'Face registered successfully'
  ).send(res);
});

// @desc    Remove face image
// @route   DELETE /api/students/:id/face/:imageId
// @access  Private/Admin
const removeFaceImage = asyncHandler(async (req, res) => {
  const student = await studentService.removeFaceImage(req.params.id, req.params.imageId);
  ApiResponse.ok(student, 'Face image removed').send(res);
});

// @desc    Get all departments
// @route   GET /api/students/departments
// @access  Private
const getDepartments = asyncHandler(async (req, res) => {
  const departments = await studentService.getDepartments();
  ApiResponse.ok(departments, 'Departments retrieved').send(res);
});

module.exports = {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  uploadFaceImages,
  registerFace,
  removeFaceImage,
  getDepartments,
};
