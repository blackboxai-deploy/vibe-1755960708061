/**
 * API Routes (Laravel-inspired)
 * RESTful API endpoints for mobile app and AJAX requests
 */

const express = require('express');
const db = require('../database/database');
const QRCode = require('qrcode');

const router = express.Router();

// API Authentication middleware
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// GET /api/dashboard/stats (Admin only)
router.get('/dashboard/stats', requireAuth, async (req, res) => {
  try {
    if (req.session.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const stats = await db.getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('API Stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/member/checkin
router.post('/member/checkin', requireAuth, async (req, res) => {
  try {
    const { qr_code } = req.body;
    
    if (!qr_code) {
      return res.status(400).json({ error: 'QR code is required' });
    }

    // Find member by QR code
    const member = db.members.find(m => m.qr_code === qr_code);
    
    if (!member) {
      return res.status(404).json({ error: 'Invalid QR code' });
    }

    // Check membership status
    if (member.status !== 'active') {
      return res.status(400).json({ error: 'Membership is not active' });
    }

    // Check if already checked in today
    const today = new Date().toISOString().split('T')[0];
    const existingAttendance = db.attendance.find(att => 
      att.member_id === member.id && att.date === today && !att.check_out_time
    );

    if (existingAttendance) {
      // Check out
      existingAttendance.check_out_time = new Date();
      const user = await db.findUser(member.user_id);
      
      return res.json({
        success: true,
        action: 'checkout',
        message: `Goodbye ${user.name}! Have a great day!`,
        attendance: existingAttendance
      });
    } else {
      // Check in
      const attendance = await db.recordAttendance(member.id);
      const user = await db.findUser(member.user_id);
      
      return res.json({
        success: true,
        action: 'checkin',
        message: `Welcome ${user.name}! Enjoy your workout!`,
        attendance
      });
    }
  } catch (error) {
    console.error('Check-in API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/member/:id/qr
router.get('/member/:id/qr', requireAuth, async (req, res) => {
  try {
    if (req.session.user.role !== 'admin' && req.session.user.role !== 'member') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const member = await db.getMemberWithUser(req.params.id);
    
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    // Generate QR code
    const qrCodeData = await QRCode.toDataURL(member.qr_code);
    
    res.json({
      success: true,
      qr_code: qrCodeData,
      member_number: member.member_number
    });
  } catch (error) {
    console.error('QR Code API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/equipment/status
router.get('/equipment/status', requireAuth, (req, res) => {
  try {
    const equipment = db.equipment.map(eq => ({
      id: eq.id,
      name: eq.name,
      status: eq.status,
      location: eq.location,
      last_maintenance: eq.last_maintenance,
      next_maintenance: eq.next_maintenance
    }));
    
    res.json({ success: true, data: equipment });
  } catch (error) {
    console.error('Equipment API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/classes/schedule
router.get('/classes/schedule', requireAuth, async (req, res) => {
  try {
    const classes = await db.getAllClassesWithTrainers();
    
    res.json({ success: true, data: classes });
  } catch (error) {
    console.error('Classes API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/classes/book
router.post('/classes/book', requireAuth, async (req, res) => {
  try {
    const { class_id } = req.body;
    
    if (req.session.user.role !== 'member') {
      return res.status(403).json({ error: 'Only members can book classes' });
    }

    const gymClass = db.classes.find(c => c.id === class_id);
    
    if (!gymClass) {
      return res.status(404).json({ error: 'Class not found' });
    }

    // Simulate booking logic
    const booking = {
      id: require('uuid').v4(),
      class_id,
      member_id: req.session.user.id,
      booking_date: new Date(),
      status: 'confirmed'
    };

    db.classBookings.push(booking);
    
    res.json({
      success: true,
      message: 'Class booked successfully!',
      booking
    });
  } catch (error) {
    console.error('Class booking API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/reports/revenue (Admin only)
router.get('/reports/revenue', requireAuth, async (req, res) => {
  try {
    if (req.session.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const { period = 'monthly' } = req.query;
    
    let revenueData = [];
    
    if (period === 'monthly') {
      for (let i = 11; i >= 0; i--) {
        const month = new Date();
        month.setMonth(month.getMonth() - i);
        const monthlyPayments = db.payments.filter(p => {
          const paymentDate = new Date(p.payment_date);
          return paymentDate.getMonth() === month.getMonth() && 
                 paymentDate.getFullYear() === month.getFullYear();
        });
        const revenue = monthlyPayments.reduce((sum, p) => sum + p.amount, 0);
        revenueData.push({
          period: month.toLocaleString('default', { month: 'short', year: 'numeric' }),
          revenue,
          payments: monthlyPayments.length
        });
      }
    }

    res.json({ success: true, data: revenueData });
  } catch (error) {
    console.error('Revenue API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;