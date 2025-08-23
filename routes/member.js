/**
 * Member Routes (Laravel-inspired)
 * Member portal for gym members
 */

const express = require('express');
const db = require('../database/database');

const router = express.Router();

// Auth middleware - Members only
const requireMember = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'member') {
    return res.redirect('/auth/login');
  }
  next();
};

// Apply member middleware to all routes
router.use(requireMember);

// GET /member/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const member = await db.getMemberWithUser(req.session.user.id);
    const recentAttendance = await db.getAttendanceByMember(member.id);
    const classes = await db.getAllClassesWithTrainers();
    
    // Get member's bookings (simulated)
    const upcomingClasses = classes.slice(0, 3);
    
    res.render('member/dashboard', {
      title: 'Member Dashboard - Muscle Legends Gym',
      layout: 'member',
      member,
      recentAttendance: recentAttendance.slice(0, 5),
      upcomingClasses,
      user: req.session.user
    });
  } catch (error) {
    console.error('Member dashboard error:', error);
    res.status(500).render('errors/500', {
      title: 'Server Error',
      error: error.message
    });
  }
});

// GET /member/profile
router.get('/profile', async (req, res) => {
  try {
    const member = await db.getMemberWithUser(req.session.user.id);
    
    res.render('member/profile', {
      title: 'My Profile - Muscle Legends Gym',
      layout: 'member',
      member,
      user: req.session.user,
      errors: req.session.errors,
      success: req.session.success
    });
    delete req.session.errors;
    delete req.session.success;
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// GET /member/classes
router.get('/classes', async (req, res) => {
  try {
    const classes = await db.getAllClassesWithTrainers();
    
    res.render('member/classes', {
      title: 'Classes - Muscle Legends Gym',
      layout: 'member',
      classes,
      user: req.session.user
    });
  } catch (error) {
    console.error('Classes error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// GET /member/attendance
router.get('/attendance', async (req, res) => {
  try {
    const member = await db.getMemberWithUser(req.session.user.id);
    const attendance = await db.getAttendanceByMember(member.id);
    
    res.render('member/attendance', {
      title: 'My Attendance - Muscle Legends Gym',
      layout: 'member',
      attendance,
      user: req.session.user
    });
  } catch (error) {
    console.error('Attendance error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// POST /member/checkin
router.post('/checkin', async (req, res) => {
  try {
    const member = await db.getMemberWithUser(req.session.user.id);
    
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    // Check if already checked in today
    const today = new Date().toISOString().split('T')[0];
    const existingAttendance = db.attendance.find(att => 
      att.member_id === member.id && att.date === today
    );

    if (existingAttendance) {
      return res.json({ error: 'Already checked in today' });
    }

    const attendance = await db.recordAttendance(member.id);
    
    res.json({
      success: true,
      message: 'Checked in successfully!',
      attendance
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ error: 'Failed to check in' });
  }
});

module.exports = router;