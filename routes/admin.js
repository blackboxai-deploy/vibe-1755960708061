/**
 * Admin Routes (Laravel-inspired)
 * Administrative panel for gym management
 */

const express = require('express');
const db = require('../database/database');
const multer = require('multer');
const path = require('path');

const router = express.Router();

// Storage configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'storage/app/public/uploads');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Auth middleware - Admin only
const requireAdmin = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.redirect('/auth/login');
  }
  next();
};

// Apply admin middleware to all routes
router.use(requireAdmin);

// GET /admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const stats = await db.getDashboardStats();
    const recentAttendance = await db.getRecentAttendance(5);
    
    // Get recent attendance with member details
    const attendanceWithMembers = await Promise.all(
      recentAttendance.map(async (att) => {
        const member = await db.getMemberWithUser(att.member_id);
        return { ...att, member };
      })
    );

    res.render('admin/dashboard', {
      title: 'Admin Dashboard - Muscle Legends Gym',
      layout: 'admin',
      stats,
      recentAttendance: attendanceWithMembers,
      user: req.session.user
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).render('errors/500', {
      title: 'Server Error',
      error: error.message
    });
  }
});

// GET /admin/members
router.get('/members', async (req, res) => {
  try {
    const members = await db.getAllMembersWithUsers();
    
    res.render('admin/members/index', {
      title: 'Members - Admin Panel',
      layout: 'admin',
      members,
      user: req.session.user
    });
  } catch (error) {
    console.error('Members error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// GET /admin/members/create
router.get('/members/create', (req, res) => {
  res.render('admin/members/create', {
    title: 'Add New Member - Admin Panel',
    layout: 'admin',
    membershipPlans: db.membershipPlans,
    user: req.session.user,
    errors: req.session.errors,
    oldInput: req.session.oldInput
  });
  delete req.session.errors;
  delete req.session.oldInput;
});

// GET /admin/members/:id
router.get('/members/:id', async (req, res) => {
  try {
    const member = await db.getMemberWithUser(req.params.id);
    
    if (!member) {
      return res.status(404).render('errors/404', {
        title: 'Member Not Found'
      });
    }

    const attendance = await db.getAttendanceByMember(req.params.id);
    const payments = db.payments.filter(p => p.member_id === req.params.id);

    res.render('admin/members/show', {
      title: `${member.user.name} - Member Details`,
      layout: 'admin',
      member,
      attendance,
      payments,
      user: req.session.user
    });
  } catch (error) {
    console.error('Member details error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// GET /admin/trainers
router.get('/trainers', async (req, res) => {
  try {
    const trainers = await db.getAllTrainersWithUsers();
    
    res.render('admin/trainers/index', {
      title: 'Trainers - Admin Panel',
      layout: 'admin',
      trainers,
      user: req.session.user
    });
  } catch (error) {
    console.error('Trainers error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// GET /admin/equipment
router.get('/equipment', (req, res) => {
  try {
    const equipment = db.equipment;
    
    res.render('admin/equipment/index', {
      title: 'Equipment Management - Admin Panel',
      layout: 'admin',
      equipment,
      user: req.session.user
    });
  } catch (error) {
    console.error('Equipment error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// GET /admin/classes
router.get('/classes', async (req, res) => {
  try {
    const classes = await db.getAllClassesWithTrainers();
    
    res.render('admin/classes/index', {
      title: 'Classes Management - Admin Panel',
      layout: 'admin',
      classes,
      user: req.session.user
    });
  } catch (error) {
    console.error('Classes error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// GET /admin/payments
router.get('/payments', (req, res) => {
  try {
    const payments = db.payments.map(payment => {
      const member = db.members.find(m => m.id === payment.member_id);
      const user = member ? db.users.find(u => u.id === member.user_id) : null;
      return {
        ...payment,
        member: member ? { ...member, user } : null
      };
    });
    
    res.render('admin/payments/index', {
      title: 'Payments - Admin Panel',
      layout: 'admin',
      payments,
      user: req.session.user
    });
  } catch (error) {
    console.error('Payments error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// GET /admin/reports
router.get('/reports', async (req, res) => {
  try {
    const stats = await db.getDashboardStats();
    
    // Generate monthly revenue data for charts
    const monthlyRevenue = [];
    for (let i = 11; i >= 0; i--) {
      const month = new Date();
      month.setMonth(month.getMonth() - i);
      const monthlyPayments = db.payments.filter(p => {
        const paymentDate = new Date(p.payment_date);
        return paymentDate.getMonth() === month.getMonth() && 
               paymentDate.getFullYear() === month.getFullYear();
      });
      const revenue = monthlyPayments.reduce((sum, p) => sum + p.amount, 0);
      monthlyRevenue.push({
        month: month.toLocaleString('default', { month: 'short' }),
        revenue
      });
    }

    // Member growth data
    const memberGrowth = [];
    for (let i = 11; i >= 0; i--) {
      const month = new Date();
      month.setMonth(month.getMonth() - i);
      const monthlyMembers = db.members.filter(m => {
        const joinDate = new Date(m.created_at);
        return joinDate.getMonth() === month.getMonth() && 
               joinDate.getFullYear() === month.getFullYear();
      }).length;
      memberGrowth.push({
        month: month.toLocaleString('default', { month: 'short' }),
        members: monthlyMembers
      });
    }

    res.render('admin/reports/index', {
      title: 'Reports & Analytics - Admin Panel',
      layout: 'admin',
      stats,
      monthlyRevenue: JSON.stringify(monthlyRevenue),
      memberGrowth: JSON.stringify(memberGrowth),
      user: req.session.user
    });
  } catch (error) {
    console.error('Reports error:', error);
    res.status(500).render('errors/500', { title: 'Server Error', error: error.message });
  }
});

// GET /admin/settings
router.get('/settings', (req, res) => {
  res.render('admin/settings/index', {
    title: 'System Settings - Admin Panel',
    layout: 'admin',
    user: req.session.user,
    membershipPlans: db.membershipPlans
  });
});

module.exports = router;