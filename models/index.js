const sequelize = require('../config/database');
const User = require('./user');
const Doctor = require('./doctor');
const Patient = require('./patient');
const Diagnosis = require('./diagnosis');

// Associations
// 1. One Doctor -> Many Patients
Doctor.hasMany(Patient, {
  foreignKey: 'doctor_id',
  as: 'patients',
  onDelete: 'SET NULL' // Keep patient if doctor is deleted
});
Patient.belongsTo(Doctor, {
  foreignKey: 'doctor_id',
  as: 'doctor'
});

// 2. One Patient -> Many Diagnoses (Cascading delete)
Patient.hasMany(Diagnosis, {
  foreignKey: 'patient_id',
  as: 'diagnoses',
  onDelete: 'CASCADE'
});
Diagnosis.belongsTo(Patient, {
  foreignKey: 'patient_id',
  as: 'patient'
});

module.exports = {
  sequelize,
  User,
  Doctor,
  Patient,
  Diagnosis
};
