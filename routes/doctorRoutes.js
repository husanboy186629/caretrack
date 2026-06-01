const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { requireAuth, restrictTo } = require('../middleware/authMiddleware');

// View lists & profiles (All authenticated roles)
router.get('/', requireAuth, doctorController.getDoctors);
router.get('/:id(\\d+)', requireAuth, doctorController.getDoctorProfile);

// Write operations (Strictly Administrator)
router.get('/new', requireAuth, restrictTo('admin'), doctorController.getCreateDoctor);
router.post('/new', requireAuth, restrictTo('admin'), doctorController.postCreateDoctor);

router.get('/:id/edit', requireAuth, restrictTo('admin'), doctorController.getEditDoctor);
router.post('/:id/edit', requireAuth, restrictTo('admin'), doctorController.postEditDoctor);

router.delete('/:id', requireAuth, restrictTo('admin'), doctorController.deleteDoctor);

module.exports = router;
