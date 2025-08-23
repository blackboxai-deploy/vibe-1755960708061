/**
 * Trainer Routes (Laravel-inspired)
 * Trainer portal for gym trainers
 */

const express = require('express');
const db = require('../database/database');

const router = express.Router();

// Auth middleware - Trainers only
const requireTrainer = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'trainer') {
    return res.redirect('/auth/login');
  }
  next();
};

// Apply trainer middleware to all routes
router.use(requireTrainer);

// GET /trainer/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const trainer = await db.getTrainerWithUser(req.session.user.id);
    const classes = db.classes.filter(c => c.trainer_id === trainer.id);
    
    // Get upcoming classes for today and tomorrow
    const upcomingClasses = classes.slice(0, 3);
    
    res.render('trainer/dashboard', {
      title: 'Trainer Dashboard - Muscle Legends Gym',
      layout: 'trainer',
      trainer,
      upcomingClasses,
      user: req.session.user
    });
  } catch (error) {
    console.error('Trainer dashboard error:', error);
    res.status(500).render('errors/500', {
      title: 'Server Error',
      error: error.message
    });
  }
});

// GET /trainer/classes
router.get('/classes', async (req, res) => {
  try {
    const trainer = await db.getTrainerWithUser(req.session.user.id);
    const classes = db.classes.filter(c => c.trainer_id === trainer.id);
    
    res.render('trainer/classes', {
      title: 'My Classes - Trainer Portal',
      layout: 'trainer',
      classes,
      user: req.session.user
    });
  } catch (error) {
    console.error('Trainer classes error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// GET /trainer/schedule
router.get('/schedule', async (req, res) => {
  try {
    const trainer = await db.getTrainerWithUser(req.session.user.id);
    
    res.render('trainer/schedule', {
      title: 'My Schedule - Trainer Portal',
      layout: 'trainer',
      trainer,
      user: req.session.user
    });
  } catch (error) {
    console.error('Schedule error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// GET /trainer/clients
router.get('/clients', async (req, res) => {
  try {
    const trainer = await db.getTrainerWithUser(req.session.user.id);
    const members = await db.getAllMembersWithUsers();
    
    // In a real app, this would be filtered by trainer assignments
    const clients = members.slice(0, 5); // Simulate assigned clients
    
    res.render('trainer/clients', {
      title: 'My Clients - Trainer Portal',
      layout: 'trainer',
      clients,
      user: req.session.user
    });
  } catch (error) {
    console.error('Clients error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

module.exports = router;