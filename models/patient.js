const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const parseContactInfo = (value) => {
  const parsed = {
    phone: '',
    address: '',
    emergencyContact: ''
  };

  if (!value) return parsed;
  const lines = value.split('\n');
  parsed.phone = (lines.find((l) => l.startsWith('Phone: ')) || '').replace('Phone: ', '').trim();
  parsed.address = (lines.find((l) => l.startsWith('Address: ')) || '').replace('Address: ', '').trim();
  parsed.emergencyContact = (lines.find((l) => l.startsWith('Emergency Contact: ')) || '').replace('Emergency Contact: ', '').trim();
  return parsed;
};

const Patient = sequelize.define('Patient', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  patientId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: {
      msg: 'Patient ID must be unique'
    },
    validate: {
      notEmpty: { msg: 'Patient ID is required' }
    }
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'fullName',
    validate: {
      notEmpty: { msg: 'Patient full name is required' }
    }
  },
  dob: {
    type: DataTypes.VIRTUAL,
    get() {
      const age = this.getDataValue('age');
      const registrationDate = this.getDataValue('registrationDate');
      if (!age) return null;
      const baseDate = registrationDate ? new Date(registrationDate) : new Date();
      baseDate.setFullYear(baseDate.getFullYear() - age);
      return baseDate.toISOString().split('T')[0];
    },
    set(value) {
      if (!value) return;
      const birthDate = new Date(value);
      const today = this.getDataValue('registrationDate') ? new Date(this.getDataValue('registrationDate')) : new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      this.setDataValue('age', age);
    }
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: {
        args: [0],
        msg: 'Age must be a positive integer'
      }
    }
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  emergencyContact: {
    type: DataTypes.STRING,
    allowNull: false
  },
  gender: {
    type: DataTypes.ENUM('Male', 'Female', 'Other'),
    allowNull: false,
    validate: {
      isIn: {
        args: [['Male', 'Female', 'Other']],
        msg: 'Gender must be Male, Female, or Other'
      }
    }
  },
  contact_info: {
    type: DataTypes.VIRTUAL,
    get() {
      const phone = this.getDataValue('phone') || '';
      const address = this.getDataValue('address') || '';
      const emergencyContact = this.getDataValue('emergencyContact') || '';
      return [`Phone: ${phone}`, `Address: ${address}`, `Emergency Contact: ${emergencyContact}`]
        .filter(Boolean)
        .join('\n');
    },
    set(value) {
      const parsed = parseContactInfo(value);
      this.setDataValue('phone', parsed.phone);
      this.setDataValue('address', parsed.address);
      this.setDataValue('emergencyContact', parsed.emergencyContact);
    }
  },
  registrationDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'assignedDoctorId'
  }
}, {
  timestamps: true
});

module.exports = Patient;
