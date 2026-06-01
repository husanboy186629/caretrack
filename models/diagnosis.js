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
  ICDCode: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'ICD Code is required' },
      regexMatch(value) {
        // Standard ICD-10 pattern check (e.g., A00.0, E11.9, Z00.0)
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
  severityLevel: {
    type: DataTypes.ENUM('Low', 'Moderate', 'High', 'Critical'),
    allowNull: false,
    defaultValue: 'Low',
    validate: {
      isIn: {
        args: [['Low', 'Moderate', 'High', 'Critical']],
        msg: 'Severity Level must be Low, Moderate, High, or Critical'
      }
    }
  },
  diagnosisDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true
});

module.exports = Diagnosis;
