const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const { requireAuth, restrictTo } = require('../middleware/authMiddleware');

// System settings & backup operations (Admin only)
router.get('/', requireAuth, restrictTo('admin'), settingsController.getSettings);
router.post('/', requireAuth, restrictTo('admin'), settingsController.postSettings);

// Clinical report exports (Admin only for patient data security)
router.get('/export/csv', requireAuth, restrictTo('admin'), settingsController.exportPatientsCSV);
router.get('/export/json', requireAuth, restrictTo('admin'), settingsController.exportPatientsJSON);

module.exports = router;
