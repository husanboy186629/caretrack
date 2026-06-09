const { Doctor, Patient } = require('../models');
const { Op } = require('sequelize');

// GET Doctors List
exports.getDoctors = async (req, res) => {
  try {
    const { search, department, specialty } = req.query;

    // Build query conditions
    let whereClause = {};

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { specialty: { [Op.like]: `%${search}%` } },
        { doctorId: { [Op.like]: `%${search}%` } }
      ];
    }

    if (department) {
      whereClause.department = department;
    }

    if (specialty) {
      whereClause.specialty = specialty;
    }

    // Fetch doctors matching query
    const doctors = await Doctor.findAll({
      where: whereClause,
      order: [['name', 'ASC']]
    });

    // Extract all unique departments for filters
    const allDoctorsForDeps = await Doctor.findAll({ attributes: ['department', 'specialty'] });
    const departments = [...new Set(allDoctorsForDeps.map(d => d.department))];
    const specialties = [...new Set(allDoctorsForDeps.map(d => d.specialty))];

    const alert = req.session.alert || null;
    req.session.alert = null;

    res.render('doctor-list', {
      title: 'Doctor Directory - CareTrack Clinic',
      user: req.session.user,
      doctors,
      departments,
      specializations: specialties,
      filters: { search, department, specialization: specialty },
      alert
    });
  } catch (error) {
    console.error('Fetch doctors error:', error);
    res.status(500).render('error', {
      title: 'Error - CareTrack Clinic',
      message: 'Failed to retrieve doctor listings.'
    });
  }
};

// GET Doctor Profile
exports.getDoctorProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const doctor = await Doctor.findByPk(id, {
      include: [{ model: Patient, as: 'patients' }]
    });

    if (!doctor) {
      return res.status(404).render('error', {
        title: 'Doctor Not Found',
        message: 'The requested clinician record does not exist.'
      });
    }

    res.render('doctor-profile', {
      title: `${doctor.name} - Staff Profile`,
      user: req.session.user,
      doctor
    });
  } catch (error) {
    console.error('Fetch doctor profile error:', error);
    res.status(500).render('error', {
      title: 'Error - CareTrack Clinic',
      message: 'Failed to retrieve doctor profile.'
    });
  }
};

// GET Create Doctor Form
exports.getCreateDoctor = (req, res) => {
  res.render('doctor-form', {
    title: 'Register New Clinician - CareTrack Clinic',
    user: req.session.user,
    doctor: {},
    isEdit: false,
    alert: req.session.alert || null
  });
  req.session.alert = null;
};

// POST Create Doctor
exports.postCreateDoctor = async (req, res) => {
  try {
    const { doctorId, name, specialty, department, contact_info, availability } = req.body;

    await Doctor.create({
      doctorId,
      name,
      specialty,
      department,
      contact_info,
      availability
    });

    req.session.alert = { type: 'success', message: `Dr. ${name} has been successfully registered.` };
    res.redirect('/doctors');
  } catch (error) {
    console.error('Create doctor error:', error);
    
    let errorMessage = 'Failed to register the new doctor.';
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      errorMessage = error.errors.map(err => err.message).join(', ');
    }

    res.render('doctor-form', {
      title: 'Register New Clinician - CareTrack Clinic',
      user: req.session.user,
      doctor: req.body,
      isEdit: false,
      alert: { type: 'danger', message: errorMessage }
    });
  }
};

// GET Edit Doctor Form
exports.getEditDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findByPk(id);

    if (!doctor) {
      return res.status(404).render('error', {
        title: 'Doctor Not Found',
        message: 'The requested clinician record does not exist.'
      });
    }

    res.render('doctor-form', {
      title: `Edit Staff: Dr. ${doctor.name}`,
      user: req.session.user,
      doctor,
      isEdit: true,
      alert: req.session.alert || null
    });
    req.session.alert = null;
  } catch (error) {
    console.error('Fetch edit doctor error:', error);
    res.status(500).render('error', {
      title: 'Error - CareTrack Clinic',
      message: 'Failed to retrieve doctor editing panel.'
    });
  }
};

// POST Edit Doctor
exports.postEditDoctor = async (req, res) => {
  let doctorRecord = {};
  try {
    const { id } = req.params;
    const { doctorId, name, specialty, department, contact_info, availability } = req.body;

    const doctor = await Doctor.findByPk(id);
    if (!doctor) {
      return res.status(404).render('error', {
        title: 'Doctor Not Found',
        message: 'The requested clinician record does not exist.'
      });
    }
    doctorRecord = doctor;

    await doctor.update({
      doctorId,
      name,
      specialty,
      department,
      contact_info,
      availability
    });

    req.session.alert = { type: 'success', message: `Dr. ${name}'s profile has been updated.` };
    res.redirect('/doctors');
  } catch (error) {
    console.error('Edit doctor error:', error);

    let errorMessage = 'Failed to update clinician profile.';
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      errorMessage = error.errors.map(err => err.message).join(', ');
    }

    res.render('doctor-form', {
      title: `Edit Staff: Dr. ${doctorRecord.name}`,
      user: req.session.user,
      doctor: { ...req.body, id },
      isEdit: true,
      alert: { type: 'danger', message: errorMessage }
    });
  }
};

// DELETE Doctor
exports.deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findByPk(id);

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    await doctor.destroy();
    req.session.alert = { type: 'success', message: `Clinician ${doctor.name} deleted successfully.` };
    res.json({ success: true, redirectUrl: '/doctors' });
  } catch (error) {
    console.error('Delete doctor error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete doctor.' });
  }
};
