const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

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
  fullName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Doctor name is required' }
    }
  },
  specialization: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Specialization is required' }
    }
  },
  department: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Department is required' }
    }
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Phone number is required' }
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: { msg: 'Please enter a valid email address' },
      notEmpty: { msg: 'Email address is required' }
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
