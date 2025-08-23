/**
 * Authentication Routes (Laravel-inspired)
 * Handles user authentication, registration, and password management
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database/database');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Auth middleware to prevent access to auth routes when logged in
const redirectIfAuthenticated = (req, res, next) => {
  if (req.session.user) {
    switch (req.session.user.role) {
      case 'admin':
        return res.redirect('/admin/dashboard');
      case 'trainer':
        return res.redirect('/trainer/dashboard');
      case 'member':
        return res.redirect('/member/dashboard');
    }
  }
  next();
};

// GET /auth/login
router.get('/login', redirectIfAuthenticated, (req, res) => {
  res.render('auth/login', {
    title: 'Login - Muscle Legends Gym',
    layout: 'auth',
    errors: req.session.errors,
    success: req.session.success
  });
  delete req.session.errors;
  delete req.session.success;
});

// POST /auth/login
router.post('/login', [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.session.errors = errors.array();
      return res.redirect('/auth/login');
    }

    const { email, password } = req.body;
    
    // Find user by email
    const user = await db.findUser({ email });
    
    if (!user) {
      req.session.errors = [{ msg: 'Invalid credentials' }];
      return res.redirect('/auth/login');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      req.session.errors = [{ msg: 'Invalid credentials' }];
      return res.redirect('/auth/login');
    }

    // Store user in session
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar
    };

    // Redirect based on role
    switch (user.role) {
      case 'admin':
        res.redirect('/admin/dashboard');
        break;
      case 'trainer':
        res.redirect('/trainer/dashboard');
        break;
      case 'member':
        res.redirect('/member/dashboard');
        break;
      default:
        res.redirect('/');
    }
  } catch (error) {
    console.error('Login error:', error);
    req.session.errors = [{ msg: 'An error occurred during login' }];
    res.redirect('/auth/login');
  }
});

// GET /auth/register
router.get('/register', redirectIfAuthenticated, (req, res) => {
  res.render('auth/register', {
    title: 'Register - Muscle Legends Gym',
    layout: 'auth',
    membershipPlans: db.membershipPlans,
    errors: req.session.errors,
    oldInput: req.session.oldInput
  });
  delete req.session.errors;
  delete req.session.oldInput;
});

// POST /auth/register
router.post('/register', [
  body('name').isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('password_confirmation').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Password confirmation does not match password');
    }
    return true;
  }),
  body('membership_plan').notEmpty().withMessage('Please select a membership plan'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('date_of_birth').isDate().withMessage('Please enter a valid date of birth'),
  body('emergency_contact_name').notEmpty().withMessage('Emergency contact name is required'),
  body('emergency_contact_phone').notEmpty().withMessage('Emergency contact phone is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.session.errors = errors.array();
      req.session.oldInput = req.body;
      return res.redirect('/auth/register');
    }

    const { 
      name, email, password, membership_plan, phone, date_of_birth,
      emergency_contact_name, emergency_contact_phone, medical_conditions,
      fitness_goals, height, weight
    } = req.body;

    // Check if user already exists
    const existingUser = await db.findUser({ email });
    if (existingUser) {
      req.session.errors = [{ msg: 'Email already registered' }];
      return res.redirect('/auth/register');
    }

    // Create user account
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = await db.createUser(name, email, password, 'member');

    // Create member profile
    const memberData = {
      user_id: userId,
      membership_id: membership_plan,
      date_of_birth,
      emergency_contact_name,
      emergency_contact_phone,
      medical_conditions: medical_conditions || 'None',
      fitness_goals: fitness_goals || 'General fitness',
      height: height || '',
      weight: weight || '',
      membership_start: new Date(),
      membership_end: new Date(Date.now() + (365 * 24 * 60 * 60 * 1000)) // 1 year from now
    };

    const member = await db.createMember(memberData);

    // Create initial payment record
    const plan = db.membershipPlans.find(p => p.id === membership_plan);
    await db.createPayment({
      member_id: member.id,
      amount: plan.price,
      payment_method: 'Registration',
      payment_type: 'membership',
      status: 'completed',
      description: `Initial payment for ${plan.name} membership`
    });

    req.session.success = 'Registration successful! Please login with your credentials.';
    res.redirect('/auth/login');

  } catch (error) {
    console.error('Registration error:', error);
    req.session.errors = [{ msg: 'An error occurred during registration' }];
    res.redirect('/auth/register');
  }
});

// POST /auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/auth/login');
  });
});

// GET /auth/forgot-password
router.get('/forgot-password', redirectIfAuthenticated, (req, res) => {
  res.render('auth/forgot-password', {
    title: 'Forgot Password - Muscle Legends Gym',
    layout: 'auth',
    errors: req.session.errors,
    success: req.session.success
  });
  delete req.session.errors;
  delete req.session.success;
});

// POST /auth/forgot-password
router.post('/forgot-password', [
  body('email').isEmail().withMessage('Please enter a valid email')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.session.errors = errors.array();
      return res.redirect('/auth/forgot-password');
    }

    const { email } = req.body;
    const user = await db.findUser({ email });
    
    if (user) {
      // In a real app, send password reset email
      console.log(`Password reset requested for: ${email}`);
    }
    
    // Always show success message for security
    req.session.success = 'If an account with that email exists, you will receive password reset instructions.';
    res.redirect('/auth/forgot-password');
    
  } catch (error) {
    console.error('Forgot password error:', error);
    req.session.errors = [{ msg: 'An error occurred. Please try again.' }];
    res.redirect('/auth/forgot-password');
  }
});

module.exports = router;