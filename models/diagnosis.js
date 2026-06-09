const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Diagnosis = sequelize.define('Diagnosis', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  diagnosisId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: {
      msg: 'Diagnosis ID must be unique'
    },
    validate: {
      notEmpty: { msg: 'Diagnosis ID is required' }
    }
  },
  icd_code: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'ICDCode',
    validate: {
      notEmpty: { msg: 'ICD Code is required' },
      regexMatch(value) {
        if (!/^[A-Z][0-9][0-9A-Z](\.[0-9A-Z]{1,4})?$/.test(value)) {
          throw new Error('ICD Code must follow valid ICD-10 formatting (e.g., E11.9 or I10)');
        }
      }
    }
  },
  diseaseName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Disease name is required' }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Diagnosis description is required' }
    }
  },
  severity: {
    type: DataTypes.ENUM('Low', 'Medium', 'High'),
    allowNull: false,
    defaultValue: 'Low',
    field: 'severityLevel',
    validate: {
      isIn: {
        args: [['Low', 'Medium', 'High']],
        msg: 'Severity must be Low, Medium, or High'
      }
    }
  },
  diagnosisDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'patientId'
  }
}, {
  timestamps: true
});

module.exports = Diagnosis;
