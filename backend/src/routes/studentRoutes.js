/**
 * Student Routes
 */
const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const protect = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const validate = require('../middleware/validate');
const { uploadMemory } = require('../middleware/upload');
const studentValidator = require('../validators/studentValidator');

// Protect all routes
router.use(protect);

// Department route (placed before /:id to prevent matching as id)
router.get('/departments', studentController.getDepartments);

// Student CRUD
router.route('/')
  .get(validate(studentValidator.listStudents), studentController.getStudents)
  .post(roleCheck('admin'), validate(studentValidator.createStudent), studentController.createStudent);

router.route('/:id')
  .get(studentController.getStudent)
  .put(roleCheck('admin'), validate(studentValidator.updateStudent), studentController.updateStudent)
  .delete(roleCheck('admin'), studentController.deleteStudent);

// Face Image Operations
router.post(
  '/:id/face',
  roleCheck('admin'),
  uploadMemory.array('images', 5),
  studentController.uploadFaceImages
);

router.post(
  '/:id/register-face',
  roleCheck('admin'),
  studentController.registerFace
);

router.delete(
  '/:id/face/:imageId',
  roleCheck('admin'),
  studentController.removeFaceImage
);

module.exports = router;
