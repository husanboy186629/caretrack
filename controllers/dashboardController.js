const { Doctor, Patient, Diagnosis } = require('../models');

// GET Dashboard
exports.getDashboard = async (req, res) => {
  try {
    // 1. Gather stat counts
    const totalDoctors = await Doctor.count();
    const totalPatients = await Patient.count();
    const totalDiagnoses = await Diagnosis.count();

    // Calculate unique active departments
    const doctors = await Doctor.findAll({ attributes: ['department'] });
    const departments = [...new Set(doctors.map(d => d.department))];
    const totalDepartments = departments.length;

    // 2. Fetch recent patients (last 5 registrations)
    const recentPatients = await Patient.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
      include: [{ model: Doctor, as: 'doctor' }]
    });

    // 3. Fetch recent clinical activities (last 5 diagnoses)
    const recentDiagnoses = await Diagnosis.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
      include: [{ model: Patient, as: 'patient' }]
    });

    // Capture flash alerts
    const alert = req.session.alert || null;
    req.session.alert = null;

    res.render('dashboard', {
      title: 'MediCore Solutions - Dashboard',
      user: req.session.user,
      stats: {
        doctors: totalDoctors,
        patients: totalPatients,
        diagnoses: totalDiagnoses,
        departments: totalDepartments
      },
      recentPatients,
      recentDiagnoses,
      alert
    });
  } catch (error) {
    console.error('Dashboard compilation error:', error);
    res.status(500).render('error', {
      title: 'Error - CareTrack Clinic',
      message: 'Failed to compile dashboard analytics.'
    });
  }
};
