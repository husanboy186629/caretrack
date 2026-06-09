const { Patient, Doctor, Diagnosis } = require('../models');
const { Op } = require('sequelize');

// GET Patients List
exports.getPatients = async (req, res) => {
  try {
    const { search, gender, doctorId } = req.query;

    let whereClause = {};

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { patientId: { [Op.like]: `%${search}%` } },
        { contact_info: { [Op.like]: `%${search}%` } }
      ];
    }

    if (gender) {
      whereClause.gender = gender;
    }

    if (doctorId) {
      whereClause.doctor_id = doctorId;
    }

    const patients = await Patient.findAll({
      where: whereClause,
      include: [{ model: Doctor, as: 'doctor' }],
      order: [['name', 'ASC']]
    });

    const doctors = await Doctor.findAll({ order: [['name', 'ASC']] });

    const alert = req.session.alert || null;
    req.session.alert = null;

    res.render('patient-list', {
      title: 'Patient Directory - CareTrack Clinic',
      user: req.session.user,
      patients,
      doctors,
      filters: { search, gender, doctorId },
      alert
    });
  } catch (error) {
    console.error('Fetch patients error:', error);
    res.status(500).render('error', {
      title: 'Error - CareTrack Clinic',
      message: 'Failed to retrieve patient listings.'
    });
  }
};

// GET Patient Profile (Clinical Chart)
exports.getPatientProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const patient = await Patient.findByPk(id, {
      include: [
        { model: Doctor, as: 'doctor' },
        { model: Diagnosis, as: 'diagnoses' }
      ],
      order: [[{ model: Diagnosis, as: 'diagnoses' }, 'diagnosisDate', 'DESC']]
    });

    if (!patient) {
      return res.status(404).render('error', {
        title: 'Patient Not Found',
        message: 'The requested patient chart does not exist.'
      });
    }

    const alert = req.session.alert || null;
    req.session.alert = null;

    res.render('patient-profile', {
      title: `${patient.name} - Medical Chart`,
      user: req.session.user,
      patient,
      alert
    });
  } catch (error) {
    console.error('Fetch patient profile error:', error);
    res.status(500).render('error', {
      title: 'Error - CareTrack Clinic',
      message: 'Failed to retrieve patient medical record.'
    });
  }
};

// GET Create Patient Form
exports.getCreatePatient = async (req, res) => {
  try {
    const doctors = await Doctor.findAll({ order: [['name', 'ASC']] });
    res.render('patient-form', {
      title: 'Register New Patient - CareTrack Clinic',
      user: req.session.user,
      patient: {},
      doctors,
      isEdit: false,
      alert: req.session.alert || null
    });
    req.session.alert = null;
  } catch (error) {
    console.error('Fetch patient creation form error:', error);
    res.status(500).render('error', {
      title: 'Error - CareTrack Clinic',
      message: 'Failed to load patient registration form.'
    });
  }
};

// POST Create Patient
exports.postCreatePatient = async (req, res) => {
  let doctors = [];
  try {
    doctors = await Doctor.findAll({ order: [['name', 'ASC']] });
    const { patientId, name, dob, gender, phone, address, emergencyContact, doctor_id } = req.body;

    const contact_info = `Phone: ${phone}\nAddress: ${address}\nEmergency Contact: ${emergencyContact}`;

    await Patient.create({
      patientId,
      name,
      dob,
      gender,
      contact_info,
      doctor_id: doctor_id || null
    });

    req.session.alert = { type: 'success', message: `Patient ${name} registered successfully.` };
    if (req.session.user && req.session.user.role === 'receptionist') {
      res.redirect('/dashboard');
    } else {
      res.redirect('/patients');
    }
  } catch (error) {
    console.error('Create patient error:', error);

    let errorMessage = 'Failed to register patient.';
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      errorMessage = error.errors.map(err => err.message).join(', ');
    }

    res.render('patient-form', {
      title: 'Register New Patient - CareTrack Clinic',
      user: req.session.user,
      patient: req.body,
      doctors,
      isEdit: false,
      alert: { type: 'danger', message: errorMessage }
    });
  }
};

// GET Edit Patient Form
exports.getEditPatient = async (req, res) => {
  try {
    const { id } = req.params;
    const patient = await Patient.findByPk(id);
    const doctors = await Doctor.findAll({ order: [['name', 'ASC']] });

    if (!patient) {
      return res.status(404).render('error', {
        title: 'Patient Not Found',
        message: 'The requested patient chart does not exist.'
      });
    }

    res.render('patient-form', {
      title: `Edit Patient Chart: ${patient.name}`,
      user: req.session.user,
      patient,
      doctors,
      isEdit: true,
      alert: req.session.alert || null
    });
    req.session.alert = null;
  } catch (error) {
    console.error('Fetch patient edit form error:', error);
    res.status(500).render('error', {
      title: 'Error - CareTrack Clinic',
      message: 'Failed to retrieve patient editing panel.'
    });
  }
};

// POST Edit Patient
exports.postEditPatient = async (req, res) => {
  let doctors = [];
  let patientRecord = {};
  try {
    const { id } = req.params;
    doctors = await Doctor.findAll({ order: [['name', 'ASC']] });

    const patient = await Patient.findByPk(id);
    if (!patient) {
      return res.status(404).render('error', {
        title: 'Patient Not Found',
        message: 'The requested patient chart does not exist.'
      });
    }
    patientRecord = patient;

    const { patientId, name, dob, gender, phone, address, emergencyContact, doctor_id } = req.body;

    const contact_info = `Phone: ${phone}\nAddress: ${address}\nEmergency Contact: ${emergencyContact}`;

    await patient.update({
      patientId,
      name,
      dob,
      gender,
      contact_info,
      doctor_id: doctor_id || null
    });

    req.session.alert = { type: 'success', message: `Patient chart for ${name} updated.` };
    res.redirect(`/patients/${id}`);
  } catch (error) {
    console.error('Edit patient error:', error);

    let errorMessage = 'Failed to update patient details.';
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      errorMessage = error.errors.map(err => err.message).join(', ');
    }

    res.render('patient-form', {
      title: `Edit Patient Chart: ${patientRecord.name}`,
      user: req.session.user,
      patient: { ...req.body, id },
      doctors,
      isEdit: true,
      alert: { type: 'danger', message: errorMessage }
    });
  }
};

// DELETE Patient
exports.deletePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const patient = await Patient.findByPk(id);

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found.' });
    }

    await patient.destroy();
    req.session.alert = { type: 'success', message: `Patient file for ${patient.name} successfully archived.` };
    res.json({ success: true, redirectUrl: '/patients' });
  } catch (error) {
    console.error('Delete patient error:', error);
    res.status(500).json({ success: false, message: 'Failed to archive patient file.' });
  }
};
