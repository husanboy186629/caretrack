const sequelize = require('../config/database');
const User = require('./user');
const Doctor = require('./doctor');
const Patient = require('./patient');
const Diagnosis = require('./diagnosis');

// Associations
// 1. One Doctor -> Many Patients
Doctor.hasMany(Patient, {
  foreignKey: 'assignedDoctorId',
  as: 'patients',
  onDelete: 'SET NULL' // Keep patient if doctor is deleted
});
Patient.belongsTo(Doctor, {
  foreignKey: 'assignedDoctorId',
  as: 'doctor'
});

// 2. One Patient -> Many Diagnoses (Cascading delete)
Patient.hasMany(Diagnosis, {
  foreignKey: 'patientId',
  as: 'diagnoses',
  onDelete: 'CASCADE'
});
Diagnosis.belongsTo(Patient, {
  foreignKey: 'patientId',
  as: 'patient'
});

module.exports = {
  sequelize,
  User,
  Doctor,
  Patient,
  Diagnosis
};
