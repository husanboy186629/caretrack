const { Patient, Doctor, Diagnosis } = require('../models');

// GET Settings Panel
exports.getSettings = (req, res) => {
  const alert = req.session.alert || null;
  req.session.alert = null;

  // Mocked configuration parameters
  const systemSettings = req.session.systemSettings || {
    clinicName: 'MediCore Solutions - CareTrack Clinic',
    clinicAddress: '123 Healthway Boulevard, Suite 500',
    contactEmail: 'info@medicore.com',
    backupSchedule: 'Weekly',
    systemMaintenance: 'Enabled'
  };

  res.render('settings', {
    title: 'System Settings - CareTrack Clinic',
    user: req.session.user,
    settings: systemSettings,
    alert
  });
};

// POST Save Settings
exports.postSettings = (req, res) => {
  const { clinicName, clinicAddress, contactEmail, backupSchedule, systemMaintenance } = req.body;

  req.session.systemSettings = {
    clinicName,
    clinicAddress,
    contactEmail,
    backupSchedule,
    systemMaintenance: systemMaintenance ? 'Enabled' : 'Disabled'
  };

  req.session.alert = { type: 'success', message: 'System settings updated successfully.' };
  res.redirect('/settings');
};

// GET Export Patients to JSON
exports.exportPatientsJSON = async (req, res) => {
  try {
    const patients = await Patient.findAll({
      include: [
        { model: Doctor, as: 'doctor' },
        { model: Diagnosis, as: 'diagnoses' }
      ]
    });

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=caretrack_patients_export.json');
    res.send(JSON.stringify(patients, null, 2));
  } catch (error) {
    console.error('JSON export error:', error);
    res.status(500).send('Error generating JSON export.');
  }
};

// GET Export Patients to CSV
exports.exportPatientsCSV = async (req, res) => {
  try {
    const patients = await Patient.findAll({
      include: [{ model: Doctor, as: 'doctor' }]
    });

    let csvContent = 'Patient ID,Full Name,Age,Gender,Phone,Address,Emergency Contact,Assigned Doctor,Registration Date\n';

    patients.forEach(patient => {
      const docName = patient.doctor ? patient.doctor.fullName : 'None';
      // Escape commas and double quotes for clean CSV
      const escapedAddress = `"${patient.address.replace(/"/g, '""')}"`;
      const escapedContact = `"${patient.emergencyContact.replace(/"/g, '""')}"`;
      
      csvContent += `${patient.patientId},"${patient.fullName}",${patient.age},${patient.gender},"${patient.phone}",${escapedAddress},${escapedContact},"${docName}",${patient.registrationDate}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=caretrack_patients_export.csv');
    res.send(csvContent);
  } catch (error) {
    console.error('CSV export error:', error);
    res.status(500).send('Error generating CSV export.');
  }
};
