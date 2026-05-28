/**
 * Session Routes
 */
const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const protect = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const validate = require('../middleware/validate');
const sessionValidator = require('../validators/sessionValidator');

// Protect all routes
router.use(protect);

router.route('/')
  .post(roleCheck('admin'), validate(sessionValidator.createSession), sessionController.createSession)
  .get(validate(sessionValidator.listSessions), sessionController.getSessions);

router.route('/:id')
  .get(sessionController.getSession)
  .delete(roleCheck('admin'), sessionController.cancelSession);

router.put('/:id/end', roleCheck('admin'), sessionController.endSession);

module.exports = router;
