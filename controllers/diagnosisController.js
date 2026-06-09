const { Diagnosis, Patient } = require('../models');
const { Op } = require('sequelize');

// GET Clinic-wide Diagnosis List
exports.getDiagnoses = async (req, res) => {
  try {
    const { search, severity } = req.query;

    let whereClause = {};

    if (search) {
      whereClause[Op.or] = [
        { diseaseName: { [Op.like]: `%${search}%` } },
        { icd_code: { [Op.like]: `%${search}%` } },
        { diagnosisId: { [Op.like]: `%${search}%` } }
      ];
    }

    if (severity) {
      whereClause.severity = severity;
    }

    const diagnoses = await Diagnosis.findAll({
      where: whereClause,
      include: [{ model: Patient, as: 'patient' }],
      order: [['diagnosisDate', 'DESC']]
    });

    const alert = req.session.alert || null;
    req.session.alert = null;

    res.render('diagnosis-manage', {
      title: 'Diagnosis Directory - CareTrack Clinic',
      user: req.session.user,
      diagnoses,
      filters: { search, severity },
      alert
    });
  } catch (error) {
    console.error('Fetch clinic diagnoses error:', error);
    res.status(500).render('error', {
      title: 'Error - CareTrack Clinic',
      message: 'Failed to retrieve diagnosis records.'
    });
  }
};

// POST Create Diagnosis
exports.postCreateDiagnosis = async (req, res) => {
  try {
    const { patientId, diagnosisId, icd_code, diseaseName, description, severity, diagnosisDate } = req.body;

    if (!patientId || !diagnosisId || !icd_code || !diseaseName || !description) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const patient = await Patient.findByPk(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient record not found.' });
    }

    const diagnosis = await Diagnosis.create({
      diagnosisId,
      icd_code,
      diseaseName,
      description,
      severity,
      diagnosisDate: diagnosisDate || undefined,
      patient_id: patientId
    });

    req.session.alert = { type: 'success', message: `Successfully added diagnosis: ${diseaseName}.` };
    res.json({ success: true, diagnosis });
  } catch (error) {
    console.error('Create diagnosis error:', error);
    let errorMessage = 'Failed to create diagnosis record.';
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      errorMessage = error.errors.map(err => err.message).join(', ');
    }
    res.status(500).json({ success: false, message: errorMessage });
  }
};

// GET Single Diagnosis for AJAX edit
exports.getDiagnosisById = async (req, res) => {
  try {
    const { id } = req.params;
    const diagnosis = await Diagnosis.findByPk(id);
    if (!diagnosis) {
      return res.status(404).json({ success: false, message: 'Diagnosis record not found.' });
    }
    res.json({ success: true, diagnosis });
  } catch (error) {
    console.error('Get diagnosis error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch diagnosis details.' });
  }
};

// POST Edit Diagnosis
exports.postEditDiagnosis = async (req, res) => {
  try {
    const { id } = req.params;
    const { diagnosisId, icd_code, diseaseName, description, severity, diagnosisDate } = req.body;

    const diagnosis = await Diagnosis.findByPk(id);
    if (!diagnosis) {
      return res.status(404).json({ success: false, message: 'Diagnosis record not found.' });
    }

    await diagnosis.update({
      diagnosisId,
      icd_code,
      diseaseName,
      description,
      severity,
      diagnosisDate
    });

    req.session.alert = { type: 'success', message: `Diagnosis for ${diseaseName} updated.` };
    res.json({ success: true, diagnosis });
  } catch (error) {
    console.error('Edit diagnosis error:', error);
    let errorMessage = 'Failed to update diagnosis.';
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      errorMessage = error.errors.map(err => err.message).join(', ');
    }
    res.status(500).json({ success: false, message: errorMessage });
  }
};

// DELETE Diagnosis
exports.deleteDiagnosis = async (req, res) => {
  try {
    const { id } = req.params;
    const diagnosis = await Diagnosis.findByPk(id);

    if (!diagnosis) {
      return res.status(404).json({ success: false, message: 'Diagnosis not found.' });
    }

    const patientId = diagnosis.patient_id;
    await diagnosis.destroy();

    req.session.alert = { type: 'success', message: `Diagnosis: ${diagnosis.diseaseName} successfully deleted.` };
    res.json({ success: true, redirectUrl: `/patients/${patientId}` });
  } catch (error) {
    console.error('Delete diagnosis error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete diagnosis.' });
  }
};
