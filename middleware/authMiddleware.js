// Authentication and Authorization Middlewares

// Ensure user is authenticated
const requireAuth = (req, res, next) => {
  if (req.session && req.session.user) {
    // Attach user to local variables so EJS templates can always access it
    res.locals.user = req.session.user;
    return next();
  }
  
  // Set alert message for redirect
  req.session.alert = { type: 'danger', message: 'Session expired. Please log in.' };
  res.redirect('/auth/login');
};

// Redirect authenticated users away from auth pages (login/register)
const redirectIfAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    return res.redirect('/dashboard');
  }
  next();
};

// Enforce Role-Based Access Control (RBAC)
const restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.session || !req.session.user) {
      req.session.alert = { type: 'danger', message: 'You must be logged in to access this page.' };
      return res.redirect('/auth/login');
    }

    if (!allowedRoles.includes(req.session.user.role)) {
      return res.status(403).render('unauthorized', {
        title: 'Access Denied',
        user: req.session.user
      });
    }

    next();
  };
};

module.exports = {
  requireAuth,
  redirectIfAuthenticated,
  restrictTo
};
