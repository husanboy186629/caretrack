const express = require('express');
const path = require('path');
const session = require('express-session');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const { sequelize, User } = require('./models');
const seedDatabase = require('./utils/seed');

// Import MVC Routers
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const patientRoutes = require('./routes/patientRoutes');
const diagnosisRoutes = require('./routes/diagnosisRoutes');
const settingsRoutes = require('./routes/settingsRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. View Engine Setup (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 2. Middleware Utilities
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// 3. Cookie Session Configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'caretrack_mrms_default_fallback_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 4, // 4 hours session active
    secure: false, // Set to true if running behind HTTPS (production)
    httpOnly: true
  }
}));

// Global Middleware to make user session accessible to all EJS templates
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// 4. Map HTTP Request Routes
app.get('/', (req, res) => res.redirect('/dashboard'));
app.use('/auth', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/doctors', doctorRoutes);
app.use('/patients', patientRoutes);
app.use('/diagnoses', diagnosisRoutes);
app.use('/settings', settingsRoutes);

// 5. 404 Not Found Boundary Handler
app.use((req, res, next) => {
  res.status(404).render('error', {
    title: '404 - Resource Not Found',
    message: 'The requested clinic panel or medical chart profile does not exist.'
  });
});

// 6. Global Server Exception Boundary Handler
app.use((err, req, res, next) => {
  console.error('Unhandled System Exception:', err);
  res.status(err.status || 500).render('error', {
    title: '500 - Server Exception',
    message: process.env.NODE_ENV === 'development' ? err.stack : 'An internal clinical registry exception has occurred.'
  });
});

// 7. Database Synchronization & Server Booting
const startServer = async () => {
  try {
    console.log('🔄 Checking clinical database connectivity...');
    await sequelize.authenticate();
    console.log('✅ Connection established with SQLite Relational Database.');

    // Sync database schemas
    await sequelize.sync();
    console.log('✅ Sequelize models mapped successfully.');

    // Self-seeding: Prime records automatically on first startup
    const userCount = await User.count();
    if (userCount === 0) {
      console.log('🌱 Database is empty. Self-seeding clinical profiles...');
      await seedDatabase();
    }

    app.listen(PORT, () => {
      console.log(`\n======================================================`);
      console.log(`🚀 CareTrack Clinic MRMS is running on Port: ${PORT}`);
      console.log(`🌐 Accessible locally: http://localhost:${PORT}`);
      console.log(`👨‍⚕️ Default Credentials:`);
      console.log(`   - Administrator: admin@medicore.com / password123`);
      console.log(`   - Clinician:     doctor.smith@medicore.com / password123`);
      console.log(`   - Receptionist:  frontdesk@medicore.com / password123`);
      console.log(`======================================================\n`);
    });
  } catch (error) {
    console.error('❌ Failed to launch CareTrack Clinic server:', error);
    process.exit(1);
  }
};

startServer();