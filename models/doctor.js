const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const parseContactInfo = (value) => {
  const parsed = {
    phone: '',
    email: ''
  };

  if (!value) return parsed;
  const lines = value.split('\n');
  parsed.phone = (lines.find((l) => l.startsWith('Phone: ')) || '').replace('Phone: ', '').trim();
  parsed.email = (lines.find((l) => l.startsWith('Email: ')) || '').replace('Email: ', '').trim();
  return parsed;
};

const Doctor = sequelize.define('Doctor', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  doctorId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: {
      msg: 'Doctor ID must be unique'
    },
    validate: {
      notEmpty: { msg: 'Doctor ID is required' }
    }
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'fullName',
    validate: {
      notEmpty: { msg: 'Doctor name is required' }
    }
  },
  specialty: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'specialization',
    validate: {
      notEmpty: { msg: 'Specialty is required' }
    }
  },
  department: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Department is required' }
    }
  },
  contact_info: {
    type: DataTypes.VIRTUAL,
    get() {
      const phone = this.getDataValue('phone') || '';
      const email = this.getDataValue('email') || '';
      return [`Phone: ${phone}`, `Email: ${email}`].filter(Boolean).join('\n');
    },
    set(value) {
      const parsed = parseContactInfo(value);
      this.setDataValue('phone', parsed.phone);
      this.setDataValue('email', parsed.email);
    }
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: { msg: 'Please provide a valid email address' }
    }
  },
  availability: {
    type: DataTypes.ENUM('Available', 'On Call', 'Away'),
    allowNull: false,
    defaultValue: 'Available',
    validate: {
      isIn: {
        args: [['Available', 'On Call', 'Away']],
        msg: 'Availability must be: Available, On Call, or Away'
      }
    }
  }
}, {
  timestamps: true
});

module.exports = Doctor;
