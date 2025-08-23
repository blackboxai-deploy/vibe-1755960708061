/**
 * Muscle Legends Gym Management System
 * Main Application Entry Point
 * Laravel-inspired Node.js/Express application
 */

const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const { engine } = require('express-handlebars');

// Import routes
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const memberRoutes = require('./routes/member');
const trainerRoutes = require('./routes/trainer');
const apiRoutes = require('./routes/api');

// Import database
const db = require('./database/database');

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Session configuration (Laravel-style)
app.use(session({
  secret: 'muscle-legends-gym-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// View engine setup (Laravel Blade-inspired)
app.engine('handlebars', engine({
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'resources/views/layouts'),
  partialsDir: path.join(__dirname, 'resources/views/partials'),
  helpers: {
    ifEquals: function(arg1, arg2, options) {
      return (arg1 == arg2) ? options.fn(this) : options.inverse(this);
    },
    formatDate: function(date) {
      if (!date) return '';
      return new Date(date).toLocaleDateString();
    },
    formatCurrency: function(amount) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(amount || 0);
    }
  }
}));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'resources/views'));

// Static files
app.use('/storage', express.static(path.join(__dirname, 'storage/app/public')));
app.use('/css', express.static(path.join(__dirname, 'public/css')));
app.use('/js', express.static(path.join(__dirname, 'public/js')));
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Authentication middleware (Laravel-style)
app.use((req, res, next) => {
  res.locals.auth = req.session.user || null;
  res.locals.isAdmin = req.session.user && req.session.user.role === 'admin';
  res.locals.isTrainer = req.session.user && req.session.user.role === 'trainer';
  res.locals.isMember = req.session.user && req.session.user.role === 'member';
  next();
});

// Routes (Laravel-style routing)
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/member', memberRoutes);
app.use('/trainer', trainerRoutes);
app.use('/api', apiRoutes);

// Home route
app.get('/', (req, res) => {
  if (req.session.user) {
    // Redirect based on role (Laravel-style)
    switch (req.session.user.role) {
      case 'admin':
        return res.redirect('/admin/dashboard');
      case 'trainer':
        return res.redirect('/trainer/dashboard');
      case 'member':
        return res.redirect('/member/dashboard');
      default:
        return res.redirect('/auth/login');
    }
  }
  
  res.render('welcome', {
    title: 'Muscle Legends Gym',
    layout: 'auth'
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).render('errors/404', {
    title: 'Page Not Found',
    layout: 'auth'
  });
});

// Error Handler (Laravel-style)
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).render('errors/500', {
    title: 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : null,
    layout: 'auth'
  });
});

// Initialize database and start server
async function startServer() {
  try {
    await db.init();
    console.log('Database initialized successfully');
    
    app.listen(PORT, () => {
      console.log('='.repeat(50));
      console.log('🏋️  MUSCLE LEGENDS GYM MANAGEMENT SYSTEM');
      console.log('='.repeat(50));
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 Admin Panel: http://localhost:${PORT}/admin/dashboard`);
      console.log(`👥 Member Portal: http://localhost:${PORT}/member/dashboard`);
      console.log(`💪 Trainer Panel: http://localhost:${PORT}/trainer/dashboard`);
      console.log('='.repeat(50));
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;