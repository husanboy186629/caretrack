const express = require('express');
const router = express.Router();
const diagnosisController = require('../controllers/diagnosisController');
const { requireAuth, restrictTo } = require('../middleware/authMiddleware');

// Diagnoses are handled dynamically via AJAX modals for a premium SPA feel
// Restrict all write/edit/read operations to Clinicians and Admins. Receptionists are blocked.
router.get('/', requireAuth, restrictTo('admin', 'clinician'), diagnosisController.getDiagnoses);
router.post('/new', requireAuth, restrictTo('admin', 'clinician'), diagnosisController.postCreateDiagnosis);
router.get('/:id', requireAuth, restrictTo('admin', 'clinician'), diagnosisController.getDiagnosisById);
router.post('/:id/edit', requireAuth, restrictTo('admin', 'clinician'), diagnosisController.postEditDiagnosis);
router.delete('/:id', requireAuth, restrictTo('admin', 'clinician'), diagnosisController.deleteDiagnosis);

module.exports = router;
