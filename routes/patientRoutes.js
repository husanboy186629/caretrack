const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { requireAuth, restrictTo } = require('../middleware/authMiddleware');

// View patient lists & patient profile chart (All roles)
router.get('/', requireAuth, patientController.getPatients);
router.get('/:id(\\d+)', requireAuth, patientController.getPatientProfile);

// Register New Patients (Admin, Clinician, Receptionist)
router.get('/new', requireAuth, restrictTo('admin', 'clinician', 'receptionist'), patientController.getCreatePatient);
router.post('/new', requireAuth, restrictTo('admin', 'clinician', 'receptionist'), patientController.postCreatePatient);

// Edit Patient details (Strictly Admin and Clinician)
router.get('/:id/edit', requireAuth, restrictTo('admin', 'clinician'), patientController.getEditPatient);
router.post('/:id/edit', requireAuth, restrictTo('admin', 'clinician'), patientController.postEditPatient);

// Delete Patient records (Strictly Administrator)
router.delete('/:id', requireAuth, restrictTo('admin'), patientController.deletePatient);

module.exports = router;
