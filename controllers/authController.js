const { User } = require('../models');

// GET Login Page
exports.getLogin = (req, res) => {
  res.render('login', {
    title: 'Login - CareTrack Clinic',
    alert: req.session.alert || null
  });
  req.session.alert = null; // Clear flash message
};

// POST Login
exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.render('login', {
        title: 'Login - CareTrack Clinic',
        alert: { type: 'danger', message: 'Please enter both email and password.' }
      });
    }

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user || !(await user.comparePassword(password))) {
      return res.render('login', {
        title: 'Login - CareTrack Clinic',
        alert: { type: 'danger', message: 'Invalid email or password.' }
      });
    }

    // Store in session
    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };

    req.session.alert = { type: 'success', message: `Welcome back, ${user.username}!` };
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Login error:', error);
    res.render('login', {
      title: 'Login - CareTrack Clinic',
      alert: { type: 'danger', message: 'An internal server error occurred.' }
    });
  }
};

// GET Register Page
exports.getRegister = (req, res) => {
  res.render('register', {
    title: 'Register - CareTrack Clinic',
    alert: req.session.alert || null
  });
  req.session.alert = null;
};

// POST Register
exports.postRegister = async (req, res) => {
  try {
    const { username, email, password, confirmPassword, role } = req.body;

    if (!username || !email || !password || !confirmPassword || !role) {
      return res.render('register', {
        title: 'Register - CareTrack Clinic',
        alert: { type: 'danger', message: 'All fields are required.' }
      });
    }

    if (password !== confirmPassword) {
      return res.render('register', {
        title: 'Register - CareTrack Clinic',
        alert: { type: 'danger', message: 'Passwords do not match.' }
      });
    }

    // Create user
    await User.create({
      username,
      email,
      password,
      role
    });

    req.session.alert = { type: 'success', message: 'Registration successful! Please log in.' };
    res.redirect('/auth/login');
  } catch (error) {
    console.error('Registration error:', error);
    
    // Catch Sequelize validation errors
    let errorMessage = 'An error occurred during registration.';
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      errorMessage = error.errors.map(err => err.message).join(', ');
    }

    res.render('register', {
      title: 'Register - CareTrack Clinic',
      alert: { type: 'danger', message: errorMessage }
    });
  }
};

// GET Logout
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/auth/login');
  });
};
